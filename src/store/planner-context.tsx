import * as React from 'react';
import { createEmptyData } from '@/lib/defaults';
import { normalizePlannerData } from '@/lib/io';
import { loadData, saveData } from '@/lib/storage';
import { summarize, type BudgetSummary } from '@/lib/stats';
import type { Category, PlannerData, Purchase, PurchaseDraft } from '@/types';
import { plannerReducer, type PlannerAction } from './planner-reducer';

interface PlannerContextValue {
  data: PlannerData;
  summary: BudgetSummary;
  categoryById: Map<string, Category>;
  hydrated: boolean;
  dispatch: React.Dispatch<PlannerAction>;
  setBudget: (budget: number) => void;
  addPurchase: (draft: PurchaseDraft) => void;
  updatePurchase: (id: string, draft: PurchaseDraft) => void;
  removePurchase: (id: string) => { purchase: Purchase; index: number } | null;
  restorePurchase: (purchase: Purchase, index: number) => void;
  togglePurchase: (id: string) => void;
  recordPayment: (id: string, spent: number) => void;
  duplicatePurchase: (id: string) => void;
  reorderPurchases: (ids: string[]) => void;
  addCategory: (name: string, emoji: string) => void;
  renameCategory: (id: string, name: string, emoji: string) => void;
  removeCategory: (id: string, moveToCategoryId: string | null) => void;
  replaceData: (data: PlannerData, message: string, kind: PlannerData['activity'][number]['kind']) => void;
  clearAll: () => void;
}

const PlannerContext = React.createContext<PlannerContextValue | null>(null);

export function PlannerProvider({ children }: { children: React.ReactNode }) {
  const [data, dispatch] = React.useReducer(plannerReducer, undefined, loadData);
  const [hydrated, setHydrated] = React.useState(false);

  // A single short beat lets the skeletons render instead of a layout snap.
  React.useEffect(() => {
    const timer = window.setTimeout(() => setHydrated(true), 420);
    return () => window.clearTimeout(timer);
  }, []);

  // Every state change persists immediately — the app has no Save button.
  React.useEffect(() => {
    saveData(data);
  }, [data]);

  // Keep two tabs of the same plan in step.
  React.useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== 'purchase-planner.data' || !event.newValue) return;
      try {
        dispatch({
          type: 'replace',
          data: normalizePlannerData(JSON.parse(event.newValue)),
          message: 'Synced from another tab',
          kind: 'data-imported',
        });
      } catch {
        /* Ignore an unreadable payload from the other tab. */
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const summary = React.useMemo(() => summarize(data.purchases, data.budget), [data.purchases, data.budget]);
  const categoryById = React.useMemo(
    () => new Map(data.categories.map((category) => [category.id, category])),
    [data.categories],
  );

  const value = React.useMemo<PlannerContextValue>(() => {
    const removePurchase = (id: string) => {
      const index = data.purchases.findIndex((purchase) => purchase.id === id);
      if (index === -1) return null;
      const purchase = data.purchases[index];
      dispatch({ type: 'remove-purchase', id });
      return { purchase, index };
    };

    return {
      data,
      summary,
      categoryById,
      hydrated,
      dispatch,
      setBudget: (budget) => dispatch({ type: 'set-budget', budget }),
      addPurchase: (draft) => dispatch({ type: 'add-purchase', draft }),
      updatePurchase: (id, draft) => dispatch({ type: 'update-purchase', id, draft }),
      removePurchase,
      restorePurchase: (purchase, index) => dispatch({ type: 'restore-purchase', purchase, index }),
      togglePurchase: (id) => dispatch({ type: 'toggle-purchase', id }),
      recordPayment: (id, spent) => dispatch({ type: 'record-payment', id, spent }),
      duplicatePurchase: (id) => dispatch({ type: 'duplicate-purchase', id }),
      reorderPurchases: (ids) => dispatch({ type: 'reorder-purchases', ids }),
      addCategory: (name, emoji) => dispatch({ type: 'add-category', name, emoji }),
      renameCategory: (id, name, emoji) => dispatch({ type: 'rename-category', id, name, emoji }),
      removeCategory: (id, moveToCategoryId) => dispatch({ type: 'remove-category', id, moveToCategoryId }),
      replaceData: (next, message, kind) => dispatch({ type: 'replace', data: next, message, kind }),
      clearAll: () =>
        dispatch({
          type: 'replace',
          data: { ...createEmptyData(), budget: data.budget, categories: data.categories },
          message: 'Cleared every purchase',
          kind: 'data-cleared',
        }),
    };
  }, [data, summary, categoryById, hydrated]);

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
}

export function usePlanner() {
  const context = React.useContext(PlannerContext);
  if (!context) throw new Error('usePlanner must be used inside <PlannerProvider>');
  return context;
}
