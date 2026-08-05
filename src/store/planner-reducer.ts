import type { Activity, ActivityKind, Category, PlannerData, Purchase, PurchaseDraft } from '@/types';
import { uid } from '@/lib/utils';
import { formatMoney } from '@/lib/currency';
import { settle, unsettle, withPayment } from '@/lib/purchase';

export type PlannerAction =
  | { type: 'set-budget'; budget: number }
  | { type: 'add-purchase'; draft: PurchaseDraft }
  | { type: 'update-purchase'; id: string; draft: PurchaseDraft }
  | { type: 'remove-purchase'; id: string }
  | { type: 'restore-purchase'; purchase: Purchase; index: number }
  | { type: 'toggle-purchase'; id: string }
  | { type: 'record-payment'; id: string; spent: number }
  | { type: 'duplicate-purchase'; id: string }
  | { type: 'reorder-purchases'; ids: string[] }
  | { type: 'add-category'; name: string; emoji: string }
  | { type: 'rename-category'; id: string; name: string; emoji: string }
  | { type: 'remove-category'; id: string; moveToCategoryId: string | null }
  | { type: 'replace'; data: PlannerData; message: string; kind: ActivityKind };

const ACTIVITY_LIMIT = 40;

function log(data: PlannerData, kind: ActivityKind, message: string): Activity[] {
  const entry: Activity = { id: uid('act'), kind, message, at: Date.now() };
  return [entry, ...data.activity].slice(0, ACTIVITY_LIMIT);
}

function reindex(purchases: Purchase[]): Purchase[] {
  return purchases.map((purchase, index) => ({ ...purchase, order: index }));
}

function categoryName(data: PlannerData, id: string) {
  return data.categories.find((category) => category.id === id)?.name ?? 'Uncategorised';
}

