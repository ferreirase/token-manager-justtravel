import { useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { TokenCard } from '@/components/TokenCard';
import { TokenFilter } from '@/components/TokenFilter';
import { ClearActiveButton } from '@/components/ClearActiveButton';
import { useTokens } from '@/hooks/useTokens';
import { RefreshCw, AlertCircle, Inbox } from 'lucide-react';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function TokenList() {
  const {
    tokens,
    filter,
    isLoading,
    error,
    fetchTokens,
    setFilter,
    page,
    pageSize,
    setPage,
    setPageSize,
  } = useTokens();

  useEffect(() => {
    fetchTokens('ALL');
  }, [fetchTokens]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchTokens('ALL');
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchTokens]);

  const counts = useMemo(() => {
    return {
      all: tokens.length,
      available: tokens.filter((t) => t.status === 'AVAILABLE').length,
      active: tokens.filter((t) => t.status === 'ACTIVE').length,
    };
  }, [tokens]);

  const filteredTokens = useMemo(() => {
    if (filter === 'ALL') return tokens;
    return tokens.filter((t) => t.status === filter);
  }, [tokens, filter]);

  const paginatedTokens = useMemo(() => {
    const startIndex = (page - 1) * pageSize;
    return filteredTokens.slice(startIndex, startIndex + pageSize);
  }, [filteredTokens, page, pageSize]);

  const totalPages = Math.ceil(filteredTokens.length / pageSize);

  const handleRefresh = () => {
    fetchTokens('ALL');
  };

  const handleFilterChange = (newFilter: typeof filter) => {
    setFilter(newFilter);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              Token List
            </CardTitle>
            <CardDescription>
              Manage and monitor all tokens in the system
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <ClearActiveButton activeCount={counts.active} />
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isLoading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>

        <TokenFilter
          value={filter}
          onChange={handleFilterChange}
          counts={counts}
        />
      </CardHeader>

      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {isLoading && !tokens.length ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        ) : filteredTokens.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Inbox className="h-12 w-12 mb-4 opacity-50" />
            <p className="text-lg font-medium">No tokens found</p>
            <p className="text-sm">
              {filter !== 'ALL'
                ? `No ${filter.toLowerCase()} tokens available`
                : 'The token list is empty'}
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {paginatedTokens.map((token) => (
                <TokenCard
                  key={token.id}
                  token={token}
                  onRefresh={handleRefresh}
                />
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Rows per page</span>
                <Select
                  value={pageSize.toString()}
                  onValueChange={(value) => setPageSize(Number(value))}
                >
                  <SelectTrigger className="h-8 w-[70px]">
                    <SelectValue placeholder={pageSize.toString()} />
                  </SelectTrigger>
                  <SelectContent>
                    {[5, 10, 20, 50].map((size) => (
                      <SelectItem key={size} value={size.toString()}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious 
                      onClick={() => handlePageChange(page - 1)}
                      className={page === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                    />
                  </PaginationItem>
                  
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(p => p === 1 || p === totalPages || (p >= page - 1 && p <= page + 1))
                    .map((p, i, arr) => {
                      // Add ellipsis logic if needed, simple logic for now: 
                      // Show 1, Last, and current +/- 1.
                      // Ideally we'd add ellipsis items, but for simplicity let's just show the filtered numbers.
                      // Better: Just show standard window or all if < 7.
                      return (
                        <PaginationItem key={p}>
                           {i > 0 && arr[i-1] !== p - 1 && <span className="px-2">...</span>}
                          <PaginationLink
                            isActive={page === p}
                            onClick={() => handlePageChange(p)}
                            className="cursor-pointer"
                          >
                            {p}
                          </PaginationLink>
                        </PaginationItem>
                      );
                    })}

                  <PaginationItem>
                    <PaginationNext 
                      onClick={() => handlePageChange(page + 1)}
                      className={page === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
