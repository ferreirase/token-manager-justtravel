import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { TokenHistory } from '@/lib/types';
import { formatUUID, formatDate } from '@/lib/utils/validation';
import { History, User, Calendar, Clock } from 'lucide-react';

interface TokenHistoryListProps {
  history: TokenHistory[];
  isLoading?: boolean;
}

export function TokenHistoryList({ history, isLoading }: TokenHistoryListProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Usage History
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="h-5 w-5" />
          Usage History
        </CardTitle>
        <CardDescription>
          {history.length} usage record(s) found
        </CardDescription>
      </CardHeader>
      <CardContent>
        {history.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No usage history found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((record, index) => (
              <div
                key={record.id}
                className="relative pl-6 pb-4 last:pb-0"
              >
                {/* Timeline line */}
                {index < history.length - 1 && (
                  <div className="absolute left-[7px] top-4 bottom-0 w-0.5 bg-border" />
                )}
                {/* Timeline dot */}
                <div className="absolute left-0 top-1 w-3.5 h-3.5 rounded-full bg-primary border-2 border-background" />

                <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">User:</span>
                    <code className="text-xs bg-background px-2 py-0.5 rounded">
                      {formatUUID(record.userId)}
                    </code>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-success" />
                      <span className="text-muted-foreground">Activated:</span>
                      <span>{formatDate(record.activatedAt)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-destructive" />
                      <span className="text-muted-foreground">Released:</span>
                      <span>{record.releasedAt ? formatDate(record.releasedAt) : 'Still active'}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
