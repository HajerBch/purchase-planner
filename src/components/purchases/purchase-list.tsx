import * as React from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { restrictToVerticalAxis, restrictToParentElement } from '@dnd-kit/modifiers';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { formatMoney } from '@/lib/currency';
import { cn } from '@/lib/utils';
import type { Category, Purchase } from '@/types';
import { PurchaseCard, SortablePurchaseCard } from './purchase-card';

interface PurchaseListProps {
  purchases: Purchase[];
  categoryById: Map<string, Category>;
  categories: Category[];
  grouped: boolean;
  draggable: boolean;
  loading?: boolean;
  onToggle: (id: string) => void;
  onEdit: (purchase: Purchase) => void;
  onDuplicate: (id: string) => void;
  onDelete: (purchase: Purchase) => void;
  onRecordPayment: (purchase: Purchase) => void;
  onReorder: (ids: string[]) => void;
}

export function PurchaseList(props: PurchaseListProps) {
  const { grouped, loading } = props;

  if (loading) {
    return (
      <div className="space-y-2.5">
        {[0, 1, 2, 3].map((index) => (
          <Skeleton key={index} className="h-[6.5rem] rounded-2xl" />
        ))}
      </div>
    );
  }

  if (grouped) return <GroupedList {...props} />;
  return <FlatList {...props} />;
}

function FlatList({
  purchases,
  categoryById,
  draggable,
  onToggle,
  onEdit,
  onDuplicate,
  onDelete,
  onRecordPayment,
  onReorder,
}: PurchaseListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const ids = purchases.map((purchase) => purchase.id);
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    if (from === -1 || to === -1) return;
    ids.splice(to, 0, ids.splice(from, 1)[0]);
    onReorder(ids);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
    >
      <SortableContext items={purchases.map((purchase) => purchase.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2.5">
          <AnimatePresence initial={false}>
            {purchases.map((purchase) => (
              <SortablePurchaseCard
                key={purchase.id}
                purchase={purchase}
                category={categoryById.get(purchase.categoryId)}
                draggable={draggable}
                onToggle={onToggle}
                onEdit={onEdit}
                onDuplicate={onDuplicate}
                onDelete={onDelete}
                onRecordPayment={onRecordPayment}
              />
            ))}
          </AnimatePresence>
        </div>
      </SortableContext>
    </DndContext>
  );
}

function GroupedList({
  purchases,
  categories,
  categoryById,
  onToggle,
  onEdit,
  onDuplicate,
  onDelete,
  onRecordPayment,
}: PurchaseListProps) {
  const [collapsed, setCollapsed] = React.useState<Record<string, boolean>>({});

  const groups = categories
    .map((category) => ({
      category,
      items: purchases.filter((purchase) => purchase.categoryId === category.id),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="space-y-4">
      {groups.map(({ category, items }) => {
        const isCollapsed = collapsed[category.id] ?? false;
        const total = items.reduce((sum, item) => sum + item.price, 0);
        const bought = items.filter((item) => item.purchased).length;

        return (
          <section key={category.id}>
            <button
              type="button"
              onClick={() => setCollapsed((prev) => ({ ...prev, [category.id]: !isCollapsed }))}
              aria-expanded={!isCollapsed}
              className="flex w-full items-center gap-2.5 rounded-xl px-1 py-2 text-left transition hover:bg-accent/60"
            >
              <ChevronDown
                className={cn('size-4 shrink-0 text-muted-foreground transition-transform duration-200', isCollapsed && '-rotate-90')}
              />
              <span className="text-base" aria-hidden>{category.emoji}</span>
              <h3 className="text-sm font-bold tracking-tight">{category.name}</h3>
              <span className="text-xs text-muted-foreground">
                {bought}/{items.length} bought
              </span>
              <span className="tabular ml-auto text-sm font-semibold">{formatMoney(total)}</span>
            </button>

            <AnimatePresence initial={false}>
              {!isCollapsed ? (
                <motion.div
                  key="items"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="space-y-2.5 pt-2">
                    {items.map((purchase) => (
                      <PurchaseCard
                        key={purchase.id}
                        purchase={purchase}
                        category={categoryById.get(purchase.categoryId)}
                        onToggle={onToggle}
                        onEdit={onEdit}
                        onDuplicate={onDuplicate}
                        onDelete={onDelete}
                        onRecordPayment={onRecordPayment}
                      />
                    ))}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </section>
        );
      })}
    </div>
  );
}
