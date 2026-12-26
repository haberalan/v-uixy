<template>
  <nav
    v-bind="attrs"
    :aria-label="t.label"
    :class="paginationStyles(rootClass)"
    :style="rootStyle"
    :data-disabled="props.disabled || undefined"
  >
    <ul :class="paginationListStyles()">
      <li v-if="props.showFirstLast">
        <button
          type="button"
          :class="paginationButtonStyles({ size: props.size, active: false })"
          :aria-label="t.first"
          :aria-disabled="isFirstPage || undefined"
          :disabled="props.disabled"
          @click="setPage(1)"
        >
          <mt-icon name="arrow-bar-left" :class="iconClass" />
        </button>
      </li>
      <li>
        <button
          type="button"
          :class="paginationButtonStyles({ size: props.size, active: false })"
          :aria-label="t.previous"
          :aria-disabled="isFirstPage || undefined"
          :disabled="props.disabled"
          @click="setPage(currentPage - 1)"
        >
          <mt-icon name="chevron-left" :class="iconClass" />
        </button>
      </li>
      <li v-for="item in items" :key="itemKey(item)">
        <span
          v-if="item.type === 'ellipsis'"
          :class="paginationEllipsisStyles({ size: props.size })"
        >
          <mt-icon name="more-horizontal" :class="iconClass" />
          <span class="sr-only">{{ t.morePages }}</span>
        </span>
        <button
          v-else
          type="button"
          :class="
            paginationButtonStyles({
              size: props.size,
              active: item.value === currentPage,
            })
          "
          :aria-label="pageLabel(item.value)"
          :aria-current="item.value === currentPage ? 'page' : undefined"
          :disabled="props.disabled"
          @click="setPage(item.value)"
        >
          {{ formatNumber(item.value) }}
        </button>
      </li>
      <li>
        <button
          type="button"
          :class="paginationButtonStyles({ size: props.size, active: false })"
          :aria-label="t.next"
          :aria-disabled="isLastPage || undefined"
          :disabled="props.disabled"
          @click="setPage(currentPage + 1)"
        >
          <mt-icon name="chevron-right" :class="iconClass" />
        </button>
      </li>
      <li v-if="props.showFirstLast">
        <button
          type="button"
          :class="paginationButtonStyles({ size: props.size, active: false })"
          :aria-label="t.last"
          :aria-disabled="isLastPage || undefined"
          :disabled="props.disabled"
          @click="setPage(pageCount)"
        >
          <mt-icon name="arrow-bar-right" :class="iconClass" />
        </button>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
  import {
    formatMessage,
    useForwardedAttrs,
    useLocale,
    useMessages,
  } from "~/composables";
  import { MtIcon } from "../Icon";
  import { PAGINATION_MESSAGES } from "./Pagination.messages";
  import type {
    MtPaginationItem,
    MtPaginationProps,
  } from "./Pagination.types";
  import {
    paginationButtonStyles,
    paginationEllipsisStyles,
    paginationIconStyles,
    paginationListStyles,
    paginationStyles,
  } from "./Pagination.styles";

  const props = withDefaults(defineProps<MtPaginationProps>(), {
    itemsPerPage: 10,
    siblingCount: 1,
    size: "md",
  });

  const page = defineModel<number>("page", { default: 1 });

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("pagination", PAGINATION_MESSAGES, () => ({
    label: props.label,
  }));

  const { locale } = useLocale();

  const numberFormat = computed(() => new Intl.NumberFormat(locale.value));

  const iconClass = computed(() =>
    paginationIconStyles({ size: props.size }, "rtl:-scale-x-100"),
  );

  const pageCount = computed(() =>
    Math.max(1, Math.ceil(props.total / Math.max(1, props.itemsPerPage))),
  );

  const clampPage = (value: number) =>
    Math.min(Math.max(Math.trunc(value) || 1, 1), pageCount.value);

  const currentPage = computed(() => clampPage(page.value));

  const isFirstPage = computed(() => currentPage.value <= 1);

  const isLastPage = computed(() => currentPage.value >= pageCount.value);

  function setPage(value: number) {
    if (props.disabled) return;

    const next = clampPage(value);

    if (next !== page.value) page.value = next;
  }

  function formatNumber(value: number) {
    return numberFormat.value.format(value);
  }

  function pageLabel(value: number) {
    return formatMessage(t.value.page, { page: formatNumber(value) });
  }

  function itemKey(item: MtPaginationItem) {
    return item.type === "page" ? `page-${item.value}` : item.position;
  }

  function pageRange(start: number, end: number): MtPaginationItem[] {
    return Array.from({ length: end - start + 1 }, (_, index) => ({
      type: "page",
      value: start + index,
    }));
  }

  const items = computed<MtPaginationItem[]>(() => {
    const count = pageCount.value;
    const current = currentPage.value;
    const siblings = Math.max(0, Math.trunc(props.siblingCount));

    if (!props.showEdges) {
      const windowSize = Math.min(siblings * 2 + 1, count);
      const start = Math.min(
        Math.max(current - siblings, 1),
        count - windowSize + 1,
      );

      return pageRange(start, start + windowSize - 1);
    }

    const slotCount = siblings * 2 + 5;

    if (count <= slotCount) return pageRange(1, count);

    const edgeRunLength = slotCount - 2;
    const first: MtPaginationItem = { type: "page", value: 1 };
    const last: MtPaginationItem = { type: "page", value: count };
    const startEllipsis: MtPaginationItem = {
      type: "ellipsis",
      position: "start",
    };
    const endEllipsis: MtPaginationItem = {
      type: "ellipsis",
      position: "end",
    };

    const windowStart = current - siblings;
    const windowEnd = current + siblings;

    if (windowStart <= 3) {
      return [...pageRange(1, edgeRunLength), endEllipsis, last];
    }

    if (windowEnd >= count - 2) {
      return [
        first,
        startEllipsis,
        ...pageRange(count - edgeRunLength + 1, count),
      ];
    }

    return [
      first,
      startEllipsis,
      ...pageRange(windowStart, windowEnd),
      endEllipsis,
      last,
    ];
  });
</script>
