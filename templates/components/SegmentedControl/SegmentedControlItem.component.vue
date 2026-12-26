<template>
  <button
    v-bind="itemAttrs"
    type="button"
    :aria-label="props.option.ariaLabel"
    :disabled="disabled"
    :data-state="pressed ? 'on' : 'off'"
    :class="
      segmentStyles({
        size: props.size,
        selected: pressed,
        fullWidth: props.fullWidth,
      })
    "
    @click="toggle"
  >
    <animate-presence mode="wait" :initial="false">
      <motion.span
        v-if="pressed"
        :layout-id="props.pillLayoutId"
        :initial="{ opacity: 0 }"
        :animate="{ opacity: 1 }"
        :exit="{ opacity: 0 }"
        :transition="{ duration: 0.2, ease: 'easeInOut' }"
        :class="segmentPillStyles()"
      />
    </animate-presence>

    <span :class="segmentContentStyles()">
      <mt-icon
        v-if="props.option.icon"
        :name="props.option.icon"
        aria-hidden="true"
        :class="segmentIconStyles({ size: props.size })"
      />
      <span v-if="props.option.label">{{ props.option.label }}</span>
    </span>
  </button>
</template>

<script setup lang="ts">
  import { motion, AnimatePresence } from "motion-v";
  import { MtIcon } from "../Icon";
  import { useToggleGroupItem } from "../ToggleGroup";
  import type { MtSegmentedControlItemProps } from "./SegmentedControl.types";
  import {
    segmentContentStyles,
    segmentIconStyles,
    segmentPillStyles,
    segmentStyles,
  } from "./SegmentedControl.styles";

  const props = defineProps<MtSegmentedControlItemProps>();

  const { pressed, disabled, itemAttrs, toggle } = useToggleGroupItem({
    value: () => props.option.value,
    disabled: () => props.option.disabled,
  });
</script>