export function plannerReducer(state: PlannerData, action: PlannerAction): PlannerData {
  switch (action.type) {
    case 'set-budget': {
      if (action.budget === state.budget) return state;
      return {
        ...state,
        budget: action.budget,
        activity: log(state, 'budget-changed', `Budget set to ${formatMoney(action.budget)}`),
      };
    }

    case 'add-purchase': {
      const purchase: Purchase = {
        id: uid('pur'),
        emoji: action.draft.emoji,
        title: action.draft.title,
        categoryId: action.draft.categoryId,
        price: action.draft.price,
        spent: 0,
        purchased: false,
        priority: action.draft.priority,
        notes: action.draft.notes,
        createdAt: Date.now(),
        order: 0,
      };
      const seeded = withPayment(purchase, action.draft.spent ?? 0);
      return {
        ...state,
        purchases: reindex([seeded, ...state.purchases]),
        activity: log(state, 'purchase-added', `Added ${seeded.title} · ${formatMoney(seeded.price)}`),
      };
    }

    case 'update-purchase': {
      const existing = state.purchases.find((purchase) => purchase.id === action.id);
      if (!existing) return state;
      return {
        ...state,
        purchases: state.purchases.map((purchase) =>
          purchase.id === action.id
            ? withPayment({ ...purchase, ...action.draft }, action.draft.spent ?? purchase.spent)
            : purchase,
        ),
        activity: log(state, 'purchase-updated', `Edited ${action.draft.title}`),
      };
    }

    case 'remove-purchase': {
      const existing = state.purchases.find((purchase) => purchase.id === action.id);
      if (!existing) return state;
      return {
        ...state,
        purchases: reindex(state.purchases.filter((purchase) => purchase.id !== action.id)),
        activity: log(state, 'purchase-removed', `Deleted ${existing.title}`),
      };
    }

    case 'restore-purchase': {
      const next = [...state.purchases];
      next.splice(Math.min(action.index, next.length), 0, action.purchase);
      return {
        ...state,
        purchases: reindex(next),
        activity: log(state, 'purchase-added', `Restored ${action.purchase.title}`),
      };
    }

    case 'toggle-purchase': {
      const existing = state.purchases.find((purchase) => purchase.id === action.id);
      if (!existing) return state;
      const purchased = !existing.purchased;
      return {
        ...state,
        purchases: state.purchases.map((purchase) =>
          purchase.id === action.id ? (purchased ? settle(purchase) : unsettle(purchase)) : purchase,
        ),
        activity: log(
          state,
          purchased ? 'purchase-checked' : 'purchase-unchecked',
          `${purchased ? 'Bought' : 'Moved back to planned'} ${existing.title}`,
        ),
      };
    }

    case 'record-payment': {
      const existing = state.purchases.find((purchase) => purchase.id === action.id);
      if (!existing) return state;
      const updated = withPayment(existing, action.spent);
      if (updated.spent === existing.spent) return state;

      const message = updated.purchased
        ? `Paid ${existing.title} in full`
        : updated.spent === 0
          ? `Cleared payments on ${existing.title}`
          : `Paid ${formatMoney(updated.spent)} of ${formatMoney(existing.price)} on ${existing.title}`;

      return {
        ...state,
        purchases: state.purchases.map((purchase) => (purchase.id === action.id ? updated : purchase)),
        activity: log(state, updated.purchased ? 'purchase-checked' : 'purchase-part-paid', message),
      };
    }

    case 'duplicate-purchase': {
      const existing = state.purchases.find((purchase) => purchase.id === action.id);
      if (!existing) return state;
      const index = state.purchases.findIndex((purchase) => purchase.id === action.id);
      const copy: Purchase = {
        ...existing,
        id: uid('pur'),
        title: `${existing.title} (copy)`,
        spent: 0,
        purchased: false,
        createdAt: Date.now(),
      };
      const next = [...state.purchases];
      next.splice(index + 1, 0, copy);
      return {
        ...state,
        purchases: reindex(next),
        activity: log(state, 'purchase-duplicated', `Duplicated ${existing.title}`),
      };
    }

    case 'reorder-purchases': {
      const position = new Map(action.ids.map((id, index) => [id, index]));
      const next = [...state.purchases].sort(
        (a, b) => (position.get(a.id) ?? a.order) - (position.get(b.id) ?? b.order),
      );
      return { ...state, purchases: reindex(next) };
    }

    case 'add-category': {
      const category: Category = {
        id: uid('cat'),
        name: action.name,
        emoji: action.emoji,
        createdAt: Date.now(),
      };
      return {
        ...state,
        categories: [...state.categories, category],
        activity: log(state, 'category-added', `Created the ${category.name} category`),
      };
    }

    case 'rename-category': {
      const previous = categoryName(state, action.id);
      return {
        ...state,
        categories: state.categories.map((category) =>
          category.id === action.id ? { ...category, name: action.name, emoji: action.emoji } : category,
        ),
        activity: log(
          state,
          'category-renamed',
          previous === action.name ? `Updated the ${action.name} category` : `Renamed ${previous} to ${action.name}`,
        ),
      };
    }

    case 'remove-category': {
      const name = categoryName(state, action.id);
      const affected = state.purchases.filter((purchase) => purchase.categoryId === action.id);
      const purchases = action.moveToCategoryId
        ? state.purchases.map((purchase) =>
            purchase.categoryId === action.id
              ? { ...purchase, categoryId: action.moveToCategoryId as string }
              : purchase,
          )
        : state.purchases.filter((purchase) => purchase.categoryId !== action.id);

      const detail = action.moveToCategoryId
        ? `moved ${affected.length} purchase${affected.length === 1 ? '' : 's'} to ${categoryName(state, action.moveToCategoryId)}`
        : `deleted ${affected.length} purchase${affected.length === 1 ? '' : 's'}`;

      return {
        ...state,
        categories: state.categories.filter((category) => category.id !== action.id),
        purchases: reindex(purchases),
        activity: log(state, 'category-removed', `Deleted ${name} and ${detail}`),
      };
    }

    case 'replace': {
      return {
        ...action.data,
        activity: log(action.data, action.kind, action.message),
      };
    }

    default:
      return state;
  }
}
