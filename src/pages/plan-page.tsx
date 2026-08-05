import * as React from 'react';
import { PackageOpen, SearchX, Tags } from 'lucide-react';
import { BudgetRail } from '@/components/dashboard/budget-rail';
import { RecentActivity } from '@/components/dashboard/recent-activity';
import { StatCards } from '@/components/dashboard/stat-cards';
import { FilterBar } from '@/components/purchases/filter-bar';
import { PaymentDialog } from '@/components/purchases/payment-dialog';
import { PurchaseList } from '@/components/purchases/purchase-list';
import { QuickAdd } from '@/components/purchases/quick-add';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { useToast } from '@/hooks/use-toast';
import { matchesFilters, sortPurchases } from '@/lib/stats';
import { usePlanner } from '@/store/planner-context';
import type { Filters, Purchase, SortKey } from '@/types';

interface PlanPageProps {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  sort: SortKey;
  onSortChange: (sort: SortKey) => void;
  grouped: boolean;
  onGroupedChange: (grouped: boolean) => void;
  searchRef: React.RefObject<HTMLInputElement>;
  onAddPurchase: () => void;
  onEditPurchase: (purchase: Purchase) => void;
  onManageCategories: () => void;
  onEditBudget: () => void;
}

export function PlanPage({
  filters,
  onFiltersChange,
  sort,
  onSortChange,
  grouped,
  onGroupedChange,
  searchRef,
  onAddPurchase,
  onEditPurchase,
  onManageCategories,
  onEditBudget,
}: PlanPageProps) {
  const {
    data,
    summary,
    categoryById,
    hydrated,
    addPurchase,
    togglePurchase,
    duplicatePurchase,
    removePurchase,
    restorePurchase,
    reorderPurchases,
    recordPayment,
  } = usePlanner();
  const { toast } = useToast();
  const [payingFor, setPayingFor] = React.useState<Purchase | null>(null);

  const visible = React.useMemo(() => {
    const filtered = data.purchases.filter((purchase) => matchesFilters(purchase, filters));
    return sortPurchases(filtered, sort, data.categories);
  }, [data.purchases, data.categories, filters, sort]);

  const handleDelete = (purchase: Purchase) => {
    const removed = removePurchase(purchase.id);
    if (!removed) return;
    toast({
      title: `Deleted ${purchase.title}`,
      description: 'It is gone from the plan and the totals.',
      tone: 'warning',
      action: { label: 'Undo', onClick: () => restorePurchase(removed.purchase, removed.index) },
    });
  };

  const isEmpty = data.purchases.length === 0;
  const noMatches = !isEmpty && visible.length === 0;

  return (
    <div className="space-y-6">
      <StatCards summary={summary} loading={!hydrated} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-5">
          <BudgetRail summary={summary} onEditBudget={onEditBudget} />

          <QuickAdd categories={data.categories} onAdd={addPurchase} />

          <div className="space-y-4">
            <FilterBar
              filters={filters}
              onFiltersChange={onFiltersChange}
              sort={sort}
              onSortChange={onSortChange}
              grouped={grouped}
              onGroupedChange={onGroupedChange}
              categories={data.categories}
              searchRef={searchRef}
              resultCount={visible.length}
              totalCount={data.purchases.length}
            />

            {isEmpty && hydrated ? (
              <EmptyState
                icon={PackageOpen}
                title="Nothing planned yet"
                description="Add the first thing you need to buy. Prices roll into the budget as soon as they land."
                action={<Button onClick={onAddPurchase}>Add your first purchase</Button>}
              />
            ) : noMatches ? (
              <EmptyState
                icon={SearchX}
                title="No purchases match"
                description="Loosen a filter or clear the search to see the rest of the list."
                action={
                  <Button
                    variant="outline"
                    onClick={() => onFiltersChange({ search: '', categoryId: 'all', status: 'all', priority: 'all' })}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <PurchaseList
                purchases={visible}
                categories={data.categories}
                categoryById={categoryById}
                grouped={grouped}
                draggable={sort === 'manual' && !grouped}
                loading={!hydrated}
                onToggle={togglePurchase}
                onEdit={onEditPurchase}
                onDuplicate={duplicatePurchase}
                onDelete={handleDelete}
                onRecordPayment={setPayingFor}
                onReorder={reorderPurchases}
              />
            )}
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <div className="flex items-center gap-2">
              <Tags className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-bold tracking-tight">Categories</h2>
              <span className="tabular ml-auto text-xs text-muted-foreground">{data.categories.length}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {data.categories.map((category) => {
                const count = data.purchases.filter((purchase) => purchase.categoryId === category.id).length;
                const active = filters.categoryId === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() =>
                      onFiltersChange({ ...filters, categoryId: active ? 'all' : category.id })
                    }
                    aria-pressed={active}
                    className={
                      active
                        ? 'flex items-center gap-1.5 rounded-full border border-primary bg-primary/10 px-2.5 py-1 text-[12px] font-semibold text-primary transition'
                        : 'flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-[12px] font-medium text-muted-foreground transition hover:border-primary/40 hover:text-foreground'
                    }
                  >
                    <span aria-hidden>{category.emoji}</span>
                    {category.name}
                    <span className="tabular opacity-60">{count}</span>
                  </button>
                );
              })}
            </div>
            <Button variant="outline" size="sm" className="mt-4 w-full" onClick={onManageCategories}>
              Manage categories
            </Button>
          </section>

          <RecentActivity activity={data.activity} />
        </aside>
      </div>

      <PaymentDialog
        purchase={payingFor}
        onClose={() => setPayingFor(null)}
        onSave={(id, spent) => {
          recordPayment(id, spent);
          toast({ title: 'Payment recorded', tone: 'success' });
        }}
      />
    </div>
  );
}
