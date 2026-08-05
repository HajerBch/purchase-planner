import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatMoney } from '@/lib/currency';
import { commitmentOf } from '@/lib/purchase';
import { clamp } from '@/lib/utils';
import type { Category, Purchase } from '@/types';

interface TopPurchasesProps {
  purchases: Purchase[];
  categoryById: Map<string, Category>;
}

export function TopPurchases({ purchases, categoryById }: TopPurchasesProps) {
  const max = purchases[0] ? commitmentOf(purchases[0]) : 1;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Biggest line items</CardTitle>
        <CardDescription>The five purchases that move the budget most.</CardDescription>
      </CardHeader>

      {purchases.length === 0 ? (
        <p className="px-5 pb-8 pt-2 text-sm text-muted-foreground">Nothing on the list yet.</p>
      ) : (
        <ol className="space-y-3 p-5 pt-0">
          {purchases.map((purchase, index) => (
            <li key={purchase.id}>
              <div className="flex items-center gap-3">
                <span className="tabular w-4 shrink-0 text-xs font-bold text-muted-foreground">{index + 1}</span>
                <span aria-hidden>{purchase.emoji}</span>
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{purchase.title}</span>
                <span className="tabular shrink-0 text-sm font-bold">{formatMoney(purchase.price)}</span>
              </div>
              <div className="ml-7 mt-1.5 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="relative h-full rounded-full bg-primary/25"
                    style={{ width: `${clamp((commitmentOf(purchase) / max) * 100, 4, 100)}%` }}
                  >
                    <div
                      className={purchase.purchased ? 'h-full rounded-full bg-jade' : 'h-full rounded-full bg-amber'}
                      style={{ width: `${clamp((purchase.spent / commitmentOf(purchase)) * 100, 0, 100)}%` }}
                    />
                  </div>
                </div>
                <span className="shrink-0 text-[11px] text-muted-foreground">
                  {categoryById.get(purchase.categoryId)?.name ?? 'Uncategorised'}
                </span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
