import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Priority } from '@/types';

const CONFIG = {
  High: { variant: 'rose', Icon: ArrowUp },
  Medium: { variant: 'amber', Icon: Minus },
  Low: { variant: 'outline', Icon: ArrowDown },
} as const;

export function PriorityBadge({ priority }: { priority: Priority }) {
  const { variant, Icon } = CONFIG[priority];
  return (
    <Badge variant={variant}>
      <Icon className="size-3" />
      {priority}
    </Badge>
  );
}
