import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';

import { Copy, GripVertical, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Switch } from '@/components/ui/switch';
import { formatMoney } from '@/lib/currency';
import { cn } from '@/lib/utils';
import type { Category, Purchase } from '@/types';
import { PriorityBadge } from './priority-badge';

export interface PurchaseCardProps {
  purchase: Purchase;
  category?: Category;
  onToggle: (id: string) => void;
  onEdit: (purchase: Purchase) => void;
  onDuplicate: (id: string) => void;
  onDelete: (purchase: Purchase) => void;
  /** Rendered by the sortable wrapper; absent in read-only or grouped views. */
  dragHandle?: React.ReactNode;
  dragging?: boolean;
}

export function PurchaseCard({
  purchase,
  category,
  onToggle,
  onEdit,
  onDuplicate,
  onDelete,
  dragHandle,
  dragging,
}: PurchaseCardProps) {
  return (
    <article
      className={cn(
        'group relative flex items-start gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft transition-[box-shadow,border-color,background-color] duration-200 hover:border-primary/30 hover:shadow-lifted sm:gap-4',
        purchase.purchased && 'bg-muted/40 shadow-none hover:shadow-soft',
        dragging && 'border-primary/40 shadow-lifted',
      )}
    >
      {dragHandle}

      <span
        className={cn(
          'flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-xl transition-transform duration-200 group-hover:scale-105',
          purchase.purchased && 'opacity-60',
        )}
        aria-hidden
      >
        {purchase.emoji}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <h3
            className={cn(
              'text-[15px] font-bold leading-tight tracking-tight',
              purchase.purchased && 'text-muted-foreground line-through decoration-muted-foreground/50',
            )}
          >
            {purchase.title}
          </h3>
          <p
            className={cn(
              'tabular text-[15px] font-bold tracking-tight',
              purchase.purchased ? 'text-muted-foreground' : 'text-foreground',
            )}
          >
            {formatMoney(purchase.price)}
          </p>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {category ? (
            <Badge variant="default">
              <span aria-hidden>{category.emoji}</span>
              {category.name}
            </Badge>
          ) : null}
          <PriorityBadge priority={purchase.priority} />
          {purchase.purchased ? <Badge variant="jade">Purchased</Badge> : null}
        </div>

        {purchase.notes ? (
          <p className="mt-2.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground">{purchase.notes}</p>
        ) : null}
      </div>

      <div className="flex shrink-0 flex-col items-end gap-2">
        <Switch
          checked={purchase.purchased}
          onCheckedChange={() => onToggle(purchase.id)}
          aria-label={purchase.purchased ? `Mark ${purchase.title} as planned` : `Mark ${purchase.title} as purchased`}
        />
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onEdit(purchase)}
            aria-label={`Edit ${purchase.title}`}
            className="opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100 max-sm:opacity-100"
          >
            <Pencil />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label={`More actions for ${purchase.title}`}>
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => onEdit(purchase)}>
                <Pencil /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onDuplicate(purchase.id)}>
                <Copy /> Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem destructive onSelect={() => onDelete(purchase)}>
                <Trash2 /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </article>
  );
}

/**
 * Drag ownership lives here so the plain card stays usable outside a
 * DndContext — grouped view and future read-only lists render it directly.
 */
export function SortablePurchaseCard(props: PurchaseCardProps & { draggable: boolean }) {
  const { draggable, ...cardProps } = props;
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: props.purchase.id,
    disabled: !draggable,
  });

  // Only opacity is animated here: the transform slot belongs to dnd-kit.
  return (
    <motion.div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      initial={{ opacity: 0 }}
      animate={{ opacity: isDragging ? 0.9 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className={cn('relative', isDragging && 'z-20')}
    >
      <PurchaseCard
        {...cardProps}
        dragging={isDragging}
        dragHandle={
          draggable ? (
            <button
              type="button"
              className="absolute -left-1 top-1/2 hidden -translate-y-1/2 cursor-grab touch-none rounded-md p-1 text-muted-foreground/50 opacity-0 transition hover:text-foreground group-hover:opacity-100 focus-visible:opacity-100 active:cursor-grabbing lg:block"
              aria-label={`Reorder ${props.purchase.title}`}
              {...attributes}
              {...listeners}
            >
              <GripVertical className="size-4" />
            </button>
          ) : undefined
        }
      />
    </motion.div>
  );
}
