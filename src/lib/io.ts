import type { Category, ExportFile, PlannerData, Priority, Purchase } from '@/types';
import { PRIORITIES, createInitialData } from './defaults';
import { uid } from './utils';

export class ImportError extends Error {}

/** Bumped to 2 when partial payments landed. Version 1 files still import. */
export const PLAN_FORMAT_VERSION = 2;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toPriority(value: unknown): Priority {
  return PRIORITIES.includes(value as Priority) ? (value as Priority) : 'Medium';
}

function toPositiveInt(value: unknown, fallback = 0) {
  const parsed = typeof value === 'number' ? value : Number.parseInt(String(value ?? ''), 10);
  if (!Number.isFinite(parsed) || parsed < 0) return fallback;
  return Math.round(parsed);
}

function toTimestamp(value: unknown) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const parsed = Date.parse(String(value ?? ''));
  return Number.isNaN(parsed) ? Date.now() : parsed;
}

/**
 * Repairs a loosely-shaped payload into a valid plan: unknown fields are
 * dropped, missing fields get sane defaults, and purchases pointing at a
 * category that no longer exists are re-homed instead of vanishing.
 */
export function normalizePlannerData(input: unknown): PlannerData {
  if (!isObject(input)) throw new ImportError('This file does not contain a Purchase Planner plan.');

  const rawCategories = Array.isArray(input.categories) ? input.categories : [];
  const rawPurchases = Array.isArray(input.purchases) ? input.purchases : [];

  if (rawCategories.length === 0 && rawPurchases.length === 0 && input.budget === undefined) {
    throw new ImportError('No budget, categories or purchases found in this file.');
  }

  const categories: Category[] = rawCategories.filter(isObject).map((raw, index) => ({
    id: typeof raw.id === 'string' && raw.id ? raw.id : uid('cat'),
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 40) : `Category ${index + 1}`,
    emoji: typeof raw.emoji === 'string' && raw.emoji ? raw.emoji : '📦',
    createdAt: toTimestamp(raw.createdAt),
  }));

  if (categories.length === 0) {
    categories.push({ id: uid('cat'), name: 'General', emoji: '📦', createdAt: Date.now() });
  }

  const known = new Set(categories.map((category) => category.id));
  const byName = new Map(categories.map((category) => [category.name.toLowerCase(), category.id]));
  const fallbackCategoryId = categories[0].id;

  const purchases: Purchase[] = rawPurchases.filter(isObject).map((raw, index) => {
    const declared = typeof raw.categoryId === 'string' ? raw.categoryId : undefined;
    const byLabel = typeof raw.category === 'string' ? byName.get(raw.category.toLowerCase()) : undefined;
    const categoryId = declared && known.has(declared) ? declared : (byLabel ?? fallbackCategoryId);
    const price = toPositiveInt(raw.price);

    // Version 1 files have no `spent`: a ticked item is treated as paid in
    // full, an unticked one as untouched. Version 2 files carry it directly.
    const hasSpent = raw.spent !== undefined && raw.spent !== null;
    const declaredPurchased = Boolean(raw.purchased);
    const spent = hasSpent ? toPositiveInt(raw.spent) : declaredPurchased ? price : 0;
    const purchased = hasSpent ? (price > 0 ? spent >= price : declaredPurchased) : declaredPurchased;

    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : uid('pur'),
      emoji: typeof raw.emoji === 'string' && raw.emoji ? raw.emoji : '🛍️',
      title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim().slice(0, 80) : 'Untitled purchase',
      categoryId,
      price,
      spent,
      purchased,
      priority: toPriority(raw.priority),
      notes: typeof raw.notes === 'string' && raw.notes.trim() ? raw.notes.trim().slice(0, 500) : undefined,
      createdAt: toTimestamp(raw.createdAt),
      order: typeof raw.order === 'number' ? raw.order : index,
    };
  });

  // Ids must be unique or React keys and drag-and-drop both misbehave.
  const seen = new Set<string>();
  for (const purchase of purchases) {
    while (seen.has(purchase.id)) purchase.id = uid('pur');
    seen.add(purchase.id);
  }

  const activity = Array.isArray(input.activity)
    ? input.activity.filter(isObject).slice(0, 60).map((raw) => ({
        id: typeof raw.id === 'string' && raw.id ? raw.id : uid('act'),
        kind: (typeof raw.kind === 'string' ? raw.kind : 'purchase-updated') as PlannerData['activity'][number]['kind'],
        message: typeof raw.message === 'string' ? raw.message : 'Plan updated',
        at: toTimestamp(raw.at),
      }))
    : [];

  return {
    budget: toPositiveInt(input.budget, createInitialData().budget),
    categories,
    purchases: purchases.sort((a, b) => a.order - b.order).map((purchase, index) => ({ ...purchase, order: index })),
    activity,
  };
}

export function buildExportFile(data: PlannerData): ExportFile {
  return {
    app: 'purchase-planner',
    version: PLAN_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    budget: data.budget,
    categories: data.categories,
    purchases: data.purchases,
  };
}

export function exportFilename() {
  const stamp = new Date().toISOString().slice(0, 10);
  return `purchase-planner-${stamp}.json`;
}
