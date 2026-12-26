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
  import CalendarView from "../Calendar/CalendarView.component.vue";
  import { CALENDAR_MESSAGES } from "../Calendar/Calendar.messages";
  import { calendarStyles } from "../Calendar/Calendar.styles";
  import type {
    MtDateRange,
    MtRangeCalendarProps,
  } from "./RangeCalendar.types";

  const props = withDefaults(defineProps<MtRangeCalendarProps>(), {
    defaultValue: undefined,
    numberOfMonths: 1,
  });

  const model = defineModel<MtDateRange>();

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

  const toDay = (value: DateValue | null | undefined) =>
    value ? toCalendarDate(value) : null;

  const start = computed(() => toDay(model.value?.start));

  const end = computed(() => toDay(model.value?.end));

  const isPending = computed(() => start.value !== null && end.value === null);

  const highlighted = shallowRef<CalendarDate | null>(null);

  const order = (a: CalendarDate, b: CalendarDate) =>
    a.compare(b) <= 0 ? [a, b] : [b, a];

  const selectedBounds = computed(() => {
    if (!start.value) return null;

    return order(start.value, end.value ?? start.value);
  });

  const previewBounds = computed(() => {
    if (!start.value) return null;

    const bounds = order(
      start.value,
      end.value ?? highlighted.value ?? start.value,
    ) as [CalendarDate, CalendarDate];

    if (end.value || isValidRange(...bounds)) return bounds;

    return [start.value, start.value];
  });

  const isWithin = (date: CalendarDate, bounds: CalendarDate[] | null) =>
    !!bounds && date.compare(bounds[0]!) >= 0 && date.compare(bounds[1]!) <= 0;

  const isSameDay = (date: CalendarDate, other: CalendarDate | undefined) =>
    !!other && date.compare(other) === 0;

  const isOutsidePendingLimits = (date: CalendarDate) => {
    const anchor = start.value;

    if (!isPending.value || !anchor || isSameDay(date, anchor)) return false;

    if (props.maxDays) {
      const span = props.maxDays - 1;
      const tooLate = date.compare(anchor.add({ days: span })) > 0;
      const tooEarly = date.compare(anchor.subtract({ days: span })) < 0;

      if (tooLate || tooEarly) return true;
    }

    if (props.minDays) {
      const span = props.minDays - 1;
      const beforeMinimumEnd = date.compare(anchor.add({ days: span })) < 0;
      const afterMinimumStart =
        date.compare(anchor.subtract({ days: span })) > 0;

      if (beforeMinimumEnd && afterMinimumStart) return true;
    }

    return false;
  };

  const isDateDisabled = (date: CalendarDate) =>
    Boolean(props.isDateDisabled?.(date)) || isOutsidePendingLimits(date);

  const spansDisabledDate = (first: CalendarDate, last: CalendarDate) => {
    if (!props.isDateDisabled) return false;

    for (
      let date = first;
      date.compare(last) <= 0;
      date = date.add({ days: 1 })
    ) {
      if (props.isDateDisabled(date)) return true;
    }

    return false;
  };

  const isValidRange = (first: CalendarDate, last: CalendarDate) => {
    if (props.minDays) {
      const minimumEnd = first.add({ days: props.minDays - 1 });

      if (last.compare(minimumEnd) < 0) return false;
    }

    if (props.maxDays) {
      const maximumEnd = first.add({ days: props.maxDays - 1 });

      if (last.compare(maximumEnd) > 0) return false;
    }

    return !spansDisabledDate(first, last);
  };

  const withDay = (
    value: DateValue | null | undefined,
    { year, month, day }: CalendarDate,
  ) => value?.set({ year, month, day });

  let previousEnd: DateValue | null = null;

  const select = (date: CalendarDate) => {
    const anchor = start.value;
    const currentStart = model.value?.start;

    previousEnd = model.value?.end ?? (anchor ? previousEnd : null);

    const pending = { start: withDay(currentStart, date) ?? date, end: null };

    if (!anchor || end.value) {
      model.value = pending;
      return;
    }

    const [first, last] = order(anchor, date) as [CalendarDate, CalendarDate];

    if (isValidRange(first, last)) {
      const nextStart = withDay(currentStart, first) ?? first;
      const nextEnd = withDay(previousEnd ?? currentStart, last) ?? last;

      model.value = {
        start: nextStart,
        end: nextEnd.compare(nextStart) < 0 ? nextStart : nextEnd,
      };
    } else model.value = pending;

    highlighted.value = null;
  };

  const { root, focus } = useCalendar({
    placeholder,
    fallbackDate: () => model.value?.start ?? model.value?.end,
    selection: {
      multiple: true,
      isSelected: (date) => isWithin(date, selectedBounds.value),
      isInRange: (date) => isWithin(date, previewBounds.value),
      isRangeStart: (date) => isSameDay(date, previewBounds.value?.[0]),
      isRangeEnd: (date) => isSameDay(date, previewBounds.value?.[1]),
      select,
      highlight: (date) => {
        highlighted.value = date;
      },
    },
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
    isDateDisabled: () => isDateDisabled,
    disabled: () => props.disabled,
    timeZone: () => props.timeZone,
  });

  defineExpose({ focus, el: root });
</script>
