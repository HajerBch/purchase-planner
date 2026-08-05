import type { Category, Filters, Purchase, SortKey } from '@/types';
import { clamp } from './utils';

export interface BudgetSummary {
  budget: number;
  planned: number;
  spent: number;
  remaining: number;
  outstanding: number;
  total: number;
  count: number;
  purchasedCount: number;
  progress: number;
  overBudget: boolean;
  allDone: boolean;
}

/**
 * Planned = not yet bought. Spent = already bought. Remaining is measured
 * against everything on the list, so it answers "can I still afford the rest".
 */
export function summarize(purchases: Purchase[], budget: number): BudgetSummary {
  const spent = purchases.filter((p) => p.purchased).reduce((sum, p) => sum + p.price, 0);
  const planned = purchases.filter((p) => !p.purchased).reduce((sum, p) => sum + p.price, 0);
  const total = spent + planned;
  const purchasedCount = purchases.filter((p) => p.purchased).length;

  return {
    budget,
    planned,
    spent,
    remaining: budget - total,
    outstanding: budget - spent,
    total,
    count: purchases.length,
    purchasedCount,
    progress: purchases.length === 0 ? 0 : clamp((purchasedCount / purchases.length) * 100, 0, 100),
    overBudget: total > budget,
    allDone: purchases.length > 0 && purchasedCount === purchases.length,
  };
}

export function matchesFilters(purchase: Purchase, filters: Filters) {
  if (filters.categoryId !== 'all' && purchase.categoryId !== filters.categoryId) return false;
  if (filters.status === 'purchased' && !purchase.purchased) return false;
  if (filters.status === 'planned' && purchase.purchased) return false;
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
  const grandTotal = purchases.reduce((sum, purchase) => sum + purchase.price, 0);

  return categories
    .map((category) => {
      const items = purchases.filter((purchase) => purchase.categoryId === category.id);
      const total = items.reduce((sum, item) => sum + item.price, 0);
      return {
        id: category.id,
        name: category.name,
        emoji: category.emoji,
        total,
        spent: items.filter((i) => i.purchased).reduce((sum, i) => sum + i.price, 0),
        planned: items.filter((i) => !i.purchased).reduce((sum, i) => sum + i.price, 0),
        count: items.length,
        purchasedCount: items.filter((i) => i.purchased).length,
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
