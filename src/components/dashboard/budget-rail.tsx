import { motion } from 'framer-motion';
import { AlertTriangle, Pencil } from 'lucide-react';
import { formatMoney, formatPercent } from '@/lib/currency';
import { clamp, cn } from '@/lib/utils';
import type { BudgetSummary } from '@/lib/stats';
import { Button } from '@/components/ui/button';

interface BudgetRailProps {
  summary: BudgetSummary;
  onEditBudget: () => void;
}

/**
 * The ledger rail: one bar that answers the only question that matters —
 * how much of the budget is already gone, how much is still committed,
 * and what is genuinely left.
 */
export function BudgetRail({ summary, onEditBudget }: BudgetRailProps) {
  const denominator = Math.max(summary.budget, summary.total, 1);
  const spentWidth = clamp((summary.spent / denominator) * 100, 0, 100);
  const plannedWidth = clamp((summary.planned / denominator) * 100, 0, 100 - spentWidth);
  const budgetMark = clamp((summary.budget / denominator) * 100, 0, 100);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-28 size-64 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Total budget</p>
          <div className="mt-1.5 flex items-baseline gap-3">
            <span className="tabular text-3xl font-bold tracking-tight sm:text-4xl">{formatMoney(summary.budget)}</span>
            <Button variant="ghost" size="icon-sm" onClick={onEditBudget} aria-label="Edit budget">
              <Pencil />
            </Button>
          </div>
        </div>

        <div className="text-right">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
            {summary.overBudget ? 'Over budget by' : 'Left to allocate'}
          </p>
          <p
            className={cn(
              'tabular mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl',
              summary.overBudget ? 'text-destructive' : 'text-jade',
            )}
          >
            {formatMoney(Math.abs(summary.remaining))}
          </p>
        </div>
      </div>

      <div className="relative mt-7">
        <div className="relative h-4 w-full overflow-hidden rounded-full bg-muted">
          <div aria-hidden className="rail-ticks absolute inset-0 opacity-40" />
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full bg-jade"
            initial={{ width: 0 }}
            animate={{ width: `${spentWidth}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 22 }}
          />
          <motion.div
            className="absolute inset-y-0 rounded-full bg-primary/55"
            initial={{ width: 0 }}
            animate={{ left: `${spentWidth}%`, width: `${plannedWidth}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 22, delay: 0.05 }}
          />
        </div>

        {budgetMark < 100 ? (
          <div
            className="absolute -top-1 bottom-[-0.35rem] w-px bg-destructive"
            style={{ left: `${budgetMark}%` }}
            aria-hidden
          >
            <span className="absolute -top-5 -translate-x-1/2 whitespace-nowrap text-[10px] font-bold uppercase tracking-wider text-destructive">
              Budget
            </span>
          </div>
        ) : null}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <LegendDot className="bg-jade" label="Paid" value={formatMoney(summary.spent)} />
        <LegendDot className="bg-primary/55" label="Still to pay" value={formatMoney(summary.planned)} />
        <span className="ml-auto text-sm text-muted-foreground">
          <span className="tabular font-semibold text-foreground">{formatPercent(summary.paymentProgress)}</span> paid ·{' '}
          {summary.purchasedCount}/{summary.count} done
          {summary.partialCount > 0 ? (
            <span className="text-amber"> · {summary.partialCount} part paid</span>
          ) : null}
        </span>
      </div>

      {summary.overBudget ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <p className="font-medium">
            This list costs {formatMoney(summary.total)}. Drop or downgrade{' '}
            {formatMoney(Math.abs(summary.remaining))} to fit the budget.
          </p>
        </div>
      ) : null}
    </section>
  );
}

function LegendDot({ className, label, value }: { className: string; label: string; value: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className={cn('size-2.5 rounded-full', className)} />
      <span className="text-muted-foreground">{label}</span>
      <span className="tabular font-semibold">{value}</span>
    </span>
  );
}
