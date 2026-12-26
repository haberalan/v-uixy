export type MtTableAlign = "left" | "center" | "right";
export type MtTableDensity = "compact" | "comfortable";
export type MtTableVariant = "card" | "plain";
export type MtTableSortDirection = "asc" | "desc";
export type MtTableRowKeyValue = string | number;

export type MtTableColumnKey<TRow> =
  Extract<keyof TRow, string> | (string & {});

export interface MtTableColumn<TRow = Record<string, unknown>> {
  key: MtTableColumnKey<TRow>;
  header: string;
  accessor?: (row: TRow) => unknown;
  sortable?: boolean;
  sortFn?: (a: TRow, b: TRow) => number;
  filterFn?(row: TRow, value: unknown): boolean;
  rowHeader?: boolean;
  alwaysVisible?: boolean;
  align?: MtTableAlign;
  width?: string;
  minWidth?: string;
}

export interface MtTableSort<TRow = Record<string, unknown>> {
  key: MtTableColumnKey<TRow>;
  direction: MtTableSortDirection;
}

export type MtTableFilters = Record<string, any>;

export type MtTableColumnVisibility = Record<string, boolean>;

export type MtTableRowKey<TRow> =
  MtTableColumnKey<TRow> | ((row: TRow) => MtTableRowKeyValue);

export interface MtTableProps<TRow = Record<string, unknown>> {
  columns: MtTableColumn<TRow>[];
  rows: TRow[];
  rowKey?: MtTableRowKey<TRow>;
  rowLabel?: (row: TRow) => string;
  rowClass?: string | ((row: TRow, index: number) => string | undefined);
  manual?: boolean;
  total?: number;
  pageSizeOptions?: number[];
  selectable?: boolean;
  summary?: Partial<Record<MtTableColumnKey<TRow>, unknown>>;
  loading?: boolean;
  loadingRows?: number;
  density?: MtTableDensity;
  variant?: MtTableVariant;
  stickyHeader?: boolean;
  stickyOffset?: string;
  maxHeight?: string;
  caption?: string;
  columnToggle?: boolean;
  emptyText?: string;
}

export interface MtTableEmits<TRow = Record<string, unknown>> {
  rowClick: [row: TRow, index: number, event: MouseEvent];
}

export interface MtTableHeaderSlotProps<TRow = Record<string, unknown>> {
  column: MtTableColumn<TRow>;
  sort: MtTableSortDirection | null;
}

export interface MtTableCellSlotProps<TRow = Record<string, unknown>> {
  row: TRow;
  value: unknown;
  column: MtTableColumn<TRow>;
  index: number;
  selected: boolean;
}

export interface MtTableSummarySlotProps<TRow = Record<string, unknown>> {
  column: MtTableColumn<TRow>;
  value: unknown;
}

export interface MtTableFilterSlotProps<TRow = Record<string, unknown>> {
  column: MtTableColumn<TRow>;
  value: unknown;
  setValue: (value: unknown) => void;
  clear: () => void;
  close: () => void;
}

export interface MtTableToolbarSlotProps {
  selectedRowKeys: MtTableRowKeyValue[];
  clearSelection: () => void;
  filters: MtTableFilters;
  clearFilters: () => void;
}

export interface MtTableEmptySlotProps {
  filtered: boolean;
}

export interface MtTablePaginationSlotProps {
  page: number;
  pageCount: number;
  pageSize: number;
  total: number;
  setPage: (page: number) => void;
}

export interface MtTableSlots<TRow = Record<string, unknown>> {
  caption?: () => unknown;
  toolbar?: (props: MtTableToolbarSlotProps) => unknown;
  empty?: (props: MtTableEmptySlotProps) => unknown;
  loading?: () => unknown;
  pagination?: (props: MtTablePaginationSlotProps) => unknown;
  [key: `header-${string}`]: (props: MtTableHeaderSlotProps<TRow>) => unknown;
  [key: `cell-${string}`]: (props: MtTableCellSlotProps<TRow>) => unknown;
  [key: `summary-${string}`]: (
    props: MtTableSummarySlotProps<TRow>,
  ) => unknown;
  [key: `filter-${string}`]: (props: MtTableFilterSlotProps<TRow>) => unknown;
}
