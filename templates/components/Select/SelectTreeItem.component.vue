<template>
  <li
    role="treeitem"
    :aria-level="props.row.depth + 1"
    :aria-setsize="props.row.setSize"
    :aria-posinset="props.row.posInSet"
    :aria-expanded="props.row.hasChildren ? props.row.expanded : undefined"
    :aria-selected="showsSelected ? props.state === 'checked' : undefined"
    :aria-checked="showsChecked ? ariaChecked : undefined"
    :aria-disabled="props.disabled || undefined"
    :data-highlighted="props.active || undefined"
    :data-disabled="props.disabled || undefined"
    :data-state="props.state"
    :class="
      selectOptionStyles({
        size: props.size,
        selected: props.state === 'checked',
        muted: props.row.create || !props.selectable,
      })
    "
    :style="{ paddingInlineStart: `${indent}rem` }"
    @click="emit('select')"
  >
    <span
      v-if="props.row.hasChildren"
      aria-hidden="true"
      :class="selectTreeToggleStyles()"
      @click.stop="emit('toggle')"
    >
      <mt-icon
        name="chevron-right"
        :class="selectTreeChevronStyles({ expanded: props.row.expanded })"
      />
    </span>
    <span v-else aria-hidden="true" class="size-5 shrink-0" />
    <span :class="selectOptionLabelStyles()">
      <slot>{{ props.row.label }}</slot>
    </span>
    <span
      v-if="props.state !== 'unchecked'"
      :class="selectIndicatorStyles({ size: props.size })"
    >
      <mt-icon
        v-if="props.state === 'checked'"
        name="check"
        class="size-full"
      />
      <span v-else :class="selectMixedIndicatorStyles()" />
    </span>
  </li>
</template>

<script setup lang="ts">
  import { MtIcon } from "../Icon";
  import type { MtSize } from "~/types/field";
  import type { MtSelectRow, MtSelectRowState } from "./Select.types";
  import {
    selectIndicatorStyles,
    selectMixedIndicatorStyles,
    selectOptionLabelStyles,
    selectOptionStyles,
    selectTreeChevronStyles,
    selectTreeToggleStyles,
  } from "./Select.styles";

  const BASE_INDENT: Record<MtSize, number> = {
    sm: 0.375,
    md: 0.5,
    lg: 0.625,
  };

  const LEVEL_INDENT = 1.25;

  const props = defineProps<{
    row: MtSelectRow;
    state: MtSelectRowState;
    size: MtSize;
    active?: boolean;
    disabled?: boolean;
    selectable?: boolean;
    multiple?: boolean;
  }>();

  const emit = defineEmits<{
    select: [];
    toggle: [];
  }>();

  defineSlots<{
    default?: () => unknown;
  }>();

  const indent = computed(
    () => BASE_INDENT[props.size] + props.row.depth * LEVEL_INDENT,
  );

  const showsSelected = computed(
    () => props.selectable && !props.multiple && !props.row.create,
  );

  const showsChecked = computed(
    () => props.selectable && props.multiple && !props.row.create,
  );

  const ariaChecked = computed(() =>
    props.state === "mixed" ? "mixed" : props.state === "checked",
  );
</script>
