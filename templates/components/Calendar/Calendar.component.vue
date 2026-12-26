<template>
  <div
    ref="root"
    v-bind="attrs"
    :class="calendarStyles(rootClass)"
    :style="rootStyle"
    :data-disabled="props.disabled || undefined"
  >
    <calendar-view />
  </div>
</template>

<script setup lang="ts">
  import {
    toCalendarDate,
    type CalendarDate,
    type DateValue,
  } from "@internationalized/date";
  import { useCalendar, useForwardedAttrs, useMessages } from "~/composables";
  import CalendarView from "./CalendarView.component.vue";
  import { CALENDAR_MESSAGES } from "./Calendar.messages";
  import { calendarStyles } from "./Calendar.styles";
  import type { MtCalendarProps } from "./Calendar.types";

  const props = withDefaults(defineProps<MtCalendarProps>(), {
    defaultValue: undefined,
    numberOfMonths: 1,
  });

  const model = defineModel<DateValue | null>();

  const placeholder = defineModel<DateValue>("placeholder");

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  if (model.value === undefined && props.defaultValue !== undefined) {
    model.value = props.defaultValue;
  }

  const t = useMessages("calendar", CALENDAR_MESSAGES, () => ({
    previousMonth: props.previousMonthLabel,
    nextMonth: props.nextMonthLabel,
  }));

  const isSelected = (date: CalendarDate) => {
    const value = model.value;

    return Boolean(value) && toCalendarDate(value!).compare(date) === 0;
  };

  const select = (date: CalendarDate) => {
    const current = model.value;

    model.value = current
      ? current.set({ year: date.year, month: date.month, day: date.day })
      : date;
  };

  const { root, focus } = useCalendar({
    placeholder,
    fallbackDate: () => model.value,
    selection: { isSelected, select },
    labels: () => ({
      previous: t.value.previousMonth,
      next: t.value.nextMonth,
    }),
    locale: () => props.locale,
    weekStartsOn: () => props.weekStartsOn,
    weekdayFormat: () => props.weekdayFormat,
    numberOfMonths: () => props.numberOfMonths,
    fixedWeeks: () => props.fixedWeeks,
    minValue: () => props.minValue,
    maxValue: () => props.maxValue,
    isDateDisabled: () => props.isDateDisabled,
    disabled: () => props.disabled,
    timeZone: () => props.timeZone,
  });

  defineExpose({ focus, el: root });
</script>
