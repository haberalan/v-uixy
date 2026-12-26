export const TABLE_MESSAGES = {
  empty: "No data available.",
  noResults: "No results match the current filters.",
  loading: "Loading",
  selectionColumn: "Selection",
  selectAll: "Select all rows",
  selectPage: "Select all rows on this page",
  selectRow: "Select row {row}",
  filter: "Filter {column}",
  filterActive: "Filter {column} (active)",
  applyFilter: "Filter",
  cancelFilter: "Cancel",
  columns: "Columns",
  toggleColumns: "Toggle columns",
  scrollRegion: "Scrollable table",
  range: "{from}–{to} of {total}",
  rangeEmpty: "0 results",
  selected: "{count} of {total} selected",
  rowsPerPage: "Rows per page",
  pagination: "{table} pagination",
};

export type MtTableMessages = typeof TABLE_MESSAGES;
