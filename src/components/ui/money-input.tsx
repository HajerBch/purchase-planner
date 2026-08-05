import * as React from 'react';
import { formatNumber, parseMoney } from '@/lib/currency';
import { cn } from '@/lib/utils';
import { Input } from './input';

interface MoneyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  value: number;
  onValueChange: (value: number) => void;
}

/** Keeps thousand separators visible while the user types. */
export const MoneyInput = React.forwardRef<HTMLInputElement, MoneyInputProps>(
  ({ value, onValueChange, className, ...props }, ref) => (
    <div className="relative">
      <Input
        ref={ref}
        inputMode="numeric"
        autoComplete="off"
        value={value === 0 ? '' : formatNumber(value)}
        onChange={(event) => onValueChange(parseMoney(event.target.value))}
        placeholder="0"
        className={cn('tabular pr-14 text-right', className)}
        {...props}
      />
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground">
        DZD
      </span>
    </div>
  ),
);
MoneyInput.displayName = 'MoneyInput';
