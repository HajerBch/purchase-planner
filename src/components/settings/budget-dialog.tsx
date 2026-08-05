import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { MoneyInput } from '@/components/ui/money-input';
import { formatMoney } from '@/lib/currency';

interface BudgetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budget: number;
  committed: number;
  onSave: (budget: number) => void;
}

const PRESETS = [150_000, 350_000, 600_000, 1_000_000];

export function BudgetDialog({ open, onOpenChange, budget, committed, onSave }: BudgetDialogProps) {
  const [value, setValue] = React.useState(budget);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!open) return;
    setValue(budget);
    const timer = window.setTimeout(() => inputRef.current?.select(), 60);
    return () => window.clearTimeout(timer);
  }, [open, budget]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    onSave(value);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Set your budget</DialogTitle>
          <DialogDescription>
            Every total on the dashboard recalculates against this number.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="budget-amount">Budget</Label>
            <MoneyInput
              id="budget-amount"
              ref={inputRef}
              value={value}
              onValueChange={setValue}
              className="h-12 text-lg"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <Button key={preset} type="button" variant="outline" size="sm" onClick={() => setValue(preset)}>
                {formatMoney(preset)}
              </Button>
            ))}
          </div>

          <p className="rounded-xl bg-muted/60 px-3.5 py-3 text-[13px] text-muted-foreground">
            Your list currently commits <span className="tabular font-semibold text-foreground">{formatMoney(committed)}</span>
            {value >= committed
              ? `, leaving ${formatMoney(value - committed)} spare.`
              : `, which is ${formatMoney(committed - value)} over this budget.`}
          </p>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit">Save budget</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
