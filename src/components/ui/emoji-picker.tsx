import * as React from 'react';
import * as Popover from '@radix-ui/react-popover';
import { Search, X } from 'lucide-react';
import {
  loadEmojiGroups,
  readRecentEmoji,
  rememberEmoji,
  searchEmoji,
  STARTER_EMOJI,
  type EmojiEntry,
  type EmojiGroup,
} from '@/lib/emoji';
import { cn } from '@/lib/utils';

interface EmojiPickerProps {
  value: string;
  onChange: (emoji: string) => void;
  className?: string;
}

/** Short labels keep nine group tabs on one row at popover width. */
const GROUP_LABEL: Record<string, string> = {
  'Smileys & Emotion': 'Smileys',
  'People & Body': 'People',
  'Animals & Nature': 'Nature',
  'Food & Drink': 'Food',
  'Travel & Places': 'Travel',
  Activities: 'Activity',
  Objects: 'Objects',
  Symbols: 'Symbols',
  Flags: 'Flags',
};

export function EmojiPicker({ value, onChange, className }: EmojiPickerProps) {
  const [open, setOpen] = React.useState(false);
  const [groups, setGroups] = React.useState<EmojiGroup[] | null>(null);
  const [failed, setFailed] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [activeGroup, setActiveGroup] = React.useState(0);
  const [recent, setRecent] = React.useState<string[]>([]);

  React.useEffect(() => {
    if (!open) return;
    setQuery('');
    setRecent(readRecentEmoji());
    loadEmojiGroups().then(setGroups).catch(() => setFailed(true));
  }, [open]);

  const results = React.useMemo(
    () => (groups && query.trim() ? searchEmoji(groups, query) : null),
    [groups, query],
  );

  const choose = (emoji: string) => {
    onChange(emoji);
    setRecent(rememberEmoji(emoji));
    setOpen(false);
  };

  const shown: EmojiEntry[] = results ?? groups?.[activeGroup]?.emojis ?? [];
  const quickPicks = recent.length > 0 ? recent : STARTER_EMOJI;

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        className={cn(
          'flex size-11 shrink-0 items-center justify-center rounded-xl border border-input bg-background text-xl shadow-sm transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          className,
        )}
        aria-label="Choose an icon"
      >
        {value}
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          sideOffset={8}
          align="start"
          className="z-[60] w-[21rem] max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-popover p-2.5 shadow-lifted data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search all emoji…"
              aria-label="Search emoji"
              autoFocus
              className="h-9 w-full rounded-xl border border-input bg-background pl-8 pr-8 text-sm outline-none placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition hover:bg-accent hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="size-3" />
              </button>
            ) : null}
          </div>

          {!query ? (
            <div className="mt-2">
              <p className="px-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                {recent.length > 0 ? 'Recent' : 'Quick picks'}
              </p>
              <div className="mt-1 flex flex-wrap gap-0.5">
                {quickPicks.slice(0, 12).map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => choose(emoji)}
                    className={cn(
                      'flex size-8 items-center justify-center rounded-lg text-lg transition hover:bg-accent',
                      value === emoji && 'bg-primary/12 ring-1 ring-primary/40',
                    )}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {!query && groups ? (
            <div className="mt-2 flex gap-0.5 overflow-x-auto border-t border-border pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {groups.map((group, index) => (
                <button
                  key={group.name}
                  type="button"
                  onClick={() => setActiveGroup(index)}
                  className={cn(
                    'shrink-0 rounded-lg px-2 py-1 text-[11px] font-semibold text-muted-foreground transition hover:bg-accent',
                    activeGroup === index && 'bg-secondary text-foreground',
                  )}
                >
                  {GROUP_LABEL[group.name] ?? group.name}
                </button>
              ))}
            </div>
          ) : null}

          <div className="mt-2 h-52 overflow-y-auto">
            {failed ? (
              <p className="p-4 text-center text-sm text-muted-foreground">
                The emoji list didn&rsquo;t load. Type any emoji in the box below instead.
              </p>
            ) : !groups ? (
              <div className="grid grid-cols-8 gap-0.5">
                {Array.from({ length: 40 }).map((_, index) => (
                  <div key={index} className="size-8 animate-pulse rounded-lg bg-muted" />
                ))}
              </div>
            ) : shown.length === 0 ? (
              <p className="p-4 text-center text-sm text-muted-foreground">
                Nothing matches &ldquo;{query}&rdquo;.
              </p>
            ) : (
              <div className="grid grid-cols-8 gap-0.5">
                {shown.map((entry) => (
                  <button
                    key={entry.slug}
                    type="button"
                    title={entry.name}
                    onClick={() => choose(entry.emoji)}
                    className={cn(
                      'flex size-8 items-center justify-center rounded-lg text-lg transition hover:bg-accent',
                      value === entry.emoji && 'bg-primary/12 ring-1 ring-primary/40',
                    )}
                  >
                    {entry.emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-2 border-t border-border px-1 pt-2">
            <input
              value={value}
              onChange={(event) => onChange(event.target.value.slice(0, 8) || '🛍️')}
              className="h-8 w-full rounded-lg bg-muted px-2 text-center text-sm outline-none"
              aria-label="Or paste any emoji"
              placeholder="Or paste any emoji"
            />
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
