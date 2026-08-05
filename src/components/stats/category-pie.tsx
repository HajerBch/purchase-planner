import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatMoney } from '@/lib/currency';
import { tintForIndex } from '@/lib/defaults';
import type { CategoryBreakdown } from '@/lib/stats';
import { ChartTooltip } from './chart-theme';

export function CategoryPie({ breakdown }: { breakdown: CategoryBreakdown[] }) {
  const data = breakdown.filter((entry) => entry.total > 0);
  const total = data.reduce((sum, entry) => sum + entry.total, 0);

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Where the money goes</CardTitle>
        <CardDescription>Share of the plan by category, purchased and planned combined.</CardDescription>
      </CardHeader>

      {data.length === 0 ? (
        <p className="px-5 pb-8 pt-2 text-sm text-muted-foreground">Add a purchase to see the split.</p>
      ) : (
        <div className="grid flex-1 items-center gap-4 p-5 pt-0 sm:grid-cols-[minmax(0,13rem)_1fr]">
          <div className="relative h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="total"
                  nameKey="name"
                  innerRadius="62%"
                  outerRadius="92%"
                  paddingAngle={2}
                  stroke="none"
                  animationDuration={600}
                >
                  {data.map((entry, index) => (
                    <Cell key={entry.id} fill={tintForIndex(index)} />
                  ))}
                </Pie>
                <Tooltip
                  cursor={false}
                  content={({ active, payload }) =>
                    active && payload?.length ? (
                      <ChartTooltip
                        title={`${payload[0].payload.emoji} ${payload[0].payload.name}`}
                        rows={[
                          { label: 'Total', value: formatMoney(payload[0].payload.total) },
                          { label: 'Share', value: `${Math.round(payload[0].payload.share)}%` },
                        ]}
                      />
                    ) : null
                  }
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Total</span>
              <span className="tabular text-base font-bold">{formatMoney(total)}</span>
            </div>
          </div>

          <ul className="space-y-1.5">
            {data.slice(0, 7).map((entry, index) => (
              <li key={entry.id} className="flex items-center gap-2.5 text-sm">
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: tintForIndex(index) }} />
                <span className="truncate">{entry.name}</span>
                <span className="tabular ml-auto shrink-0 text-xs text-muted-foreground">
                  {Math.round(entry.share)}%
                </span>
                <span className="tabular w-24 shrink-0 text-right font-semibold">{formatMoney(entry.total)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
