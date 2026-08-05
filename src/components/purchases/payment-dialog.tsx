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
import { Label } from '@/components/ui/label';
import { MoneyInput } from '@/components/ui/money-input';
import { formatMoney } from '@/lib/currency';
import { clamp, cn } from '@/lib/utils';
import type { Purchase } from '@/types';

interface PaymentDialogProps {
  purchase: Purchase | null;
  onClose: () => void;
  onSave: (id: string, spent: number) => void;
}

const FRACTIONS = [0.25, 0.5, 0.75];

/** Records how much of an item has actually been paid, not just whether it's done. */
export function PaymentDialog({ purchase, onClose, onSave }: PaymentDialogProps) {
  const [spent, setSpent] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!purchase) return;
    setSpent(purchase.spent);
    const timer = window.setTimeout(() => inputRef.current?.select(), 60);
    return () => window.clearTimeout(timer);
  }, [purchase]);

  if (!purchase) return null;

  const remaining = Math.max(purchase.price - spent, 0);
  const overpaid = spent > purchase.price && purchase.price > 0;
  const ratio = purchase.price === 0 ? 0 : clamp((spent / purchase.price) * 100, 0, 100);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    onSave(purchase.id, spent);
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            <span className="mr-1.5" aria-hidden>
              {purchase.emoji}
            </span>
            {purchase.title}
          </DialogTitle>
          <DialogDescription>
            Record what you&rsquo;ve actually paid. Reaching {formatMoney(purchase.price)} marks it purchased.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="payment-amount">Paid so far</Label>
            <MoneyInput
              id="payment-amount"
              ref={inputRef}
              value={spent}
              onValueChange={setSpent}
              className="h-12 text-lg"
            />
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className={cn('h-full rounded-full transition-[width] duration-300', overpaid ? 'bg-amber' : 'bg-jade')}
              style={{ width: `${ratio}%` }}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {FRACTIONS.map((fraction) => (
              <Button
                key={fraction}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSpent(Math.round(purchase.price * fraction))}
              >
                {Math.round(fraction * 100)}% · {formatMoney(purchase.price * fraction)}
              </Button>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => setSpent(purchase.price)}>
              Paid in full
            </Button>
            {spent > 0 ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => setSpent(0)}>
                Reset
              </Button>
            ) : null}
          </div>

          <p className="rounded-xl bg-muted/60 px-3.5 py-3 text-[13px] text-muted-foreground">
            {overpaid ? (
              <>
                That&rsquo;s <span className="tabular font-semibold text-amber">{formatMoney(spent - purchase.price)}</span>{' '}
                above the {formatMoney(purchase.price)} estimate. Edit the price if the item simply cost more.
              </>
            ) : remaining === 0 ? (
              <>Paid in full — this moves to purchased.</>
            ) : (
              <>
                <span className="tabular font-semibold text-foreground">{formatMoney(remaining)}</span> still to pay on
                this item.
              </>
            )}
          </p>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit">Save payment</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
