import * as React from 'react';
import * as Popover from '@radix-ui/react-popover';
import { EMOJI_PALETTE } from '@/lib/defaults';
import { cn } from '@/lib/utils';

interface EmojiPickerProps {
  value: string;
  onChange: (emoji: string) => void;
  className?: string;
}

export function EmojiPicker({ value, onChange, className }: EmojiPickerProps) {
  const [open, setOpen] = React.useState(false);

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
          className="z-[60] w-[17.5rem] rounded-2xl border border-border bg-popover p-2 shadow-lifted data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
        >
          <div className="grid grid-cols-8 gap-0.5">
            {EMOJI_PALETTE.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  onChange(emoji);
                  setOpen(false);
                }}
                className={cn(
                  'flex size-8 items-center justify-center rounded-lg text-lg transition hover:bg-accent',
                  value === emoji && 'bg-primary/12 ring-1 ring-primary/40',
                )}
              >
                {emoji}
              </button>
            ))}
          </div>
          <div className="mt-2 border-t border-border px-1.5 pt-2">
            <input
              value={value}
              onChange={(event) => onChange(event.target.value.slice(0, 4) || '🛍️')}
              className="h-8 w-full rounded-lg bg-muted px-2 text-center text-sm outline-none"
              aria-label="Or type any emoji"
              placeholder="Or type any emoji"
            />
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
