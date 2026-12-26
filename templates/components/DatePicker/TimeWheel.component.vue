<template>
  <div
    :class="timeWheelStyles()"
    :style="{
      maskImage: WHEEL_MASK,
      WebkitMaskImage: WHEEL_MASK,
    }"
  >
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-1 bg-muted"
      :style="{ height: `${ITEM_HEIGHT}px` }"
    />
    <time-wheel-column
      v-for="segment in segments"
      :key="segment.type"
      :class="segment.type === 'dayPeriod' ? 'w-12' : 'w-11'"
      :segment
      :format="(value) => formatOption(segment.type, value)"
      :item-height="ITEM_HEIGHT"
      :visible-count="VISIBLE_COUNT"
      :disabled="props.disabled"
      @select="(value) => setSegment(segment.type, value)"
      @keydown="(event) => onKeydown(segment.type, event)"
    />
  </div>
</template>

<script setup lang="ts">
  import { Time } from "@internationalized/date";
  import {
    getDayPeriodLabels,
    padTimeValue,
    useLocale,
    useMessages,
    useTimeSegments,
    type MtTimeSegmentType,
  } from "~/composables";
  import TimeWheelColumn from "./TimeWheelColumn.component.vue";
  import type { MtTimeWheelProps } from "./DatePicker.types";
  import { DATE_PICKER_MESSAGES } from "./DatePicker.messages";
  import { timeWheelStyles } from "./DatePicker.styles";

  const props = defineProps<MtTimeWheelProps>();

  const model = defineModel<Time>({ default: () => new Time(0, 0, 0) });

  const ITEM_HEIGHT = 34;
  const VISIBLE_COUNT = 5;
  const WHEEL_MASK =
    "linear-gradient(to bottom, transparent, #000 30%, #000 70%, transparent)";

  const t = useMessages("datePicker", DATE_PICKER_MESSAGES);

  const { locale: configLocale } = useLocale();

  const locale = computed(() => props.locale ?? configLocale.value);

  const timeValue = computed<Time | null>({
    get: () => model.value,
    set: (value) => {
      if (value) model.value = value;
    },
  });

  const { segments, setSegment, onKeydown } = useTimeSegments({
    modelValue: timeValue,
    labels: () => t.value,
    locale,
    hourCycle: () => props.hourCycle,
    withSeconds: () => props.withSeconds,
    minuteStep: () => props.minuteStep,
    secondStep: () => props.secondStep,
    disabled: () => props.disabled,
    clearable: false,
  });

  const dayPeriodLabels = computed(() => getDayPeriodLabels(locale.value));

  const formatOption = (type: MtTimeSegmentType, value: number) =>
    type === "dayPeriod"
      ? (dayPeriodLabels.value[value] ?? "")
      : padTimeValue(value);
</script>
