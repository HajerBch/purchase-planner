import * as React from 'react';
import { BarChart3, Keyboard, ListChecks, Plus, Settings2, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { formatMoney } from '@/lib/currency';
import { cn } from '@/lib/utils';
import { ThemeToggle } from './theme-toggle';

export type View = 'plan' | 'stats' | 'settings';

const NAV: Array<{ value: View; label: string; icon: typeof ListChecks; hint: string }> = [
  { value: 'plan', label: 'Plan', icon: ListChecks, hint: 'Press 1' },
  { value: 'stats', label: 'Statistics', icon: BarChart3, hint: 'Press 2' },
  { value: 'settings', label: 'Settings', icon: Settings2, hint: 'Press 3' },
];

interface AppShellProps {
  view: View;
  onViewChange: (view: View) => void;
  budget: number;
  remaining: number;
  overBudget: boolean;
  onAddPurchase: () => void;
  onShowShortcuts: () => void;
  children: React.ReactNode;
}

export function AppShell({
  view,
  onViewChange,
  budget,
  remaining,
  overBudget,
  onAddPurchase,
  onShowShortcuts,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft">
              <Wallet className="size-[18px]" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-extrabold tracking-tight">Purchase Planner</p>
              <p className="tabular text-[11px] text-muted-foreground">
                {formatMoney(budget)} budget ·{' '}
                <span className={overBudget ? 'text-destructive' : 'text-jade'}>
                  {overBudget ? `${formatMoney(Math.abs(remaining))} over` : `${formatMoney(remaining)} left`}
                </span>
              </p>
            </div>
          </div>

          <nav className="mx-auto hidden items-center gap-1 rounded-xl bg-muted p-1 md:flex" aria-label="Main">
            {NAV.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => onViewChange(item.value)}
                aria-current={view === item.value ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-semibold text-muted-foreground transition-all',
                  view === item.value && 'bg-card text-foreground shadow-soft',
                )}
              >
                <item.icon className="size-4" />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={onShowShortcuts} aria-label="Keyboard shortcuts">
                  <Keyboard />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Shortcuts · ?</TooltipContent>
            </Tooltip>
            <ThemeToggle />
            <Button onClick={onAddPurchase} className="ml-1 max-sm:size-10 max-sm:px-0">
              <Plus />
              <span className="max-sm:sr-only">Add purchase</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 md:pb-16">{children}</main>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
        aria-label="Main"
      >
        <div className="flex">
          {NAV.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => onViewChange(item.value)}
              aria-current={view === item.value ? 'page' : undefined}
              className={cn(
                'flex flex-1 flex-col items-center gap-1 py-3 text-[11px] font-semibold text-muted-foreground transition-colors',
                view === item.value && 'text-primary',
              )}
            >
              <item.icon className="size-5" />
              {item.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
