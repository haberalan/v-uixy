<template>
  <nav :aria-label="t.label">
    <ol
      ref="listRef"
      tabindex="-1"
      :class="breadcrumbListStyles({ size: props.size })"
    >
      <template v-for="(node, position) in nodes" :key="node.key">
        <li
          :class="breadcrumbItemStyles()"
          :data-breadcrumb-index="node.kind === 'item' ? node.index : undefined"
        >
          <button
            v-if="node.kind === 'ellipsis'"
            type="button"
            :class="breadcrumbEllipsisStyles()"
            :aria-label="t.showHidden"
            @click="expand"
          >
            <mt-icon
              name="more-horizontal"
              :class="breadcrumbIconStyles({ size: props.size })"
            />
          </button>

          <slot
            v-else
            name="item"
            :item="node.item"
            :index="node.index"
            :current="node.current"
          >
            <mt-link
              v-if="node.item.link && !node.current"
              v-bind="node.item.link"
              raw
              :class="breadcrumbLinkStyles()"
            >
              <mt-icon
                v-if="node.item.icon"
                :name="node.item.icon"
                :class="breadcrumbIconStyles({ size: props.size })"
              />
              {{ node.item.label }}
            </mt-link>

            <span
              v-else-if="node.current"
              :class="breadcrumbCurrentStyles()"
              aria-current="page"
            >
              <mt-icon
                v-if="node.item.icon"
                :name="node.item.icon"
                :class="breadcrumbIconStyles({ size: props.size })"
              />
              {{ node.item.label }}
            </span>

            <span v-else :class="breadcrumbTextStyles()">
              <mt-icon
                v-if="node.item.icon"
                :name="node.item.icon"
                :class="breadcrumbIconStyles({ size: props.size })"
              />
              {{ node.item.label }}
            </span>
          </slot>
        </li>

        <li
          v-if="position < nodes.length - 1"
          :class="breadcrumbSeparatorStyles()"
          role="presentation"
          aria-hidden="true"
        >
          <slot name="separator">
            <mt-icon
              :name="props.separator"
              :class="breadcrumbSeparatorIconStyles({ size: props.size })"
            />
          </slot>
        </li>
      </template>
    </ol>
  </nav>
</template>

<script setup lang="ts">
  import { useMessages } from "~/composables";
  import { MtIcon } from "../Icon";
  import { MtLink } from "../Link";
  import { BREADCRUMB_MESSAGES } from "./Breadcrumb.messages";
  import {
    breadcrumbCurrentStyles,
    breadcrumbEllipsisStyles,
    breadcrumbIconStyles,
    breadcrumbItemStyles,
    breadcrumbLinkStyles,
    breadcrumbListStyles,
    breadcrumbSeparatorIconStyles,
    breadcrumbSeparatorStyles,
    breadcrumbTextStyles,
  } from "./Breadcrumb.styles";
  import type {
    BreadcrumbItemNode,
    BreadcrumbNode,
    MtBreadcrumbItem,
    MtBreadcrumbProps,
    MtBreadcrumbSlots,
  } from "./Breadcrumb.types";

  const props = withDefaults(defineProps<MtBreadcrumbProps>(), {
    separator: "chevron-right",
    size: "md",
  });

  defineSlots<MtBreadcrumbSlots>();

  const t = useMessages("breadcrumb", BREADCRUMB_MESSAGES, () => ({
    label: props.ariaLabel,
    showHidden: props.ellipsisLabel,
  }));

  const listRef = ref<HTMLOListElement>();
  const expanded = ref(false);

  watch(
    () => props.items,
    () => {
      expanded.value = false;
    },
  );

  const hasExplicitCurrent = computed(() =>
    props.items.some((item) => item.current),
  );

  const toItemNode = (
    item: MtBreadcrumbItem,
    index: number,
  ): BreadcrumbItemNode => {
    const isLast = index === props.items.length - 1;

    return {
      kind: "item",
      key: `item:${index}`,
      index,
      item,
      current: hasExplicitCurrent.value ? Boolean(item.current) : isLast,
    };
  };

  const hiddenRange = computed(() => {
    const total = props.items.length;
    const maxItems = props.maxItems;

    if (expanded.value || !maxItems || maxItems < 1 || total <= maxItems) {
      return null;
    }

    const tailLength = Math.min(Math.max(maxItems - 1, 1), total - 1);

    return { start: 1, end: total - tailLength };
  });

  const nodes = computed<BreadcrumbNode[]>(() => {
    const itemNodes = props.items.map(toItemNode);
    const range = hiddenRange.value;

    if (!range) return itemNodes;

    return [
      ...itemNodes.slice(0, range.start),
      { kind: "ellipsis", key: "ellipsis" },
      ...itemNodes.slice(range.end),
    ];
  });

  const expand = async () => {
    const range = hiddenRange.value;

    expanded.value = true;

    await nextTick();

    const list = listRef.value;

    if (!list || !range) return;

    for (let index = range.start; index < range.end; index++) {
      const focusable = list.querySelector<HTMLElement>(
        `[data-breadcrumb-index="${index}"] a, [data-breadcrumb-index="${index}"] button`,
      );

      if (focusable) {
        focusable.focus();
        return;
      }
    }

    list.focus();
  };
</script>
