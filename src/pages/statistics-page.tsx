import * as React from 'react';
import { BarChart3 } from 'lucide-react';
import { CategoryBars } from '@/components/stats/category-bars';
import { CategoryPie } from '@/components/stats/category-pie';
import { TopPurchases } from '@/components/stats/top-purchases';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionHeading } from '@/components/ui/section-heading';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { formatMoney, formatPercent } from '@/lib/currency';
import { averagePrice, breakdownByCategory, countByPriority, mostExpensive } from '@/lib/stats';
import { usePlanner } from '@/store/planner-context';

export function StatisticsPage({ onAddPurchase }: { onAddPurchase: () => void }) {
  const { data, summary, categoryById, hydrated } = usePlanner();

  const breakdown = React.useMemo(
    () => breakdownByCategory(data.purchases, data.categories),
    [data.purchases, data.categories],
  );
  const top = React.useMemo(() => mostExpensive(data.purchases, 5), [data.purchases]);
  const priorities = React.useMemo(() => countByPriority(data.purchases), [data.purchases]);
  const average = averagePrice(data.purchases);
  const usedCategories = breakdown.filter((entry) => entry.count > 0).length;

  if (!hydrated) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24" />
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  if (data.purchases.length === 0) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No numbers to read yet"
        description="Statistics fill in as soon as the plan has purchases in it."
        action={<Button onClick={onAddPurchase}>Add a purchase</Button>}
        className="mt-10"
      />
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Statistics"
        title="How the plan breaks down"
        description={`${data.purchases.length} purchases across ${usedCategories} active categor${usedCategories === 1 ? 'y' : 'ies'}.`}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Tile label="Average purchase" value={formatMoney(average)} hint="Across every item on the list" />
        <Tile
          label="Categories in use"
          value={`${usedCategories}`}
          hint={`${data.categories.length} defined in total`}
        />
        <Tile
          label="Budget consumed"
          value={formatPercent(summary.budget === 0 ? 0 : (summary.total / summary.budget) * 100)}
          hint={`${formatMoney(summary.total)} committed, ${formatMoney(summary.spent)} paid`}
        />
        <Tile
          label="Part paid"
          value={`${summary.partialCount}`}
          hint={
            summary.partialCount > 0
              ? `${formatMoney(summary.planned)} still owed overall`
              : `${priorities.High} high priority · ${priorities.Medium} medium`
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <CategoryPie breakdown={breakdown} />
        <CategoryBars breakdown={breakdown} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <TopPurchases purchases={top} categoryById={categoryById} />

        <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h3 className="text-base font-bold tracking-tight">Spend by category</h3>
          <p className="mt-1 text-sm text-muted-foreground">Purchased amount against what is still outstanding.</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                  <th className="pb-2 pr-3 font-bold">Category</th>
                  <th className="pb-2 pr-3 text-right font-bold">Items</th>
                  <th className="pb-2 pr-3 text-right font-bold">Paid</th>
                  <th className="pb-2 text-right font-bold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {breakdown
                  .filter((entry) => entry.count > 0)
                  .map((entry) => (
                    <tr key={entry.id} className="transition-colors hover:bg-accent/40">
                      <td className="py-2.5 pr-3 font-medium">
                        <span className="mr-1.5" aria-hidden>
                          {entry.emoji}
                        </span>
                        {entry.name}
                      </td>
                      <td className="tabular py-2.5 pr-3 text-right text-muted-foreground">
                        {entry.purchasedCount}/{entry.count}
                      </td>
                      <td className="tabular py-2.5 pr-3 text-right text-jade">{formatMoney(entry.spent)}</td>
                      <td className="tabular py-2.5 text-right font-semibold">{formatMoney(entry.total)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

function Tile({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className="tabular mt-2.5 text-2xl font-bold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </article>
  );
}
