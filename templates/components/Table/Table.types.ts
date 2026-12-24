export type MtTableAlign = "left" | "center" | "right";
export type MtTableDensity = "compact" | "comfortable";
export type MtTableSortDirection = "asc" | "desc";

export type MtTableColumnKey<TRow> =
  | Extract<keyof TRow, string>
  | (string & {});

export interface MtTableColumn<TRow = Record<string, unknown>> {
  key: MtTableColumnKey<TRow>;
  header: string;
  accessor?: (row: TRow) => unknown;
  sortable?: boolean;
  align?: MtTableAlign;
  width?: string;
  minWidth?: string;
}

export interface MtTableSort<TRow = Record<string, unknown>> {
  key: MtTableColumnKey<TRow>;
  direction: MtTableSortDirection;
}

export interface MtTablePagination {
  page: number;
  pageSize: number;
  total: number;
}

export interface MtTableFilter {
  key: string;
  type: string;
  label?: string;
  active?: boolean;
  [key: string]: unknown;
}

export type MtTableRowKey<TRow> =
  | MtTableColumnKey<TRow>
  | ((row: TRow) => string | number);

export interface MtTableProps<TRow = Record<string, unknown>> {
  columns: MtTableColumn<TRow>[];
  rows: TRow[];
  rowKey?: MtTableRowKey<TRow>;
  sort?: MtTableSort<TRow> | null;
  pagination?: MtTablePagination;
  filters?: MtTableFilter[];
  selectable?: boolean;
  selectedRowKeys?: Array<string | number>;
  summary?: Partial<Record<MtTableColumnKey<TRow>, unknown>>;
  loading?: boolean;
  density?: MtTableDensity;
  stickyHeader?: boolean;
  maxHeight?: string;
  caption?: string;
  emptyText?: string;
}

export interface MtTableEmits<TRow = Record<string, unknown>> {
  (event: "sortChange", sort: MtTableSort<TRow> | null): void;
  (event: "pageChange", page: number): void;
  (event: "selectionChange", keys: Array<string | number>): void;
}

export interface MtTableCellSlotProps<TRow = Record<string, unknown>> {
  row: TRow;
  value: unknown;
  column: MtTableColumn<TRow>;
  index: number;
}

export interface MtTableSummarySlotProps<TRow = Record<string, unknown>> {
  column: MtTableColumn<TRow>;
  value: unknown;
}

export interface MtTableFilterSlotProps<TRow = Record<string, unknown>> {
  column: MtTableColumn<TRow>;
  filter?: MtTableFilter;
  close: () => void;
}

export interface MtTablePaginationSlotProps {
  pagination: MtTablePagination;
  pageCount: number;
  goToPage: (page: number) => void;
}

export interface MtTableSlots<TRow = Record<string, unknown>> {
  empty?: (props: Record<string, never>) => unknown;
  pagination?: (props: MtTablePaginationSlotProps) => unknown;
  [key: `cell-${string}`]: (props: MtTableCellSlotProps<TRow>) => unknown;
  [key: `summary-${string}`]: (
    props: MtTableSummarySlotProps<TRow>,
  ) => unknown;
  [key: `filter-${string}`]: (props: MtTableFilterSlotProps<TRow>) => unknown;
}
