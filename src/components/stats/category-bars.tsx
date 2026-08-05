import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCompactMoney, formatMoney } from '@/lib/currency';
import type { CategoryBreakdown } from '@/lib/stats';
import { CHART, ChartTooltip } from './chart-theme';

export function CategoryBars({ breakdown }: { breakdown: CategoryBreakdown[] }) {
  const data = breakdown.filter((entry) => entry.total > 0).slice(0, 8);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Purchased against planned</CardTitle>
        <CardDescription>How far each category has actually been bought.</CardDescription>
      </CardHeader>

      {data.length === 0 ? (
        <p className="px-5 pb-8 pt-2 text-sm text-muted-foreground">Nothing to chart yet.</p>
      ) : (
        <div className="h-72 p-5 pt-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }} barCategoryGap="28%">
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: CHART.axis }}
                interval={0}
                tickFormatter={(value: string) => (value.length > 9 ? `${value.slice(0, 8)}…` : value)}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: CHART.axis }}
                tickFormatter={(value: number) => formatCompactMoney(value).replace(' DZD', '')}
                width={52}
              />
              <Tooltip
                cursor={{ fill: 'rgba(128,128,150,0.08)' }}
                content={({ active, payload, label }) =>
                  active && payload?.length ? (
                    <ChartTooltip
                      title={String(label)}
                      rows={[
                        { label: 'Purchased', value: formatMoney(Number(payload[0]?.value ?? 0)), color: CHART.jade },
                        { label: 'Planned', value: formatMoney(Number(payload[1]?.value ?? 0)), color: CHART.primary },
                      ]}
                    />
                  ) : null
                }
              />
              <Legend
                verticalAlign="top"
                align="right"
                height={28}
                iconType="circle"
                iconSize={8}
                formatter={(value) => <span className="text-xs text-muted-foreground">{value}</span>}
              />
              <Bar dataKey="spent" name="Purchased" stackId="a" fill={CHART.jade} radius={[0, 0, 6, 6]} />
              <Bar dataKey="planned" name="Planned" stackId="a" fill={CHART.primary} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
