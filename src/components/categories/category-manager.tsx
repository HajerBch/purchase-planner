import * as React from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { EmojiPicker } from '@/components/ui/emoji-picker';
import { Input } from '@/components/ui/input';
import { formatMoney } from '@/lib/currency';
import type { Category, Purchase } from '@/types';
import { DeleteCategoryDialog } from './delete-category-dialog';

interface CategoryManagerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  purchases: Purchase[];
  onAdd: (name: string, emoji: string) => void;
  onRename: (id: string, name: string, emoji: string) => void;
  onRemove: (id: string, moveToCategoryId: string | null) => void;
}

export function CategoryManager({
  open,
  onOpenChange,
  categories,
  purchases,
  onAdd,
  onRename,
  onRemove,
}: CategoryManagerProps) {
  const [newName, setNewName] = React.useState('');
  const [newEmoji, setNewEmoji] = React.useState('📦');
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [draftName, setDraftName] = React.useState('');
  const [draftEmoji, setDraftEmoji] = React.useState('📦');
  const [pendingDelete, setPendingDelete] = React.useState<Category | null>(null);

  React.useEffect(() => {
    if (!open) {
      setEditingId(null);
      setNewName('');
      setNewEmoji('📦');
    }
  }, [open]);

  const startEditing = (category: Category) => {
    setEditingId(category.id);
    setDraftName(category.name);
    setDraftEmoji(category.emoji);
  };

  const commitEdit = () => {
    if (!editingId) return;
    if (draftName.trim()) onRename(editingId, draftName.trim(), draftEmoji);
    setEditingId(null);
  };

  const handleAdd = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newName.trim()) return;
    onAdd(newName.trim(), newEmoji);
    setNewName('');
    setNewEmoji('📦');
  };

  const countFor = (id: string) => purchases.filter((purchase) => purchase.categoryId === id).length;
  const totalFor = (id: string) =>
    purchases.filter((purchase) => purchase.categoryId === id).reduce((sum, purchase) => sum + purchase.price, 0);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Categories</DialogTitle>
            <DialogDescription>Rename, re-icon or remove the groups your purchases sit in.</DialogDescription>
          </DialogHeader>

          <div className="max-h-[46vh] space-y-1.5 overflow-y-auto pr-1">
            {categories.map((category) => {
              const isEditing = editingId === category.id;
              return (
                <div
                  key={category.id}
                  className="flex items-center gap-2 rounded-xl border border-border bg-card px-2.5 py-2 transition hover:border-primary/30"
                >
                  {isEditing ? (
                    <>
                      <EmojiPicker value={draftEmoji} onChange={setDraftEmoji} className="size-9" />
                      <Input
                        value={draftName}
                        onChange={(event) => setDraftName(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            event.preventDefault();
                            commitEdit();
                          }
                          if (event.key === 'Escape') {
                            event.preventDefault();
                            setEditingId(null);
                          }
                        }}
                        maxLength={40}
                        autoFocus
                        className="h-9 flex-1"
                      />
                      <Button size="icon-sm" onClick={commitEdit} aria-label="Save category">
                        <Check />
                      </Button>
                      <Button variant="ghost" size="icon-sm" onClick={() => setEditingId(null)} aria-label="Cancel">
                        <X />
                      </Button>
                    </>
                  ) : (
                    <>
                      <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-lg" aria-hidden>
                        {category.emoji}
                      </span>
                      <button
                        type="button"
                        onClick={() => startEditing(category)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="truncate text-sm font-semibold">{category.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {countFor(category.id)} item{countFor(category.id) === 1 ? '' : 's'} ·{' '}
                          <span className="tabular">{formatMoney(totalFor(category.id))}</span>
                        </p>
                      </button>
                      <Button variant="ghost" size="sm" onClick={() => startEditing(category)}>
                        Rename
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setPendingDelete(category)}
                        disabled={categories.length === 1}
                        aria-label={`Delete ${category.name}`}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 />
                      </Button>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <form onSubmit={handleAdd} className="flex items-center gap-2 border-t border-border pt-4">
            <EmojiPicker value={newEmoji} onChange={setNewEmoji} className="size-10" />
            <Input
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              placeholder="New category name"
              maxLength={40}
              className="flex-1"
            />
            <Button type="submit" disabled={!newName.trim()}>
              <Plus />
              Create
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteCategoryDialog
        category={pendingDelete}
        categories={categories}
        affectedCount={pendingDelete ? countFor(pendingDelete.id) : 0}
        onCancel={() => setPendingDelete(null)}
        onConfirm={(moveToCategoryId) => {
          if (pendingDelete) onRemove(pendingDelete.id, moveToCategoryId);
          setPendingDelete(null);
        }}
      />
    </>
  );
}
