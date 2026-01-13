import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TokenFilter as TokenFilterType } from '@/lib/types';

interface TokenFilterProps {
  value: TokenFilterType;
  onChange: (value: TokenFilterType) => void;
  counts?: {
    all: number;
    available: number;
    active: number;
  };
}

export function TokenFilter({ value, onChange, counts }: TokenFilterProps) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as TokenFilterType)}>
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="ALL" className="text-sm">
          All
          {counts && (
            <span className="ml-1.5 text-xs opacity-70">({counts.all})</span>
          )}
        </TabsTrigger>
        <TabsTrigger value="AVAILABLE" className="text-sm">
          Available
          {counts && (
            <span className="ml-1.5 text-xs opacity-70">({counts.available})</span>
          )}
        </TabsTrigger>
        <TabsTrigger value="ACTIVE" className="text-sm">
          Active
          {counts && (
            <span className="ml-1.5 text-xs opacity-70">({counts.active})</span>
          )}
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
