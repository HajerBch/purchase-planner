import { motion } from 'framer-motion';
import { CheckCircle2, ListChecks, PiggyBank, Wallet } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { formatMoney, formatPercent } from '@/lib/currency';
import type { BudgetSummary } from '@/lib/stats';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

interface StatCardsProps {
  summary: BudgetSummary;
  loading?: boolean;
}

interface Stat {
  key: string;
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  tone: string;
}

export function StatCards({ summary, loading }: StatCardsProps) {
  const stats: Stat[] = [
    {
      key: 'planned',
      label: 'Still to pay',
      value: formatMoney(summary.planned),
      hint: `${summary.count - summary.purchasedCount} item${summary.count - summary.purchasedCount === 1 ? '' : 's'} open`,
      icon: ListChecks,
      tone: 'text-primary bg-primary/10',
    },
    {
      key: 'spent',
      label: 'Paid',
      value: formatMoney(summary.spent),
      hint:
        summary.partialCount > 0
          ? `${summary.purchasedCount} done · ${summary.partialCount} part paid`
          : `${summary.purchasedCount} of ${summary.count} bought`,
      icon: CheckCircle2,
      tone: 'text-jade bg-jade/12',
    },
    {
      key: 'remaining',
      label: summary.overBudget ? 'Over budget' : 'Remaining',
      value: formatMoney(Math.abs(summary.remaining)),
      hint: summary.overBudget ? 'Trim the list to fit' : `After every planned item`,
      icon: Wallet,
      tone: summary.overBudget ? 'text-destructive bg-destructive/10' : 'text-amber bg-amber/12',
    },
    {
      key: 'progress',
      label: 'Progress',
      value: formatPercent(summary.paymentProgress),
      hint: `${formatMoney(summary.outstanding)} of budget unspent`,
      icon: PiggyBank,
      tone: 'text-foreground bg-secondary',
    },
  ];

  if (loading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Skeleton key={stat.key} className="h-[7.5rem]" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat, index) => (
        <motion.article
          key={stat.key}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="group rounded-2xl border border-border bg-card p-5 shadow-soft transition-shadow duration-300 hover:shadow-lifted"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{stat.label}</p>
            <span className={cn('flex size-8 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105', stat.tone)}>
              <stat.icon className="size-4" />
            </span>
          </div>
          <p className="tabular mt-3 text-2xl font-bold tracking-tight">{stat.value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{stat.hint}</p>
        </motion.article>
      ))}
    </div>
  );
}
