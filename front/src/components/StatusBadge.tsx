import { Badge } from '@/components/ui/badge';
import { TokenStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: TokenStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const isActive = status === 'ACTIVE';

  return (
    <Badge
      variant={isActive ? 'default' : 'secondary'}
      className={cn(
        'font-medium text-xs uppercase tracking-wider',
        isActive && 'bg-success text-success-foreground hover:bg-success/90',
        !isActive && 'bg-muted text-muted-foreground',
        className
      )}
    >
      {status}
    </Badge>
  );
}
