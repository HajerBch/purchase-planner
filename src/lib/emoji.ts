export interface EmojiEntry {
  emoji: string;
  name: string;
  slug: string;
}

export interface EmojiGroup {
  name: string;
  emojis: EmojiEntry[];
}

export const RECENT_EMOJI_KEY = 'purchase-planner.recent-emoji';
const RECENT_LIMIT = 24;

/** Sensible openers for a shopping list, shown before any history exists. */
export const STARTER_EMOJI = [
  '🛍️', '🛋️', '🛏️', '🚿', '🍳', '🔌', '👕', '🪴', '🪑', '🧊', '📺', '💡',
];

let cache: EmojiGroup[] | null = null;
let inflight: Promise<EmojiGroup[]> | null = null;

/**
 * The full Unicode set is ~1,900 entries, so it is fetched on first use and
 * kept in memory afterwards. Nothing here reaches the initial bundle.
 */
export function loadEmojiGroups(): Promise<EmojiGroup[]> {
  if (cache) return Promise.resolve(cache);
  if (inflight) return inflight;

  inflight = import('unicode-emoji-json/data-by-group.json')
    .then((module) => {
      const raw = (module.default ?? module) as Array<{
        name: string;
        emojis: Array<{ emoji: string; name: string; slug: string }>;
      }>;
      cache = raw.map((group) => ({
        name: group.name,
        emojis: group.emojis.map(({ emoji, name, slug }) => ({ emoji, name, slug })),
      }));
      return cache;
    })
    .finally(() => {
      inflight = null;
    });

  return inflight;
}

export function searchEmoji(groups: EmojiGroup[], query: string, limit = 120): EmojiEntry[] {
  const needle = query.trim().toLowerCase().replace(/\s+/g, '_');
  if (!needle) return [];

  const starts: EmojiEntry[] = [];
  const contains: EmojiEntry[] = [];

  for (const group of groups) {
    for (const entry of group.emojis) {
      if (entry.slug.startsWith(needle)) starts.push(entry);
      else if (entry.slug.includes(needle)) contains.push(entry);
      if (starts.length >= limit) return starts;
    }
  }

  return [...starts, ...contains].slice(0, limit);
}

export function readRecentEmoji(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_EMOJI_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string').slice(0, RECENT_LIMIT);
  } catch {
    return [];
  }
}

export function rememberEmoji(emoji: string): string[] {
  const next = [emoji, ...readRecentEmoji().filter((item) => item !== emoji)].slice(0, RECENT_LIMIT);
  try {
    window.localStorage.setItem(RECENT_EMOJI_KEY, JSON.stringify(next));
  } catch {
    /* Private mode: recents simply do not persist. */
  }
  return next;
}
