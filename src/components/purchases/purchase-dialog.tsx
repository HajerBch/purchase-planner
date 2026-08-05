import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { EmojiPicker } from '@/components/ui/emoji-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MoneyInput } from '@/components/ui/money-input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { formatMoney } from '@/lib/currency';
import { PRIORITIES } from '@/lib/defaults';
import { cn } from '@/lib/utils';
import type { Category, Priority, Purchase, PurchaseDraft } from '@/types';

interface PurchaseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  purchase: Purchase | null;
  categories: Category[];
  defaultCategoryId?: string;
  onSubmit: (draft: PurchaseDraft) => void;
}

interface FormState {
  emoji: string;
  title: string;
  categoryId: string;
  price: number;
  priority: Priority;
  notes: string;
  spent: number;
}

function initialState(purchase: Purchase | null, categories: Category[], defaultCategoryId?: string): FormState {
  return {
    emoji: purchase?.emoji ?? '🛍️',
    title: purchase?.title ?? '',
    categoryId: purchase?.categoryId ?? defaultCategoryId ?? categories[0]?.id ?? '',
    price: purchase?.price ?? 0,
    priority: purchase?.priority ?? 'Medium',
    notes: purchase?.notes ?? '',
    spent: purchase?.spent ?? 0,
  };
}

export function PurchaseDialog({
  open,
  onOpenChange,
  purchase,
  categories,
  defaultCategoryId,
  onSubmit,
}: PurchaseDialogProps) {
  const [form, setForm] = React.useState<FormState>(() => initialState(purchase, categories, defaultCategoryId));
  const [error, setError] = React.useState<string | null>(null);
  const titleRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!open) return;
    setForm(initialState(purchase, categories, defaultCategoryId));
    setError(null);
    // Radix moves focus on open; wait a frame so the title field wins.
    const timer = window.setTimeout(() => titleRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [open, purchase, categories, defaultCategoryId]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setError('Give the purchase a name so you can find it later.');
      titleRef.current?.focus();
      return;
    }
    if (!form.categoryId) {
      setError('Pick a category, or create one first.');
      return;
    }
    onSubmit({
      emoji: form.emoji,
      title: form.title.trim(),
      categoryId: form.categoryId,
      price: form.price,
      priority: form.priority,
      notes: form.notes.trim() || undefined,
      spent: form.spent,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{purchase ? 'Edit purchase' : 'Add a purchase'}</DialogTitle>
          <DialogDescription>
            {purchase
              ? 'Changes save the moment you confirm.'
              : 'It lands at the top of the list and counts against the budget straight away.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="purchase-title">Item</Label>
            <div className="flex gap-2">
              <EmojiPicker value={form.emoji} onChange={(emoji) => setForm((prev) => ({ ...prev, emoji }))} />
              <Input
                id="purchase-title"
                ref={titleRef}
                value={form.title}
                onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
                placeholder="Three-seat sofa"
                maxLength={80}
                autoComplete="off"
                className="h-11"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="purchase-price">Price</Label>
              <MoneyInput
                id="purchase-price"
                value={form.price}
                onValueChange={(price) => setForm((prev) => ({ ...prev, price }))}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="purchase-category">Category</Label>
              <Select
                value={form.categoryId}
                onValueChange={(categoryId) => setForm((prev) => ({ ...prev, categoryId }))}
              >
                <SelectTrigger id="purchase-category">
                  <SelectValue placeholder="Choose a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      <span className="mr-1.5" aria-hidden>
                        {category.emoji}
                      </span>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label>Priority</Label>
            <div className="grid grid-cols-3 gap-2">
              {PRIORITIES.map((priority) => (
                <button
                  key={priority}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, priority }))}
                  className={cn(
                    'h-10 rounded-xl border border-input text-sm font-semibold transition-colors hover:bg-accent',
                    form.priority === priority && 'border-primary bg-primary/10 text-primary',
                  )}
                  aria-pressed={form.priority === priority}
                >
                  {priority}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="purchase-notes">Notes (optional)</Label>
            <Textarea
              id="purchase-notes"
              value={form.notes}
              onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
              placeholder="Sizes, shop, colour — anything you need at the till."
              maxLength={500}
            />
          </div>

          <div className="grid gap-1.5 rounded-xl bg-muted/60 p-3.5">
            <Label htmlFor="purchase-spent">Paid so far</Label>
            <div className="flex gap-2">
              <MoneyInput
                id="purchase-spent"
                value={form.spent}
                onValueChange={(spent) => setForm((prev) => ({ ...prev, spent }))}
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => setForm((prev) => ({ ...prev, spent: prev.price }))}
              >
                Paid in full
              </Button>
            </div>
            <p className="text-[12px] text-muted-foreground">
              {form.spent === 0
                ? 'Leave at zero if you have not paid anything yet.'
                : form.spent >= form.price && form.price > 0
                  ? 'Fully paid — this counts as purchased.'
                  : `${formatMoney(Math.max(form.price - form.spent, 0))} still to pay.`}
            </p>
          </div>

          {error ? (
            <p role="alert" className="rounded-xl bg-destructive/10 px-3.5 py-2.5 text-sm font-medium text-destructive">
              {error}
            </p>
          ) : null}

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit">{purchase ? 'Save changes' : 'Add purchase'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
