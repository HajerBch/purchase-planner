import { Pencil } from 'lucide-react';
import { DataTransfer } from '@/components/settings/data-transfer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SectionHeading } from '@/components/ui/section-heading';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney } from '@/lib/currency';
import { cn } from '@/lib/utils';
import { usePlanner } from '@/store/planner-context';
import type { ThemePreference } from '@/types';

interface SettingsPageProps {
  onEditBudget: () => void;
  onManageCategories: () => void;
  onShowShortcuts: () => void;
}

const THEMES: Array<{ value: ThemePreference; label: string }> = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

export function SettingsPage({ onEditBudget, onManageCategories, onShowShortcuts }: SettingsPageProps) {
  const { data, summary } = usePlanner();
  const { theme, setTheme } = useTheme();

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Settings"
        title="Budget, categories and your data"
        description="Nothing here leaves your browser."
      />

      <Card>
        <CardHeader>
          <CardTitle>Budget</CardTitle>
          <CardDescription>The single figure every total is measured against.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-4">
          <p className="tabular text-3xl font-bold tracking-tight">{formatMoney(data.budget)}</p>
          <Button variant="outline" onClick={onEditBudget}>
            <Pencil />
            Change budget
          </Button>
          <p className="text-sm text-muted-foreground">
            {summary.overBudget
              ? `The plan is ${formatMoney(Math.abs(summary.remaining))} over.`
              : `${formatMoney(summary.remaining)} still unallocated.`}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Categories</CardTitle>
          <CardDescription>
            {data.categories.length} categories group your {data.purchases.length} purchases.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {data.categories.map((category) => (
              <span
                key={category.id}
                className="flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-[12px] font-medium"
              >
                <span aria-hidden>{category.emoji}</span>
                {category.name}
              </span>
            ))}
          </div>
          <Button variant="outline" onClick={onManageCategories}>
            Manage categories
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Your choice is remembered on this device.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {THEMES.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setTheme(option.value)}
              aria-pressed={theme === option.value}
              className={cn(
                'h-10 rounded-xl border border-input px-4 text-sm font-semibold transition hover:bg-accent',
                theme === option.value && 'border-primary bg-primary/10 text-primary',
              )}
            >
              {option.label}
            </button>
          ))}
        </CardContent>
      </Card>

      <DataTransfer />

      <Card>
        <CardHeader>
          <CardTitle>Keyboard</CardTitle>
          <CardDescription>Move through the plan without reaching for the mouse.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={onShowShortcuts}>
            View shortcuts
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
