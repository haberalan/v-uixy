<template>
  <date-picker-shell
    ref="shell"
    v-model:open="open"
    :display-value="displayValue"
    :has-value="hasValue"
    :dialog-label="t.dialogLabel"
    :clear-label="t.clear"
    :clear-value-label="t.clearValue"
    :done-label="t.done"
    :label="props.label"
    :helper-text="props.helperText"
    :error-text="props.errorText"
    :status="props.status"
    :size="props.size"
    :icon="props.icon"
    :disabled="props.disabled"
    :required="props.required"
    :side="props.side"
    :align="props.align"
    :hidden-inputs="hiddenInputs"
    @clear="clear"
  >
    <template v-if="slots.trigger" #trigger="triggerSlotProps">
      <slot name="trigger" v-bind="triggerSlotProps" :value="range" />
    </template>

    <div v-if="slots.presets" :class="dateRangePickerPresetsStyles()">
      <slot name="presets" :value="range" :set-range="setRange" />
    </div>

    <mt-range-calendar
      :model-value="range"
      :locale="locale"
      :week-starts-on="props.weekStartsOn"
      :number-of-months="props.numberOfMonths"
      :min-value="props.minValue"
      :max-value="props.maxValue"
      :min-days="props.minDays"
      :max-days="props.maxDays"
      :is-date-disabled="props.isDateDisabled"
      :time-zone="props.timeZone"
      fixed-weeks
      :class="datePickerCalendarStyles()"
      @update:model-value="onRangePick"
    />

    <div v-if="props.withTime" :class="dateRangePickerTimesStyles()">
      <div
        role="group"
        :aria-labelledby="startLabelId"
        :class="dateRangePickerTimeStyles()"
      >
        <span :id="startLabelId" :class="datePickerSectionLabelStyles()">
          {{ t.start }}
        </span>
        <time-wheel
          v-model="startTime"
          :hour-cycle="hourCycle"
          :with-seconds="props.withSeconds"
          :minute-step="props.minuteStep"
          :second-step="props.secondStep"
          :locale="locale"
          :disabled="!range.start"
        />
      </div>
      <div
        role="group"
        :aria-labelledby="endLabelId"
        :class="dateRangePickerTimeStyles()"
      >
        <span :id="endLabelId" :class="datePickerSectionLabelStyles()">
          {{ t.end }}
        </span>
        <time-wheel
          v-model="endTime"
          :hour-cycle="hourCycle"
          :with-seconds="props.withSeconds"
          :minute-step="props.minuteStep"
          :second-step="props.secondStep"
          :locale="locale"
          :disabled="!range.end"
        />
      </div>
    </div>
  </date-picker-shell>
</template>

