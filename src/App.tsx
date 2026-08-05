import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppShell, type View } from '@/components/layout/app-shell';
import { CategoryManager } from '@/components/categories/category-manager';
import { PurchaseDialog } from '@/components/purchases/purchase-dialog';
import { BudgetDialog } from '@/components/settings/budget-dialog';
import { ShortcutsDialog } from '@/components/settings/shortcuts-dialog';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useConfetti } from '@/hooks/use-confetti';
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts';
import { useTheme } from '@/hooks/use-theme';
import { useToast } from '@/hooks/use-toast';
import { PlanPage } from '@/pages/plan-page';
import { SettingsPage } from '@/pages/settings-page';
import { Skeleton } from '@/components/ui/skeleton';
import { usePlanner } from '@/store/planner-context';
import type { Filters, Purchase, PurchaseDraft, SortKey } from '@/types';

// Recharts is only needed on the statistics view, so it loads on demand.
const StatisticsPage = React.lazy(() =>
  import('@/pages/statistics-page').then((module) => ({ default: module.StatisticsPage })),
);

function ChartsFallback() {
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

export default function App() {
  const planner = usePlanner();
  const { toast } = useToast();
  const { toggle: toggleTheme } = useTheme();
  const celebrate = useConfetti();

  const [view, setView] = React.useState<View>('plan');
  const [filters, setFilters] = React.useState<Filters>({
    search: '',
    categoryId: 'all',
    status: 'all',
    priority: 'all',
  });
  const [sort, setSort] = React.useState<SortKey>('manual');
  const [grouped, setGrouped] = React.useState(false);

  const [editing, setEditing] = React.useState<Purchase | null>(null);
  const [purchaseDialogOpen, setPurchaseDialogOpen] = React.useState(false);
  const [budgetDialogOpen, setBudgetDialogOpen] = React.useState(false);
  const [categoryManagerOpen, setCategoryManagerOpen] = React.useState(false);
  const [shortcutsOpen, setShortcutsOpen] = React.useState(false);

  const searchRef = React.useRef<HTMLInputElement>(null);

  const openAdd = React.useCallback(() => {
    setEditing(null);
    setPurchaseDialogOpen(true);
  }, []);

  const openEdit = React.useCallback((purchase: Purchase) => {
    setEditing(purchase);
    setPurchaseDialogOpen(true);
  }, []);

  // Celebrate only on the transition into a fully-bought list, never on reload.
  const wasComplete = React.useRef(planner.summary.allDone);
  React.useEffect(() => {
    if (planner.summary.allDone && !wasComplete.current) {
      celebrate();
      toast({
        title: 'Everything on the list is bought',
        description: `${planner.summary.purchasedCount} purchases done. Nicely handled.`,
        tone: 'success',
      });
    }
    wasComplete.current = planner.summary.allDone;
  }, [planner.summary.allDone, planner.summary.purchasedCount, celebrate, toast]);

  useKeyboardShortcuts(
    React.useMemo(
      () => ({
        n: openAdd,
        '/': () => {
          setView('plan');
          window.setTimeout(() => searchRef.current?.focus(), 40);
        },
        g: () => setGrouped((previous) => !previous),
        d: toggleTheme,
        '?': () => setShortcutsOpen(true),
        '1': () => setView('plan'),
        '2': () => setView('stats'),
        '3': () => setView('settings'),
      }),
      [openAdd, toggleTheme],
    ),
  );

  const handleSubmitPurchase = (draft: PurchaseDraft) => {
    if (editing) {
      planner.updatePurchase(editing.id, draft);
      toast({ title: 'Purchase updated', tone: 'success' });
    } else {
      planner.addPurchase(draft);
      toast({ title: `Added ${draft.title}`, tone: 'success' });
    }
    setEditing(null);
  };

  return (
    <TooltipProvider delayDuration={300}>
      <AppShell
        view={view}
        onViewChange={setView}
        budget={planner.data.budget}
        remaining={planner.summary.remaining}
        overBudget={planner.summary.overBudget}
        onAddPurchase={openAdd}
        onShowShortcuts={() => setShortcutsOpen(true)}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {view === 'plan' ? (
              <PlanPage
                filters={filters}
                onFiltersChange={setFilters}
                sort={sort}
                onSortChange={setSort}
                grouped={grouped}
                onGroupedChange={setGrouped}
                searchRef={searchRef}
                onAddPurchase={openAdd}
                onEditPurchase={openEdit}
                onManageCategories={() => setCategoryManagerOpen(true)}
                onEditBudget={() => setBudgetDialogOpen(true)}
              />
            ) : null}

            {view === 'stats' ? (
              <React.Suspense fallback={<ChartsFallback />}>
                <StatisticsPage onAddPurchase={openAdd} />
              </React.Suspense>
            ) : null}

            {view === 'settings' ? (
              <SettingsPage
                onEditBudget={() => setBudgetDialogOpen(true)}
                onManageCategories={() => setCategoryManagerOpen(true)}
                onShowShortcuts={() => setShortcutsOpen(true)}
              />
            ) : null}
          </motion.div>
        </AnimatePresence>
      </AppShell>

      <PurchaseDialog
        open={purchaseDialogOpen}
        onOpenChange={(open) => {
          setPurchaseDialogOpen(open);
          if (!open) setEditing(null);
        }}
        purchase={editing}
        categories={planner.data.categories}
        defaultCategoryId={filters.categoryId === 'all' ? undefined : filters.categoryId}
        onSubmit={handleSubmitPurchase}
      />

      <BudgetDialog
        open={budgetDialogOpen}
        onOpenChange={setBudgetDialogOpen}
        budget={planner.data.budget}
        committed={planner.summary.total}
        onSave={(budget) => {
          planner.setBudget(budget);
          toast({ title: 'Budget updated', tone: 'success' });
        }}
      />

      <CategoryManager
        open={categoryManagerOpen}
        onOpenChange={setCategoryManagerOpen}
        categories={planner.data.categories}
        purchases={planner.data.purchases}
        onAdd={(name, emoji) => {
          planner.addCategory(name, emoji);
          toast({ title: `Created ${name}`, tone: 'success' });
        }}
        onRename={planner.renameCategory}
        onRemove={(id, moveToCategoryId) => {
          planner.removeCategory(id, moveToCategoryId);
          if (filters.categoryId === id) setFilters((prev) => ({ ...prev, categoryId: 'all' }));
          toast({
            title: 'Category deleted',
            description: moveToCategoryId ? 'Its purchases were moved.' : 'Its purchases were removed too.',
            tone: 'warning',
          });
        }}
      />

      <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
    </TooltipProvider>
  );
}
