import { AnimatePresence, motion } from 'framer-motion';
import { History } from 'lucide-react';
import type { Activity, ActivityKind } from '@/types';
import { relativeTime } from '@/lib/utils';

const DOT_TONE: Partial<Record<ActivityKind, string>> = {
  'purchase-added': 'bg-primary',
  'purchase-checked': 'bg-jade',
  'purchase-unchecked': 'bg-amber',
  'purchase-removed': 'bg-destructive',
  'category-removed': 'bg-destructive',
  'budget-changed': 'bg-amber',
};

export function RecentActivity({ activity }: { activity: Activity[] }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center gap-2">
        <History className="size-4 text-muted-foreground" />
        <h2 className="text-sm font-bold tracking-tight">Recent activity</h2>
      </div>

      {activity.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Changes you make show up here, newest first.
        </p>
      ) : (
        <ol className="mt-4 space-y-3.5">
          <AnimatePresence initial={false}>
            {activity.slice(0, 8).map((entry) => (
              <motion.li
                key={entry.id}
                layout
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="flex gap-3"
              >
                <span
                  className={`mt-1.5 size-1.5 shrink-0 rounded-full ${DOT_TONE[entry.kind] ?? 'bg-muted-foreground/40'}`}
                />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium leading-snug">{entry.message}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{relativeTime(entry.at)}</p>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      )}
    </section>
  );
}