<script setup lang="ts">
  import {
    Time,
    toCalendarDate,
    type CalendarDate,
    type DateValue,
  } from "@internationalized/date";
  import { getLocaleHourCycle, useLocale, useMessages } from "~/composables";
  import { MtRangeCalendar, type MtDateRange } from "../RangeCalendar";
  import DatePickerShell from "../DatePicker/DatePickerShell.component.vue";
  import TimeWheel from "../DatePicker/TimeWheel.component.vue";
  import {
    datePickerCalendarStyles,
    datePickerSectionLabelStyles,
  } from "../DatePicker/DatePicker.styles";
  import {
    buildDateValue,
    clampDateValue,
    formatDateRange,
    formatDateValue,
    getDefaultFormatOptions,
    getTimeOf,
    toIsoString,
    toOptionTimeZone,
  } from "../DatePicker/DatePicker.utils";
  import type {
    MtDateRangePickerProps,
    MtDateRangePickerSlots,
  } from "./DateRangePicker.types";
  import { DATE_RANGE_PICKER_MESSAGES } from "./DateRangePicker.messages";
  import {
    dateRangePickerPresetsStyles,
    dateRangePickerTimeStyles,
    dateRangePickerTimesStyles,
  } from "./DateRangePicker.styles";

  const props = withDefaults(defineProps<MtDateRangePickerProps>(), {
    defaultValue: undefined,
    numberOfMonths: 2,
  });

  const slots = defineSlots<MtDateRangePickerSlots>();

  const model = defineModel<MtDateRange>();

  const open = defineModel<boolean>("open", { default: false });

  if (model.value === undefined && props.defaultValue !== undefined) {
    model.value = props.defaultValue;
  }

  const shellRef =
    useTemplateRef<InstanceType<typeof DatePickerShell>>("shell");

  const startLabelId = useId();
  const endLabelId = useId();

  const t = useMessages("dateRangePicker", DATE_RANGE_PICKER_MESSAGES, () => ({
    placeholder: props.placeholder,
    clear: props.clearLabel,
    done: props.doneLabel,
    dialogLabel: props.dialogLabel,
    start: props.startLabel,
    end: props.endLabel,
  }));

  const { locale: configLocale } = useLocale();

  const locale = computed(() => props.locale ?? configLocale.value);

  const hourCycle = computed(
    () => props.hourCycle ?? getLocaleHourCycle(locale.value),
  );

  const range = computed<MtDateRange>(
    () => model.value ?? { start: null, end: null },
  );

  const hasValue = computed(() => !!range.value.start || !!range.value.end);

  const valueOptions = computed(() => ({
    withTime: props.withTime,
    timeZone: props.timeZone,
  }));

  const getDefaultStartTime = () => props.defaultStartTime ?? new Time(0, 0);

  const getDefaultEndTime = () =>
    props.defaultEndTime ?? new Time(23, 59, props.withSeconds ? 59 : 0);

  const draftStartTime = shallowRef<Time>(
    getTimeOf(range.value.start) ?? getDefaultStartTime(),
  );

  const draftEndTime = shallowRef<Time>(
    getTimeOf(range.value.end) ?? getDefaultEndTime(),
  );

  const toDay = (value: DateValue | null) =>
    value ? toCalendarDate(value) : null;

  const buildBound = (date: CalendarDate | null, timeOfDay: Time) => {
    if (!date) return null;

    const value = buildDateValue(date, timeOfDay, valueOptions.value);

    return clampDateValue(
      value,
      props.minValue,
      props.maxValue,
      valueOptions.value,
    );
  };

  const commit = (
    startDate: CalendarDate | null,
    endDate: CalendarDate | null,
  ) => {
    const start = buildBound(startDate, draftStartTime.value);
    let end = buildBound(endDate, draftEndTime.value);

    if (start && end && end.compare(start) < 0) end = start;

    model.value = { start, end };
  };

  const syncDraftTimes = () => {
    draftStartTime.value = getTimeOf(range.value.start) ?? draftStartTime.value;
    draftEndTime.value = getTimeOf(range.value.end) ?? draftEndTime.value;
  };

  const startTime = computed<Time>({
    get: () => getTimeOf(range.value.start) ?? draftStartTime.value,
    set: (value) => {
      syncDraftTimes();
      draftStartTime.value = value;

      if (range.value.start) {
        commit(toDay(range.value.start), toDay(range.value.end));
      }
    },
  });

  const endTime = computed<Time>({
    get: () => getTimeOf(range.value.end) ?? draftEndTime.value,
    set: (value) => {
      syncDraftTimes();
      draftEndTime.value = value;

      if (range.value.end) {
        commit(toDay(range.value.start), toDay(range.value.end));
      }
    },
  });

  const formatOptions = computed(
    () =>
      props.formatOptions ??
      getDefaultFormatOptions({
        withTime: props.withTime,
        withSeconds: props.withSeconds,
        hourCycle: hourCycle.value,
      }),
  );

  const displayValue = computed(() => {
    const { start, end } = range.value;

    if (start && end) {
      return formatDateRange(start, end, locale.value, formatOptions.value);
    }

    if (start) {
      return `${formatDateValue(start, locale.value, formatOptions.value)} – …`;
    }

    return t.value.placeholder;
  });

  const hiddenInputs = computed(() => {
    if (!props.name) return [];

    const { start, end } = range.value;

    return [
      { name: `${props.name}[start]`, value: start ? toIsoString(start) : "" },
      { name: `${props.name}[end]`, value: end ? toIsoString(end) : "" },
    ];
  });

  const onRangePick = (value: MtDateRange | undefined) => {
    syncDraftTimes();

    const startDate = toDay(value?.start ?? null);
    const endDate = toDay(value?.end ?? null);

    commit(startDate, endDate);

    if (startDate && endDate && !props.withTime && props.closeOnSelect) {
      shellRef.value?.close();
    }
  };

  const toPickerZone = (value: DateValue | null) =>
    value && (toOptionTimeZone(value, valueOptions.value) ?? value);

  const setRange = (value: MtDateRange) => {
    const start = toPickerZone(value.start);
    const end = toPickerZone(value.end);

    syncDraftTimes();
    draftStartTime.value = getTimeOf(start) ?? draftStartTime.value;
    draftEndTime.value = getTimeOf(end) ?? draftEndTime.value;
    commit(toDay(start), toDay(end));
  };

  const clear = () => {
    model.value = { start: null, end: null };
    draftStartTime.value = getDefaultStartTime();
    draftEndTime.value = getDefaultEndTime();
  };

  watch(open, (isOpen) => {
    if (!isOpen) return;

    draftStartTime.value =
      getTimeOf(range.value.start) ?? getDefaultStartTime();
    draftEndTime.value = getTimeOf(range.value.end) ?? getDefaultEndTime();
  });

  const focus = () => shellRef.value?.focus();

  const el = computed(() => shellRef.value?.el);

  defineExpose({ focus, el });
</script>
