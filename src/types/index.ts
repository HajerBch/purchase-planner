export type Priority = 'High' | 'Medium' | 'Low';

export interface Category {
  id: string;
  name: string;
  emoji: string;
  createdAt: number;
}

export interface Purchase {
  id: string;
  emoji: string;
  title: string;
  categoryId: string;
  /** What the item is expected to cost in full. */
  price: number;
  /** How much has actually been paid so far. 0 = untouched, price = settled. */
  spent: number;
  purchased: boolean;
  priority: Priority;
  notes?: string;
  createdAt: number;
  /** Manual position, used by drag-and-drop ordering. */
  order: number;
}

export type ActivityKind =
  | 'purchase-added'
  | 'purchase-updated'
  | 'purchase-removed'
  | 'purchase-checked'
  | 'purchase-unchecked'
  | 'purchase-part-paid'
  | 'purchase-duplicated'
  | 'purchase-reordered'
  | 'category-added'
  | 'category-renamed'
  | 'category-removed'
  | 'budget-changed'
  | 'data-imported'
  | 'data-cleared';

export interface Activity {
  id: string;
  kind: ActivityKind;
  message: string;
  at: number;
}

export interface PlannerData {
  budget: number;
  categories: Category[];
  purchases: Purchase[];
  activity: Activity[];
}

export interface ExportFile {
  app: 'purchase-planner';
  /** 1 predates partial payments; 2 adds `spent` to each purchase. */
  version: 2;
  exportedAt: string;
  budget: number;
  categories: Category[];
  purchases: Purchase[];
}

export type SortKey =
  | 'manual'
  | 'price-desc'
  | 'price-asc'
  | 'newest'
  | 'oldest'
  | 'alphabetical'
  | 'category';

export type StatusFilter = 'all' | 'planned' | 'partial' | 'purchased';

export interface Filters {
  search: string;
  categoryId: string | 'all';
  status: StatusFilter;
  priority: Priority | 'all';
}

export interface PurchaseDraft {
  emoji: string;
  title: string;
  categoryId: string;
  price: number;
  priority: Priority;
  notes?: string;
  spent?: number;
}

export type PaymentState = 'unpaid' | 'partial' | 'settled';

export type ThemePreference = 'light' | 'dark' | 'system';
