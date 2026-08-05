import type { Category, PlannerData, Purchase } from '@/types';

export const STORAGE_KEY = 'purchase-planner.data';
export const THEME_KEY = 'purchase-planner.theme';

export const PRIORITIES = ['High', 'Medium', 'Low'] as const;

export const EMOJI_PALETTE = [
  '🛋️', '🛏️', '🚿', '🍳', '🔌', '👕', '🪴', '🧺', '🪑', '🧊',
  '📺', '💡', '🖼️', '🍽️', '🧹', '🚪', '🪟', '🧴', '⌚', '🎧',
  '💻', '📱', '🚲', '🧰', '🕰️', '🧸', '📚', '☕', '🔋', '🪞',
];

/** Category tints are assigned by index so charts and badges always agree. */
export const CATEGORY_TINTS = [
  '#5B5BD6',
  '#17A67F',
  '#E5484D',
  '#D68B00',
  '#0091C2',
  '#9256D9',
  '#E54666',
  '#3E9B4F',
  '#AB6400',
  '#7E7EDB',
];

export function tintForIndex(index: number) {
  return CATEGORY_TINTS[index % CATEGORY_TINTS.length];
}

const now = Date.now();
const day = 86_400_000;

const seedCategories: Category[] = [
  { id: 'cat_kitchen', name: 'Kitchen', emoji: '🍳', createdAt: now - day * 9 },
  { id: 'cat_bedroom', name: 'Bedroom', emoji: '🛏️', createdAt: now - day * 9 },
  { id: 'cat_living', name: 'Living Room', emoji: '🛋️', createdAt: now - day * 8 },
  { id: 'cat_bathroom', name: 'Bathroom', emoji: '🚿', createdAt: now - day * 8 },
  { id: 'cat_electronics', name: 'Electronics', emoji: '🔌', createdAt: now - day * 7 },
  { id: 'cat_decoration', name: 'Decoration', emoji: '🪴', createdAt: now - day * 6 },
];

const seed: Array<[string, string, string, number, boolean, 'High' | 'Medium' | 'Low', string?]> = [
  ['🛋️', 'Three-seat sofa', 'cat_living', 78000, false, 'High', 'Fabric, neutral grey. Measure the wall first.'],
  ['🛏️', 'Queen bed frame', 'cat_bedroom', 62000, true, 'High'],
  ['🧊', 'Refrigerator', 'cat_kitchen', 95000, false, 'High', 'No-frost, 400L or larger.'],
  ['📺', '55" television', 'cat_electronics', 54000, false, 'Medium'],
  ['🍽️', 'Dinnerware set', 'cat_kitchen', 8500, true, 'Low'],
  ['🚿', 'Shower curtain and rail', 'cat_bathroom', 4200, true, 'Low'],
  ['🪴', 'Floor plants ×3', 'cat_decoration', 6000, false, 'Low', 'Two ficus, one monstera.'],
  ['💡', 'Ceiling lights', 'cat_living', 15000, false, 'Medium'],
  ['🧺', 'Laundry basket', 'cat_bathroom', 2500, true, 'Low'],
  ['🪞', 'Full-length mirror', 'cat_bedroom', 11000, false, 'Medium'],
];

const seedPurchases: Purchase[] = seed.map(
  ([emoji, title, categoryId, price, purchased, priority, notes], index) => ({
    id: `seed_${index}`,
    emoji,
    title,
    categoryId,
    price,
    purchased,
    priority,
    notes,
    createdAt: now - day * (10 - index) + index * 3_600_000,
    order: index,
  }),
);

/** First-run content, so the dashboard is never a blank rectangle. */
export function createInitialData(): PlannerData {
  return {
    budget: 350_000,
    categories: seedCategories,
    purchases: seedPurchases,
    activity: [
      {
        id: 'act_seed',
        kind: 'data-imported',
        message: 'Started a plan with 10 sample purchases',
        at: now - day * 10,
      },
    ],
  };
}

export function createEmptyData(): PlannerData {
  return { budget: 350_000, categories: seedCategories, purchases: [], activity: [] };
}
