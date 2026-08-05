import type { Category, Filters, Purchase, SortKey } from '@/types';
import { commitmentOf, outstandingOf, paymentState } from './purchase';
import { clamp } from './utils';

export interface BudgetSummary {
  budget: number;
  /** Money actually handed over, including part-payments. */
  spent: number;
  /** Money still owed across the whole list. */
  planned: number;
  total: number;
  remaining: number;
  /** Budget left once what has already been paid is deducted. */
  outstanding: number;
  count: number;
  purchasedCount: number;
  partialCount: number;
  progress: number;
  paymentProgress: number;
  overBudget: boolean;
  allDone: boolean;
}

/**
 * Spent counts every dirham paid, whether the item is finished or half-paid.
 * Planned is what is still owed. Together they answer "can I still afford
 * the rest of this list".
 */
export function summarize(purchases: Purchase[], budget: number): BudgetSummary {
  const spent = purchases.reduce((sum, purchase) => sum + purchase.spent, 0);
  const planned = purchases.reduce((sum, purchase) => sum + outstandingOf(purchase), 0);
  const total = purchases.reduce((sum, purchase) => sum + commitmentOf(purchase), 0);
  const purchasedCount = purchases.filter((purchase) => purchase.purchased).length;
  const partialCount = purchases.filter((purchase) => paymentState(purchase) === 'partial').length;

  return {
    budget,
    spent,
    planned,
    total,
    remaining: budget - total,
    outstanding: budget - spent,
    count: purchases.length,
    purchasedCount,
    partialCount,
    progress: purchases.length === 0 ? 0 : clamp((purchasedCount / purchases.length) * 100, 0, 100),
    paymentProgress: total === 0 ? 0 : clamp((spent / total) * 100, 0, 100),
    overBudget: total > budget,
    allDone: purchases.length > 0 && purchasedCount === purchases.length,
  };
}

export function matchesFilters(purchase: Purchase, filters: Filters) {
  if (filters.categoryId !== 'all' && purchase.categoryId !== filters.categoryId) return false;
  if (filters.status === 'purchased' && !purchase.purchased) return false;
  if (filters.status === 'planned' && purchase.purchased) return false;
  if (filters.status === 'partial' && paymentState(purchase) !== 'partial') return false;
  if (filters.priority !== 'all' && purchase.priority !== filters.priority) return false;
  if (filters.search.trim()) {
    const needle = filters.search.trim().toLowerCase();
    const haystack = `${purchase.title} ${purchase.notes ?? ''}`.toLowerCase();
    if (!haystack.includes(needle)) return false;
  }
  return true;
}

const PRIORITY_WEIGHT: Record<Purchase['priority'], number> = { High: 0, Medium: 1, Low: 2 };

export function sortPurchases(purchases: Purchase[], sort: SortKey, categories: Category[]) {
  const names = new Map(categories.map((category) => [category.id, category.name]));
  const copy = [...purchases];

  switch (sort) {
    case 'price-desc':
      return copy.sort((a, b) => b.price - a.price);
    case 'price-asc':
      return copy.sort((a, b) => a.price - b.price);
    case 'newest':
      return copy.sort((a, b) => b.createdAt - a.createdAt);
    case 'oldest':
      return copy.sort((a, b) => a.createdAt - b.createdAt);
    case 'alphabetical':
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case 'category':
      return copy.sort(
        (a, b) =>
          (names.get(a.categoryId) ?? '').localeCompare(names.get(b.categoryId) ?? '') ||
          PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority] ||
          b.price - a.price,
      );
    default:
      return copy.sort((a, b) => a.order - b.order);
  }
}

export interface CategoryBreakdown {
  id: string;
  name: string;
  emoji: string;
  total: number;
  spent: number;
  planned: number;
  count: number;
  purchasedCount: number;
  share: number;
}

export function breakdownByCategory(purchases: Purchase[], categories: Category[]): CategoryBreakdown[] {
  const grandTotal = purchases.reduce((sum, purchase) => sum + commitmentOf(purchase), 0);

  return categories
    .map((category) => {
      const items = purchases.filter((purchase) => purchase.categoryId === category.id);
      const total = items.reduce((sum, item) => sum + commitmentOf(item), 0);
      return {
        id: category.id,
        name: category.name,
        emoji: category.emoji,
        total,
        spent: items.reduce((sum, item) => sum + item.spent, 0),
        planned: items.reduce((sum, item) => sum + outstandingOf(item), 0),
        count: items.length,
        purchasedCount: items.filter((item) => item.purchased).length,
        share: grandTotal === 0 ? 0 : (total / grandTotal) * 100,
      };
    })
    .sort((a, b) => b.total - a.total);
}

export function averagePrice(purchases: Purchase[]) {
  if (purchases.length === 0) return 0;
  return purchases.reduce((sum, purchase) => sum + purchase.price, 0) / purchases.length;
}

export function mostExpensive(purchases: Purchase[], limit = 5) {
  return [...purchases].sort((a, b) => b.price - a.price).slice(0, limit);
}

export function countByPriority(purchases: Purchase[]) {
  return {
    High: purchases.filter((p) => p.priority === 'High').length,
    Medium: purchases.filter((p) => p.priority === 'Medium').length,
    Low: purchases.filter((p) => p.priority === 'Low').length,
  };
}
