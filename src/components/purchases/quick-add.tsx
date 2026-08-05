import * as React from 'react';
import { CornerDownLeft, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EmojiPicker } from '@/components/ui/emoji-picker';
import { Input } from '@/components/ui/input';
import { MoneyInput } from '@/components/ui/money-input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Category, PurchaseDraft } from '@/types';

interface QuickAddProps {
  categories: Category[];
  defaultCategoryId?: string;
  onAdd: (draft: PurchaseDraft) => void;
}

/** One line, four fields, Enter to file it. For adding a batch of items fast. */
export function QuickAdd({ categories, defaultCategoryId, onAdd }: QuickAddProps) {
  const [emoji, setEmoji] = React.useState('🛍️');
  const [title, setTitle] = React.useState('');
  const [price, setPrice] = React.useState(0);
  const [categoryId, setCategoryId] = React.useState(defaultCategoryId ?? categories[0]?.id ?? '');
  const titleRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!categories.some((category) => category.id === categoryId)) {
      setCategoryId(defaultCategoryId ?? categories[0]?.id ?? '');
    }
  }, [categories, categoryId, defaultCategoryId]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !categoryId) return;
    onAdd({ emoji, title: title.trim(), categoryId, price, priority: 'Medium' });
    setTitle('');
    setPrice(0);
    setEmoji('🛍️');
    titleRef.current?.focus();
  };

  return (
    <form
      onSubmit={submit}
      className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-2.5 shadow-soft sm:flex-nowrap"
    >
      <EmojiPicker value={emoji} onChange={setEmoji} className="size-10" />
      <Input
        ref={titleRef}
        id="quick-add-title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Quick add — e.g. Kettle"
        maxLength={80}
        autoComplete="off"
        className="min-w-[9rem] flex-1 border-transparent bg-transparent shadow-none focus-visible:ring-0"
      />
      <MoneyInput value={price} onValueChange={setPrice} className="w-[8.5rem]" aria-label="Price" />
      <Select value={categoryId} onValueChange={setCategoryId}>
        <SelectTrigger className="w-[9.5rem] shrink-0" aria-label="Category">
          <SelectValue placeholder="Category" />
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
      <Button type="submit" disabled={!title.trim()} className="shrink-0">
        <Plus />
        Add
        <CornerDownLeft className="opacity-60" />
      </Button>
    </form>
  );
}
