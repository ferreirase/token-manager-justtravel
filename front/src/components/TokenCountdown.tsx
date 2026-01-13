import { useState, useEffect } from 'react';
import { formatCountdown, getRemainingSeconds } from '@/lib/utils/validation';
import { cn } from '@/lib/utils';
import { Clock } from 'lucide-react';

interface TokenCountdownProps {
  expiresAt: string | null;
  className?: string;
  onExpire?: () => void;
}

export function TokenCountdown({ expiresAt, className, onExpire }: TokenCountdownProps) {
  const [countdown, setCountdown] = useState(formatCountdown(expiresAt));
  const [isExpiring, setIsExpiring] = useState(false);

  useEffect(() => {
    if (!expiresAt) return;

    const updateCountdown = () => {
      const remaining = getRemainingSeconds(expiresAt);
      setCountdown(formatCountdown(expiresAt));
      setIsExpiring(remaining <= 30);

      if (remaining <= 0) {
        onExpire?.();
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [expiresAt, onExpire]);

  if (!expiresAt) {
    return null;
  }

  return (
    <div
      className={cn(
        'flex items-center gap-1.5 font-mono text-sm tabular-nums',
        isExpiring ? 'text-destructive animate-pulse' : 'text-muted-foreground',
        className
      )}
    >
      <Clock className="h-3.5 w-3.5" />
      <span>{countdown}</span>
    </div>
  );
}
