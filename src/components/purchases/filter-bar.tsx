import * as React from 'react';
import { ArrowUpDown, LayoutList, Rows3, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import type { Category, Filters, Priority, SortKey, StatusFilter } from '@/types';

interface FilterBarProps {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  sort: SortKey;
  onSortChange: (sort: SortKey) => void;
  grouped: boolean;
  onGroupedChange: (grouped: boolean) => void;
  categories: Category[];
  searchRef?: React.RefObject<HTMLInputElement>;
  resultCount: number;
  totalCount: number;
}

const SORT_LABEL: Record<SortKey, string> = {
  manual: 'My order',
  'price-desc': 'Price · high to low',
  'price-asc': 'Price · low to high',
  newest: 'Newest first',
  oldest: 'Oldest first',
  alphabetical: 'Alphabetical',
  category: 'Category',
};

export function FilterBar({
  filters,
  onFiltersChange,
  sort,
  onSortChange,
  grouped,
  onGroupedChange,
  categories,
  searchRef,
  resultCount,
  totalCount,
}: FilterBarProps) {
  const update = (patch: Partial<Filters>) => onFiltersChange({ ...filters, ...patch });
  const isFiltered =
    filters.search.trim() !== '' ||
    filters.categoryId !== 'all' ||
    filters.status !== 'all' ||
    filters.priority !== 'all';

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={searchRef}
            value={filters.search}
            onChange={(event) => update({ search: event.target.value })}
            placeholder="Search purchases…"
            aria-label="Search purchases"
            className="h-10 pl-9 pr-9"
          />
          {filters.search ? (
            <button
              type="button"
              onClick={() => update({ search: '' })}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition hover:bg-accent hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>

        <Tabs value={filters.status} onValueChange={(value) => update({ status: value as StatusFilter })}>
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="all" className="flex-1">All</TabsTrigger>
            <TabsTrigger value="planned" className="flex-1">Planned</TabsTrigger>
            <TabsTrigger value="partial" className="flex-1">Part paid</TabsTrigger>
            <TabsTrigger value="purchased" className="flex-1">Purchased</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select value={filters.categoryId} onValueChange={(value) => update({ categoryId: value })}>
          <SelectTrigger className="h-9 w-auto min-w-[8.5rem] gap-1.5 text-[13px]" aria-label="Filter by category">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Category</SelectLabel>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  <span className="mr-1.5" aria-hidden>{category.emoji}</span>
                  {category.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select value={filters.priority} onValueChange={(value) => update({ priority: value as Priority | 'all' })}>
          <SelectTrigger className="h-9 w-auto min-w-[7.5rem] gap-1.5 text-[13px]" aria-label="Filter by priority">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Priority</SelectLabel>
              <SelectItem value="all">Any priority</SelectItem>
              <SelectItem value="High">High</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="Low">Low</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select value={sort} onValueChange={(value) => onSortChange(value as SortKey)}>
          <SelectTrigger className="h-9 w-auto min-w-[10rem] gap-1.5 text-[13px]" aria-label="Sort purchases">
            <ArrowUpDown className="size-3.5 shrink-0 opacity-60" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Sort by</SelectLabel>
              {(Object.keys(SORT_LABEL) as SortKey[]).map((key) => (
                <SelectItem key={key} value={key}>
                  {SORT_LABEL[key]}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          size="sm"
          className="h-9 gap-1.5"
          onClick={() => onGroupedChange(!grouped)}
          aria-pressed={grouped}
        >
          {grouped ? <Rows3 className="size-3.5" /> : <LayoutList className="size-3.5" />}
          {grouped ? 'Grouped' : 'Flat list'}
        </Button>

        {isFiltered ? (
          <Button
            variant="ghost"
            size="sm"
            className="h-9"
            onClick={() =>
              onFiltersChange({ search: '', categoryId: 'all', status: 'all', priority: 'all' })
            }
          >
            <X className="size-3.5" />
            Clear filters
          </Button>
        ) : null}

        <span className={cn('ml-auto text-[13px] text-muted-foreground', !isFiltered && 'hidden sm:inline')}>
          <span className="tabular font-semibold text-foreground">{resultCount}</span> of {totalCount} shown
        </span>
      </div>
    </div>
  );
}
