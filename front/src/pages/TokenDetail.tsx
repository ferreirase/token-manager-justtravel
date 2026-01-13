import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { StatusBadge } from '@/components/StatusBadge';
import { TokenCountdown } from '@/components/TokenCountdown';
import { TokenHistoryList } from '@/components/TokenHistoryList';
import { useTokens } from '@/hooks/useTokens';
import { formatDate } from '@/lib/utils/validation';
import {
  ArrowLeft,
  Coins,
  AlertCircle,
  User,
  Calendar,
  Clock,
  Hash,
  RefreshCw,
} from 'lucide-react';

export default function TokenDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    selectedToken,
    tokenHistory,
    isLoading,
    error,
    getTokenDetail,
    getTokenHistory,
  } = useTokens();

  useEffect(() => {
    if (id) {
      getTokenDetail(id);
      getTokenHistory(id);
    }
  }, [id, getTokenDetail, getTokenHistory]);

  const handleBack = () => {
    navigate('/');
  };

  const handleRefresh = () => {
    if (id) {
      getTokenDetail(id);
      getTokenHistory(id);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card">
          <div className="container py-4">
            <Button variant="ghost" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to List
            </Button>
          </div>
        </header>
        <main className="container py-6">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to List
            </Button>
            <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-6 space-y-6">
        {/* Token Detail Card */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Coins className="h-5 w-5" />
                  Token Details
                </CardTitle>
                <CardDescription>
                  View complete token information and status
                </CardDescription>
              </div>
              {selectedToken && (
                <StatusBadge status={selectedToken.status} className="text-sm px-3 py-1" />
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isLoading && !selectedToken ? (
              <div className="space-y-4">
                <Skeleton className="h-6 w-full max-w-md" />
                <Skeleton className="h-6 w-full max-w-sm" />
                <Skeleton className="h-6 w-full max-w-lg" />
              </div>
            ) : selectedToken ? (
              <div className="space-y-6">
                {/* Token ID */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <div className="flex items-center gap-2 text-muted-foreground min-w-[140px]">
                    <Hash className="h-4 w-4" />
                    <span className="font-medium">Token ID:</span>
                  </div>
                  <code className="text-sm bg-muted px-3 py-1.5 rounded font-mono break-all">
                    {selectedToken.id}
                  </code>
                </div>

                {/* Status with Countdown */}
                {selectedToken.status === 'ACTIVE' && selectedToken.expiresAt && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <div className="flex items-center gap-2 text-muted-foreground min-w-[140px]">
                      <Clock className="h-4 w-4" />
                      <span className="font-medium">Expires In:</span>
                    </div>
                    <TokenCountdown
                      expiresAt={selectedToken.expiresAt}
                      onExpire={handleRefresh}
                      className="text-base"
                    />
                  </div>
                )}

                {/* Active User */}
                {selectedToken.userId && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <div className="flex items-center gap-2 text-muted-foreground min-w-[140px]">
                      <User className="h-4 w-4" />
                      <span className="font-medium">Active User:</span>
                    </div>
                    <code className="text-sm bg-muted px-3 py-1.5 rounded font-mono break-all">
                      {selectedToken.userId}
                    </code>
                  </div>
                )}

                {/* Activation Time */}
                {selectedToken.activatedAt && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <div className="flex items-center gap-2 text-muted-foreground min-w-[140px]">
                      <Calendar className="h-4 w-4" />
                      <span className="font-medium">Activated At:</span>
                    </div>
                    <span className="text-sm">{formatDate(selectedToken.activatedAt)}</span>
                  </div>
                )}

                {/* Expiration Time */}
                {selectedToken.expiresAt && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <div className="flex items-center gap-2 text-muted-foreground min-w-[140px]">
                      <Clock className="h-4 w-4" />
                      <span className="font-medium">Expires At:</span>
                    </div>
                    <span className="text-sm">{formatDate(selectedToken.expiresAt)}</span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-muted-foreground">Token not found</p>
            )}
          </CardContent>
        </Card>

        {/* Token History */}
        <TokenHistoryList history={tokenHistory} isLoading={isLoading && !tokenHistory.length} />
      </main>
    </div>
  );
}
