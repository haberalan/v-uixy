<template>
  <div
    :class="tableRootStyles({ variant: props.variant }, rootClass)"
    :style="[rootStyle, stickyOffsetStyle]"
    :data-variant="props.variant"
    :data-density="props.density"
  >
    <div v-if="hasToolbar" :class="toolbarStyles({ variant: props.variant })">
      <div :class="toolbarContentStyles()">
        <slot name="toolbar" v-bind="toolbarSlotProps" />
      </div>
      <mt-popover
        v-if="props.columnToggle"
        :label="t.toggleColumns"
        align="end"
        class="p-3"
      >
        <template #trigger="{ props: triggerProps }">
          <mt-button
            v-bind="triggerProps"
            variant="outline"
            size="sm"
            icon="view-col"
          >
            {{ t.columns }}
          </mt-button>
        </template>
        <div :class="columnToggleListStyles()">
          <mt-checkbox
            v-for="column in hideableColumns"
            :key="column.key"
            :model-value="isColumnVisible(column)"
            :disabled="isOnlyVisibleColumn(column)"
            @update:model-value="
              (checked) => setColumnVisible(column, checked === true)
            "
          >
            {{ column.header }}
          </mt-checkbox>
        </div>
      </mt-popover>
    </div>

    <div :class="frameStyles()">
      <div
        ref="scrollArea"
        :class="
          scrollAreaStyles({
            scrollX: !isStickyToPage,
            scrollY: !!props.maxHeight,
          })
        "
        :style="props.maxHeight ? { maxHeight: props.maxHeight } : undefined"
        :tabindex="isScrollable ? 0 : undefined"
        :role="isScrollable ? 'region' : undefined"
        :aria-labelledby="isScrollable && hasCaption ? captionId : undefined"
        :aria-label="isScrollable && !hasCaption ? regionLabel : undefined"
      >
        <table
          v-bind="attrs"
          :class="tableStyles()"
          :aria-busy="props.loading || undefined"
        >
          <caption v-if="hasCaption" :id="captionId" :class="captionStyles()">
            <slot name="caption">{{ props.caption }}</slot>
          </caption>

          <colgroup>
            <col v-if="props.selectable" style="width: 44px" />
            <col
              v-for="column in visibleColumns"
              :key="column.key"
              :style="{ width: column.width, minWidth: column.minWidth }"
            />
          </colgroup>

          <thead>
            <tr>
              <th
                v-if="props.selectable"
                scope="col"
                :class="
                  thStyles(
                    {
                      align: 'left',
                      density: props.density,
                      sticky: props.stickyHeader,
                    },
                    selectionCellStyles(),
                  )
                "
              >
                <span class="sr-only">{{ t.selectionColumn }}</span>
                <mt-checkbox
                  :model-value="selectAllState"
                  :size="selectionCheckboxSize"
                  class="flex"
                  :disabled="!pageRows.length"
                  :aria-label="activePageSize ? t.selectPage : t.selectAll"
                  @update:model-value="
                    (checked) => setPageSelected(checked === true)
                  "
                />
              </th>
              <th
                v-for="column in visibleColumns"
                :key="column.key"
                scope="col"
                :aria-sort="ariaSortOf(column)"
                :class="
                  thStyles({
                    align: column.align ?? 'left',
                    density: props.density,
                    sticky: props.stickyHeader,
                  })
                "
              >
                <span :class="thContentStyles()">
                  <span
                    :class="thLabelStyles({ align: column.align ?? 'left' })"
                  >
                    <button
                      v-if="column.sortable"
                      type="button"
                      :class="sortButtonStyles()"
                      @click="toggleSort(column)"
                    >
                      <slot
                        :name="`header-${column.key}`"
                        :column="column"
                        :sort="sortDirectionOf(column)"
                      >
                        {{ column.header }}
                      </slot>
                      <mt-icon
                        :name="sortIconName(column)"
                        :class="
                          sortIconStyles({ active: !!sortDirectionOf(column) })
                        "
                      />
                    </button>
                    <slot
                      v-else
                      :name="`header-${column.key}`"
                      :column="column"
                      :sort="null"
                    >
                      {{ column.header }}
                    </slot>
                  </span>
                  <mt-popover
                    v-if="hasFilterSlot(column)"
                    :group="filterGroupId"
                    :label="formatMessage(t.filter, { column: column.header })"
                    class="p-0"
                    @update:open="(open) => open && resetFilterDraft(column)"
                  >
                    <template #trigger="{ props: triggerProps }">
                      <button
                        v-bind="triggerProps"
                        type="button"
                        :aria-label="filterTriggerLabel(column)"
                        :data-active="isFilterActive(column) || undefined"
                        :class="
                          filterTriggerStyles({
                            active: isFilterActive(column),
                          })
                        "
                      >
                        <mt-icon name="sliders-2" class="size-3.5" />
                        <span
                          v-if="isFilterActive(column)"
                          :class="filterIndicatorStyles()"
                        />
                      </button>
                    </template>
                    <template #default="{ close }">
                      <form
                        :class="filterPanelStyles()"
                        @submit.prevent="applyFilter(column, close)"
                      >
                        <slot
                          :name="`filter-${column.key}`"
                          :column="column"
                          :value="filterDrafts[column.key]"
                          :set-value="
                            (value: unknown) => setFilterDraft(column, value)
                          "
                          :clear="() => setFilterDraft(column, undefined)"
                          :close="close"
                        />
                        <div :class="filterActionsStyles()">
                          <mt-button
                            type="button"
                            variant="outline"
                            size="sm"
                            @click="close"
                          >
                            {{ t.cancelFilter }}
                          </mt-button>
                          <mt-button type="submit" size="sm">
                            {{ t.applyFilter }}
                          </mt-button>
                        </div>
                      </form>
                    </template>
                  </mt-popover>
                </span>
              </th>
            </tr>
          </thead>

          <tbody :class="tbodyStyles({ refreshing: isRefreshing })">
            <template v-if="showsSkeleton">
              <tr v-if="slots.loading">
                <td :colspan="totalColumnCount" class="p-0">
                  <slot name="loading" />
                </td>
              </tr>
              <template v-else>
                <tr v-for="n in skeletonRowCount" :key="`skeleton-${n}`">
                  <td
                    v-if="props.selectable"
                    :class="
                      tdStyles({
                        align: 'left',
                        density: props.density,
                        last: n === skeletonRowCount,
                      })
                    "
                  >
                    <mt-skeleton class="size-4" />
                  </td>
                  <td
                    v-for="column in visibleColumns"
                    :key="column.key"
                    :class="
                      tdStyles({
                        align: column.align ?? 'left',
                        density: props.density,
                        last: n === skeletonRowCount,
                      })
                    "
                  >
                    <mt-skeleton class="inline-block h-4 w-full max-w-32" />
                  </td>
                </tr>
              </template>
            </template>

            <tr v-else-if="!pageRows.length">
              <td :colspan="totalColumnCount" class="p-0">
                <div :class="emptyStyles()">
                  <slot name="empty" :filtered="hasActiveFilters">
                    <mt-icon name="inbox" />
                    <span>{{ emptyMessage }}</span>
                  </slot>
                </div>
              </td>
            </tr>

            <template v-else>
              <tr
                v-for="(row, index) in pageRows"
                :key="keyOf(row, index)"
                :class="
                  rowStyles(
                    { selected: isSelected(row, index) },
                    rowClassOf(row, index),
                  )
                "
                :data-state="isSelected(row, index) ? 'selected' : undefined"
                @click="onRowClick(row, index, $event)"
              >
                <td
                  v-if="props.selectable"
                  :class="
                    tdStyles({
                      align: 'left',
                      density: props.density,
                      last: index === pageRows.length - 1,
                    })
                  "
                >
                  <mt-checkbox
                    :model-value="isSelected(row, index)"
                    :size="selectionCheckboxSize"
                    class="flex"
                    :aria-label="selectRowLabel(row, index)"
                    @update:model-value="
                      (checked) => setRowSelected(row, index, checked === true)
                    "
                  />
                </td>
                <component
                  :is="column.rowHeader ? 'th' : 'td'"
                  v-for="column in visibleColumns"
                  :key="column.key"
                  :scope="column.rowHeader ? 'row' : undefined"
                  :class="
                    tdStyles({
                      align: column.align ?? 'left',
                      density: props.density,
                      rowHeader: !!column.rowHeader,
                      last: index === pageRows.length - 1,
                    })
                  "
                >
                  <slot
                    :name="`cell-${column.key}`"
                    :row="row"
                    :value="cellValue(row, column)"
                    :column="column"
                    :index="index"
                    :selected="isSelected(row, index)"
                  >
                    {{ cellValue(row, column) }}
                  </slot>
                </component>
              </tr>
            </template>
          </tbody>

          <tfoot v-if="props.summary">
            <tr>
              <td
                v-if="props.selectable"
                :class="
                  footerCellStyles({ align: 'left', density: props.density })
                "
              />
              <td
                v-for="column in visibleColumns"
                :key="column.key"
                :class="
                  footerCellStyles({
                    align: column.align ?? 'left',
                    density: props.density,
                  })
                "
              >
                <slot
                  :name="`summary-${column.key}`"
                  :column="column"
                  :value="props.summary?.[column.key]"
                >
                  {{ props.summary?.[column.key] ?? "" }}
                </slot>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>

    <div
      v-if="activePageSize"
      :class="footerStyles({ variant: props.variant })"
    >
      <slot name="pagination" v-bind="paginationSlotProps">
        <div :class="footerInfoStyles()">
          <span>{{ rangeText }}</span>
          <span v-if="props.selectable && selectedRowKeys.length">
            {{ selectedText }}
          </span>
        </div>
        <div :class="footerControlsStyles()">
          <div v-if="props.pageSizeOptions?.length" :class="pageSizeStyles()">
            <label :for="pageSizeSelectId">{{ t.rowsPerPage }}</label>
            <mt-select
              :id="pageSizeSelectId"
              :model-value="String(activePageSize)"
              :options="pageSizeSelectOptions"
              :placeholder="numberFormat.format(activePageSize)"
              :deselectable="false"
              size="sm"
              class="min-w-16"
              @update:model-value="(value) => setPageSize(Number(value))"
            />
          </div>
          <mt-pagination
            :page="currentPage"
            :total="totalRows"
            :items-per-page="activePageSize"
            :label="paginationLabel"
            show-edges
            size="sm"
            @update:page="setPage"
          />
        </div>
      </slot>
    </div>

    <span role="status" class="sr-only">
      {{ props.loading ? t.loading : "" }}
    </span>
  </div>
