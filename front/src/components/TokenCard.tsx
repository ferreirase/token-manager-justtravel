import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/StatusBadge';
import { TokenCountdown } from '@/components/TokenCountdown';
import { Token } from '@/lib/types';
import { formatUUID, formatDate } from '@/lib/utils/validation';
import { ChevronRight, User, Clock } from 'lucide-react';

interface TokenCardProps {
  token: Token;
  onRefresh?: () => void;
}

export function TokenCard({ token, onRefresh }: TokenCardProps) {
  const navigate = useNavigate();
  const isActive = token.status === 'ACTIVE';

  const handleViewDetails = () => {
    navigate(`/tokens/${token.id}`);
  };

  return (
    <Card className="group transition-all duration-200 hover:shadow-md hover:border-primary/20">
      <CardContent className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Token Info */}
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-3">
              <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                {formatUUID(token.id)}
              </code>
              <StatusBadge status={token.status} />
            </div>

            {isActive && (
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                {token.userId && (
                  <div className="flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" />
                    <span className="font-mono text-xs">{formatUUID(token.userId)}</span>
                  </div>
                )}
                {token.activatedAt && (
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    <span className="text-xs">{formatDate(token.activatedAt)}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Actions & Countdown */}
          <div className="flex items-center gap-4">
            {isActive && (
              <TokenCountdown
                expiresAt={token.expiresAt}
                onExpire={onRefresh}
              />
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleViewDetails}
              className="group-hover:bg-primary group-hover:text-primary-foreground"
            >
              Details
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
