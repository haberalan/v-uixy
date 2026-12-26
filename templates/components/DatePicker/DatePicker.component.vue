<template>
  <date-picker-shell
    ref="shell"
    v-model:open="open"
    :display-value="displayValue"
    :has-value="!!model"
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
      <slot name="trigger" v-bind="triggerSlotProps" :value="model ?? null" />
    </template>

    <mt-calendar
      :model-value="model ?? null"
      :locale="locale"
      :week-starts-on="props.weekStartsOn"
      :min-value="props.minValue"
      :max-value="props.maxValue"
      :is-date-disabled="props.isDateDisabled"
      :time-zone="props.timeZone"
      fixed-weeks
      :class="datePickerCalendarStyles()"
      @update:model-value="onDatePick"
    />

    <div
      v-if="props.withTime"
      role="group"
      :aria-labelledby="timeLabelId"
      :class="datePickerTimeStyles()"
    >
      <span :id="timeLabelId" :class="datePickerSectionLabelStyles()">
        {{ t.time }}
      </span>
      <time-wheel
        v-model="time"
        :hour-cycle="hourCycle"
        :with-seconds="props.withSeconds"
        :minute-step="props.minuteStep"
        :second-step="props.secondStep"
        :locale="locale"
      />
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
  import { MtCalendar } from "../Calendar";
  import DatePickerShell from "./DatePickerShell.component.vue";
  import TimeWheel from "./TimeWheel.component.vue";
  import type {
    MtDatePickerProps,
    MtDatePickerSlots,
  } from "./DatePicker.types";
  import { DATE_PICKER_MESSAGES } from "./DatePicker.messages";
  import {
    datePickerCalendarStyles,
    datePickerSectionLabelStyles,
    datePickerTimeStyles,
  } from "./DatePicker.styles";
  import {
    buildDateValue,
    clampDateValue,
    formatDateValue,
    getDefaultFormatOptions,
    getTimeOf,
    toIsoString,
  } from "./DatePicker.utils";

  const props = withDefaults(defineProps<MtDatePickerProps>(), {
    defaultValue: undefined,
  });

  const slots = defineSlots<MtDatePickerSlots>();

  const model = defineModel<DateValue | null>();

  const open = defineModel<boolean>("open", { default: false });

  if (model.value === undefined && props.defaultValue !== undefined) {
    model.value = props.defaultValue;
  }

  const shellRef =
    useTemplateRef<InstanceType<typeof DatePickerShell>>("shell");

  const timeLabelId = useId();

  const t = useMessages("datePicker", DATE_PICKER_MESSAGES, () => ({
    placeholder: props.placeholder,
    clear: props.clearLabel,
    done: props.doneLabel,
    dialogLabel: props.dialogLabel,
  }));

  const { locale: configLocale } = useLocale();

  const locale = computed(() => props.locale ?? configLocale.value);

  const hourCycle = computed(
    () => props.hourCycle ?? getLocaleHourCycle(locale.value),
  );

  const valueOptions = computed(() => ({
    withTime: props.withTime,
    timeZone: props.timeZone,
  }));

  const getDefaultTime = () => props.defaultTime ?? new Time(0, 0, 0);

  const draftTime = shallowRef<Time>(
    getTimeOf(model.value) ?? getDefaultTime(),
  );

  const commit = (date: CalendarDate, timeOfDay: Time) => {
    const value = buildDateValue(date, timeOfDay, valueOptions.value);

    model.value = clampDateValue(
      value,
      props.minValue,
      props.maxValue,
      valueOptions.value,
    );
  };

  const time = computed<Time>({
    get: () => getTimeOf(model.value) ?? draftTime.value,
    set: (value) => {
      draftTime.value = value;

      if (model.value) commit(toCalendarDate(model.value), value);
    },
  });

  const displayValue = computed(() => {
    const value = model.value;

    if (!value) return t.value.placeholder;

    const formatOptions =
      props.formatOptions ??
      getDefaultFormatOptions({
        withTime: props.withTime,
        withSeconds: props.withSeconds,
        hourCycle: hourCycle.value,
      });

    return formatDateValue(value, locale.value, formatOptions);
  });

  const hiddenInputs = computed(() => {
    if (!props.name) return [];

    const value = model.value ? toIsoString(model.value) : "";

    return [{ name: props.name, value }];
  });

  const onDatePick = (value: DateValue | null | undefined) => {
    if (!value) return;

    commit(toCalendarDate(value), time.value);

    if (!props.withTime && props.closeOnSelect) shellRef.value?.close();
  };

  const clear = () => {
    model.value = null;
    draftTime.value = getDefaultTime();
  };

  watch(open, (isOpen) => {
    if (isOpen) draftTime.value = getTimeOf(model.value) ?? getDefaultTime();
  });

  const focus = () => shellRef.value?.focus();

  const el = computed(() => shellRef.value?.el);

  defineExpose({ focus, el });
</script>
