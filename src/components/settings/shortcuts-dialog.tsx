import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const SHORTCUTS: Array<[string, string]> = [
  ['N', 'Add a purchase'],
  ['/', 'Jump to search'],
  ['G', 'Toggle grouping by category'],
  ['D', 'Switch light and dark'],
  ['1 · 2 · 3', 'Plan, Statistics, Settings'],
  ['?', 'Open this list'],
  ['Enter', 'Submit the open form'],
  ['Esc', 'Close a dialog or menu'],
];

export function ShortcutsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>Single keys work anywhere outside a text field.</DialogDescription>
        </DialogHeader>
        <dl className="divide-y divide-border">
          {SHORTCUTS.map(([keys, description]) => (
            <div key={keys} className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-sm text-muted-foreground">{description}</dt>
              <dd className="flex gap-1">
                {keys.split(' · ').map((key) => (
                  <kbd
                    key={key}
                    className="tabular rounded-md border border-border bg-muted px-2 py-1 text-[11px] font-semibold uppercase"
                  >
                    {key}
                  </kbd>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );
}
