import type { ReactNode } from 'react';

export const CHART = {
  primary: '#5B5BD6',
  primarySoft: '#9B9BE8',
  jade: '#17A67F',
  amber: '#D68B00',
  rose: '#E5484D',
  grid: 'rgba(128,128,150,0.18)',
  axis: 'rgba(128,128,150,0.9)',
};

interface TooltipRow {
  label: string;
  value: string;
  color?: string;
}

/** One tooltip shell so every chart reads the same way. */
export function ChartTooltip({ title, rows }: { title: string; rows: TooltipRow[] }): ReactNode {
  return (
    <div className="rounded-xl border border-border bg-popover px-3 py-2 shadow-lifted">
      <p className="text-xs font-bold">{title}</p>
      <ul className="mt-1 space-y-0.5">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center gap-2 text-[11px] text-muted-foreground">
            {row.color ? <span className="size-2 rounded-full" style={{ background: row.color }} /> : null}
            {row.label}
            <span className="tabular ml-auto font-semibold text-foreground">{row.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