</template>

<script
  setup
  lang="ts"
  generic="TRow extends Record<string, any> = Record<string, any>"
>
  import {
    formatMessage,
    useForwardedAttrs,
    useLocale,
    useMessages,
  } from "~/composables";
  import { MtButton } from "../Button";
  import { MtCheckbox, type MtCheckboxValue } from "../Checkbox";
  import { MtIcon } from "../Icon";
  import { MtPagination } from "../Pagination";
  import { MtPopover } from "../Popover";
  import { MtSelect } from "../Select";
  import { MtSkeleton } from "../Skeleton";
  import { TABLE_MESSAGES } from "./Table.messages";
  import type {
    MtTableColumn,
    MtTableColumnVisibility,
    MtTableEmits,
    MtTableFilters,
    MtTablePaginationSlotProps,
    MtTableProps,
    MtTableRowKeyValue,
    MtTableSlots,
    MtTableSort,
    MtTableSortDirection,
    MtTableToolbarSlotProps,
  } from "./Table.types";
  import {
    captionStyles,
    columnToggleListStyles,
    emptyStyles,
    filterActionsStyles,
    filterIndicatorStyles,
    filterPanelStyles,
    filterTriggerStyles,
    footerCellStyles,
    footerControlsStyles,
    footerInfoStyles,
    footerStyles,
    frameStyles,
    pageSizeStyles,
    rowStyles,
    scrollAreaStyles,
    selectionCellStyles,
    sortButtonStyles,
    sortIconStyles,
    tableRootStyles,
    tableStyles,
    tbodyStyles,
    tdStyles,
    thContentStyles,
    thLabelStyles,
    thStyles,
    toolbarContentStyles,
    toolbarStyles,
  } from "./Table.styles";

  const INTERACTIVE_SELECTOR =
    "a, button, input, label, select, textarea, [role='button'], [contenteditable='true']";

  const props = withDefaults(defineProps<MtTableProps<TRow>>(), {
    rowKey: "id",
    density: "comfortable",
    variant: "card",
  });

  const emit = defineEmits<MtTableEmits<TRow>>();

  const slots = defineSlots<MtTableSlots<TRow>>();

  defineOptions({
    inheritAttrs: false,
  });

  const sort = defineModel<MtTableSort<TRow> | null>("sort", {
    default: null,
  });

  const filters = defineModel<MtTableFilters>("filters", {
    default: () => ({}),
  });

  const selectedRowKeys = defineModel<MtTableRowKeyValue[]>(
    "selectedRowKeys",
    { default: () => [] },
  );

  const page = defineModel<number>("page", { default: 1 });

  const pageSize = defineModel<number | undefined>("pageSize");

  const columnVisibility = defineModel<MtTableColumnVisibility>(
    "columnVisibility",
    { default: () => ({}) },
  );

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("table", TABLE_MESSAGES, () => ({
    empty: props.emptyText,
  }));

  const { locale } = useLocale();

  const filterGroupId = useId();
  const captionId = useId();
  const pageSizeSelectId = useId();

  const collator = computed(
    () => new Intl.Collator(locale.value, { numeric: true }),
  );

  const numberFormat = computed(() => new Intl.NumberFormat(locale.value));

  const hasCaption = computed(() => Boolean(props.caption || slots.caption));

  const hasToolbar = computed(() =>
    Boolean(slots.toolbar || props.columnToggle),
  );

  const tableName = computed(
    () => props.caption ?? (attrs.value["aria-label"] as string | undefined),
  );

  const regionLabel = computed(
    () =>
      (attrs.value["aria-label"] as string | undefined) ?? t.value.scrollRegion,
  );

  const paginationLabel = computed(() =>
    tableName.value
      ? formatMessage(t.value.pagination, { table: tableName.value })
      : undefined,
  );

  const isStickyToPage = computed(() => props.stickyHeader && !props.maxHeight);

  const selectionCheckboxSize = computed(() =>
    props.density === "compact" ? "sm" : "md",
  );

  const stickyOffsetStyle = computed(() =>
    isStickyToPage.value && props.stickyOffset
      ? { "--matcha-table-sticky-top": props.stickyOffset }
      : undefined,
  );

  function isColumnVisible(column: MtTableColumn<TRow>) {
    return (
      Boolean(column.alwaysVisible) ||
      columnVisibility.value[column.key] !== false
    );
  }

  const visibleColumns = computed(() => props.columns.filter(isColumnVisible));

  const hideableColumns = computed(() =>
    props.columns.filter((column) => !column.alwaysVisible),
  );

  const totalColumnCount = computed(
    () => visibleColumns.value.length + (props.selectable ? 1 : 0),
  );

  function isOnlyVisibleColumn(column: MtTableColumn<TRow>) {
    return visibleColumns.value.length === 1 && isColumnVisible(column);
  }

  function setColumnVisible(column: MtTableColumn<TRow>, visible: boolean) {
    columnVisibility.value = {
      ...columnVisibility.value,
      [column.key]: visible,
    };
  }

  function cellValue(row: TRow, column: MtTableColumn<TRow>): unknown {
    if (column.accessor) return column.accessor(row);

    return row[column.key];
  }

  let hasWarnedMissingKey = false;

  function keyOf(row: TRow, index: number): MtTableRowKeyValue {
    const rowKey = props.rowKey;
    const value: unknown =
      typeof rowKey === "function" ? rowKey(row) : row[rowKey];

    if (value === undefined || value === null) {
      if (import.meta.dev && !hasWarnedMissingKey) {
        hasWarnedMissingKey = true;
        console.warn(
          `[MtTable] a row has no "${String(rowKey)}" key; falling back to its index. Set rowKey so selection and rendering follow the row.`,
        );
      }

      return index;
    }

    return value as MtTableRowKeyValue;
  }

  function rowClassOf(row: TRow, index: number) {
    if (typeof props.rowClass === "function") {
      return props.rowClass(row, index);
    }

    return props.rowClass;
  }

  function onRowClick(row: TRow, index: number, event: MouseEvent) {
    const rowElement = event.currentTarget as HTMLElement;
    const interactive = (event.target as HTMLElement).closest(
      INTERACTIVE_SELECTOR,
    );

    if (interactive && rowElement.contains(interactive)) return;

    emit("rowClick", row, index, event);
  }

  function hasFilterValue(value: unknown) {
    if (value === undefined || value === null || value === "") return false;

    return !(Array.isArray(value) && value.length === 0);
  }

  function isFilterActive(column: MtTableColumn<TRow>) {
    return hasFilterValue(filters.value[column.key]);
  }

  const hasActiveFilters = computed(() =>
    Object.values(filters.value).some(hasFilterValue),
  );

  function hasFilterSlot(column: MtTableColumn<TRow>) {
    return Boolean(slots[`filter-${column.key}`]);
  }

  function filterTriggerLabel(column: MtTableColumn<TRow>) {
    const template = isFilterActive(column)
      ? t.value.filterActive
      : t.value.filter;

    return formatMessage(template, { column: column.header });
  }

  const filterDrafts = ref<MtTableFilters>({});

  function setFilterDraft(column: MtTableColumn<TRow>, value: unknown) {
    filterDrafts.value = { ...filterDrafts.value, [column.key]: value };
  }

  function resetFilterDraft(column: MtTableColumn<TRow>) {
    const value = filters.value[column.key];

    setFilterDraft(column, Array.isArray(value) ? [...value] : value);
  }

  function applyFilter(column: MtTableColumn<TRow>, close: () => void) {
    const value = filterDrafts.value[column.key];
    const next = { ...filters.value };

    if (hasFilterValue(value)) next[column.key] = value;
    else delete next[column.key];

    filters.value = next;
    page.value = 1;
    close();
  }

  function clearFilters() {
    filters.value = {};
    page.value = 1;
  }

  const filteredRows = computed(() => {
    if (props.manual) return props.rows;

    const activeColumns = props.columns.filter(
      (column) => column.filterFn && isFilterActive(column),
    );

    if (!activeColumns.length) return props.rows;

    return props.rows.filter((row) =>
      activeColumns.every((column) =>
        column.filterFn?.(row, filters.value[column.key]),
      ),
    );
  });

  function sortDirectionOf(
    column: MtTableColumn<TRow>,
  ): MtTableSortDirection | null {
    return sort.value?.key === column.key ? sort.value.direction : null;
  }

  function ariaSortOf(column: MtTableColumn<TRow>) {
    const direction = sortDirectionOf(column);

    if (!direction) return undefined;

    return direction === "asc" ? "ascending" : "descending";
  }

  function sortIconName(column: MtTableColumn<TRow>) {
    const direction = sortDirectionOf(column);

    if (direction === "asc") return "chevron-up";
    if (direction === "desc") return "chevron-down";

    return "chevrons-vertical";
  }

  function toggleSort(column: MtTableColumn<TRow>) {
    const direction = sortDirectionOf(column);

    if (!direction) sort.value = { key: column.key, direction: "asc" };
    else if (direction === "asc") {
      sort.value = { key: column.key, direction: "desc" };
    } else sort.value = null;

    page.value = 1;
  }

  function isEmptyValue(value: unknown) {
    if (value instanceof Date) return Number.isNaN(value.getTime());

    return (
      value === undefined ||
      value === null ||
      value === "" ||
      Number.isNaN(value)
    );
  }

  function compareValues(a: unknown, b: unknown) {
    if (a === b) return 0;
    if (typeof a === "number" && typeof b === "number") return a - b;
    if (a instanceof Date && b instanceof Date) {
      return a.getTime() - b.getTime();
    }

    return collator.value.compare(String(a), String(b));
  }

  const sortedRows = computed(() => {
    const currentSort = sort.value;
    const column = props.columns.find((item) => item.key === currentSort?.key);

    if (props.manual || !currentSort || !column) return filteredRows.value;

    const direction = currentSort.direction === "asc" ? 1 : -1;

    return [...filteredRows.value].sort((a, b) => {
      if (column.sortFn) return column.sortFn(a, b) * direction;

      const valueA = cellValue(a, column);
      const valueB = cellValue(b, column);
      const emptyOrder =
        Number(isEmptyValue(valueA)) - Number(isEmptyValue(valueB));

      return emptyOrder || compareValues(valueA, valueB) * direction;
    });
  });

  const totalRows = computed(() =>
    props.manual ? (props.total ?? props.rows.length) : sortedRows.value.length,
  );

  const activePageSize = computed(() =>
    pageSize.value && pageSize.value > 0 ? pageSize.value : null,
  );

  const pageCount = computed(() => {
    if (!activePageSize.value) return 1;

    return Math.max(1, Math.ceil(totalRows.value / activePageSize.value));
  });

  const currentPage = computed(() =>
    Math.min(Math.max(page.value || 1, 1), pageCount.value),
  );

  const pageRows = computed(() => {
    if (props.manual || !activePageSize.value) return sortedRows.value;

    const start = (currentPage.value - 1) * activePageSize.value;

    return sortedRows.value.slice(start, start + activePageSize.value);
  });

  function setPage(next: number) {
    page.value = Math.min(Math.max(next, 1), pageCount.value);
  }

  function setPageSize(size: number) {
    pageSize.value = size;
    page.value = 1;
  }

  const pageSizeSelectOptions = computed(() =>
    (props.pageSizeOptions ?? []).map((size) => ({
      label: numberFormat.value.format(size),
      value: String(size),
    })),
  );

  const rangeText = computed(() => {
    const total = totalRows.value;

    if (!total || !activePageSize.value) return t.value.rangeEmpty;

    const from = (currentPage.value - 1) * activePageSize.value + 1;
    const to = Math.min(currentPage.value * activePageSize.value, total);

    return formatMessage(t.value.range, {
      from: numberFormat.value.format(from),
      to: numberFormat.value.format(to),
      total: numberFormat.value.format(total),
    });
  });

  const paginationSlotProps = computed<MtTablePaginationSlotProps>(() => ({
    page: currentPage.value,
    pageCount: pageCount.value,
    pageSize: activePageSize.value ?? 0,
    total: totalRows.value,
    setPage,
  }));

  watch(
    [sort, filters],
    () => {
      if (!props.manual) page.value = 1;
    },
    { deep: true },
  );

  watch(pageCount, (count) => {
    if (!props.manual && page.value > count) page.value = count;
  });

  const selectedKeySet = computed(() => new Set(selectedRowKeys.value));

  function isSelected(row: TRow, index: number) {
    return selectedKeySet.value.has(keyOf(row, index));
  }

  const selectAllState = computed<MtCheckboxValue>(() => {
    const keys = pageRows.value.map((row, index) => keyOf(row, index));
    const selectedCount = keys.filter((key) =>
      selectedKeySet.value.has(key),
    ).length;

    if (keys.length > 0 && selectedCount === keys.length) return true;

    return selectedCount > 0 ? "indeterminate" : false;
  });

  function setRowSelected(row: TRow, index: number, selected: boolean) {
    const key = keyOf(row, index);
    const next = new Set(selectedKeySet.value);

    if (selected) next.add(key);
    else next.delete(key);

    selectedRowKeys.value = Array.from(next);
  }

  function setPageSelected(selected: boolean) {
    const next = new Set(selectedKeySet.value);

    pageRows.value.forEach((row, index) => {
      const key = keyOf(row, index);

      if (selected) next.add(key);
      else next.delete(key);
    });

    selectedRowKeys.value = Array.from(next);
  }

  function clearSelection() {
    selectedRowKeys.value = [];
  }

  function selectRowLabel(row: TRow, index: number) {
    const labelColumn =
      visibleColumns.value.find((column) => column.rowHeader) ??
      visibleColumns.value[0];
    const label =
      props.rowLabel?.(row) ??
      String(
        (labelColumn ? cellValue(row, labelColumn) : undefined) ??
          keyOf(row, index),
      );

    return formatMessage(t.value.selectRow, { row: label });
  }

  const selectedText = computed(() =>
    formatMessage(t.value.selected, {
      count: numberFormat.value.format(selectedKeySet.value.size),
      total: numberFormat.value.format(
        props.manual ? totalRows.value : props.rows.length,
      ),
    }),
  );

  const toolbarSlotProps = computed<MtTableToolbarSlotProps>(() => ({
    selectedRowKeys: selectedRowKeys.value,
    clearSelection,
    filters: filters.value,
    clearFilters,
  }));

  const showsSkeleton = computed(
    () => props.loading && pageRows.value.length === 0,
  );

  const isRefreshing = computed(
    () => props.loading && pageRows.value.length > 0,
  );

  const skeletonRowCount = computed(
    () => props.loadingRows ?? Math.min(activePageSize.value ?? 5, 10),
  );

  const emptyMessage = computed(() =>
    hasActiveFilters.value && props.rows.length > 0
      ? t.value.noResults
      : t.value.empty,
  );

  const scrollAreaRef = useTemplateRef<HTMLElement>("scrollArea");
  const isScrollable = ref(false);

  let resizeObserver: ResizeObserver | undefined;

  function measureScrollable() {
    const element = scrollAreaRef.value;

    if (!element) return;

    const overflowsX =
      !isStickyToPage.value && element.scrollWidth > element.clientWidth + 1;
    const overflowsY =
      Boolean(props.maxHeight) &&
      element.scrollHeight > element.clientHeight + 1;

    isScrollable.value = overflowsX || overflowsY;
  }

  onMounted(() => {
    const element = scrollAreaRef.value;

    if (!element) return;

    resizeObserver = new ResizeObserver(measureScrollable);
    resizeObserver.observe(element);

    if (element.firstElementChild) {
      resizeObserver.observe(element.firstElementChild);
    }

    measureScrollable();
  });

  watch(() => [props.maxHeight, props.stickyHeader], measureScrollable, {
    flush: "post",
  });

  onBeforeUnmount(() => resizeObserver?.disconnect());
</script>
