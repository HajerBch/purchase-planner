import * as React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { Category } from '@/types';

interface DeleteCategoryDialogProps {
  category: Category | null;
  categories: Category[];
  affectedCount: number;
  onCancel: () => void;
  onConfirm: (moveToCategoryId: string | null) => void;
}

type Choice = 'move' | 'delete';

/** Deleting a category is never allowed to silently take purchases with it. */
export function DeleteCategoryDialog({
  category,
  categories,
  affectedCount,
  onCancel,
  onConfirm,
}: DeleteCategoryDialogProps) {
  const others = categories.filter((item) => item.id !== category?.id);
  const [choice, setChoice] = React.useState<Choice>('move');
  const [target, setTarget] = React.useState(others[0]?.id ?? '');

  React.useEffect(() => {
    if (!category) return;
    setChoice(affectedCount > 0 ? 'move' : 'delete');
    setTarget(categories.find((item) => item.id !== category.id)?.id ?? '');
  }, [category, categories, affectedCount]);

  return (
    <AlertDialog open={Boolean(category)} onOpenChange={(open) => (!open ? onCancel() : undefined)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {category?.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            {affectedCount === 0
              ? 'This category is empty, so nothing else changes.'
              : `${affectedCount} purchase${affectedCount === 1 ? '' : 's'} sit${affectedCount === 1 ? 's' : ''} in this category. Choose where they go.`}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {affectedCount > 0 ? (
          <div className="space-y-2">
            <div
              className={cn(
                'rounded-xl border border-border p-3 transition',
                choice === 'move' && 'border-primary bg-primary/5',
              )}
            >
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="radio"
                  name="category-delete-choice"
                  checked={choice === 'move'}
                  onChange={() => setChoice('move')}
                  className="size-4 accent-[hsl(var(--primary))]"
                />
                <span className="text-sm font-semibold">Move them to another category</span>
              </label>
              <div className="mt-2 pl-7">
                <Select value={target} onValueChange={setTarget} disabled={choice !== 'move'}>
                  <SelectTrigger aria-label="Destination category">
                    <SelectValue placeholder="Choose a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {others.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        <span className="mr-1.5" aria-hidden>{item.emoji}</span>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <label
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-xl border border-border p-3 transition',
                choice === 'delete' && 'border-destructive bg-destructive/5',
              )}
            >
              <input
                type="radio"
                name="category-delete-choice"
                checked={choice === 'delete'}
                onChange={() => setChoice('delete')}
                className="size-4 accent-[hsl(var(--destructive))]"
              />
              <p className="text-sm font-semibold">
                Delete the purchases too
                <span className="ml-1 font-normal text-muted-foreground">· can&rsquo;t be undone</span>
              </p>
            </label>
          </div>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel>Keep category</AlertDialogCancel>
          <AlertDialogAction
            className={cn(choice === 'delete' && affectedCount > 0 && 'bg-destructive hover:bg-destructive/90')}
            disabled={choice === 'move' && affectedCount > 0 && !target}
            onClick={() => onConfirm(choice === 'move' && affectedCount > 0 ? target : null)}
          >
            Delete category
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
