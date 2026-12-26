<template>
  <div
    :class="timePickerRootStyles(rootClass)"
    :style="rootStyle"
    :data-disabled="disabled || undefined"
    :data-invalid="invalid || undefined"
  >
    <mt-label
      v-if="props.label"
      :id="labelId"
      :required
      :disabled
      :size
      @click="focusSegment(0)"
    >
      {{ props.label }}
    </mt-label>

    <div
      v-bind="attrs"
      :id
      ref="group"
      role="group"
      :aria-labelledby="groupLabelledBy"
      :aria-describedby="describedBy"
      :class="
        fieldControlStyles(
          { status: visualStatus, disabled, focus: 'within' },
          timePickerControlStyles({ size }),
        )
      "
    >
      <mt-icon
        :name="props.icon ?? 'clock'"
        :size="iconSize"
        :class="timePickerIconStyles()"
      />
      <div :class="timePickerSegmentsStyles()">
        <template v-for="(segment, index) in segments" :key="segment.type">
          <span
            v-if="index > 0 && segment.type !== 'dayPeriod'"
            aria-hidden="true"
            :class="timePickerSeparatorStyles()"
          >
            :
          </span>
          <span
            role="spinbutton"
            data-segment
            data-slot="control"
            :data-type="segment.type"
            :data-placeholder="segment.isPlaceholder || undefined"
            :tabindex="disabled ? -1 : 0"
            :contenteditable="isEditable ? 'true' : undefined"
            :inputmode="segment.type === 'dayPeriod' ? 'text' : 'numeric'"
            spellcheck="false"
            autocapitalize="off"
            autocorrect="off"
            :aria-label="segment.label"
            :aria-valuenow="segment.value ?? undefined"
            :aria-valuemin="segment.min"
            :aria-valuemax="segment.max"
            :aria-valuetext="segment.valueText"
            :aria-invalid="invalid || undefined"
            :aria-required="required || undefined"
            :aria-disabled="disabled || undefined"
            :aria-readonly="props.readonly || undefined"
            :class="
              timePickerSegmentStyles({
                placeholder: segment.isPlaceholder,
                dayPeriod: segment.type === 'dayPeriod',
              })
            "
            @keydown="onSegmentKeydown(segment.type, index, $event)"
            @beforeinput="onBeforeInput(segment.type, $event as InputEvent)"
            @blur="resetTyping"
          >
            {{ segment.text }}
          </span>
        </template>
      </div>
    </div>

    <mt-field-message
      :id="messageId"
      :status="messageStatus"
      :size
      :text="message"
    />

    <input
      v-if="props.name"
      type="hidden"
      :name="props.name"
      :value="hiddenValue"
      :disabled
    />
  </div>
</template>

<script setup lang="ts">
  import { DateFormatter, type Time } from "@internationalized/date";
  import {
    formatMessage,
    padTimeValue,
    provideFieldContext,
    useFormField,
    useForwardedAttrs,
    useLocale,
    useMessages,
    useTimeSegments,
    type MtTimeSegmentType,
  } from "~/composables";
  import { MtIcon } from "../Icon";
  import { MtLabel } from "../Label";
  import { MtFieldMessage } from "../Field";
  import { fieldControlStyles } from "../Field/Field.styles";
  import type { MtTimePickerProps } from "./TimePicker.types";
  import { TIME_PICKER_MESSAGES } from "./TimePicker.messages";
  import {
    timePickerControlStyles,
    timePickerIconStyles,
    timePickerRootStyles,
    timePickerSegmentStyles,
    timePickerSegmentsStyles,
    timePickerSeparatorStyles,
  } from "./TimePicker.styles";

  const props = withDefaults(defineProps<MtTimePickerProps>(), {
    defaultValue: undefined,
  });

  const model = defineModel<Time | null>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  if (model.value === undefined && props.defaultValue !== undefined) {
    model.value = props.defaultValue;
  }

  const groupRef = useTemplateRef<HTMLElement>("group");

  const labelId = useId();
  const messageId = useId();

  const t = useMessages("timePicker", TIME_PICKER_MESSAGES);

  const { locale: configLocale } = useLocale();

  const locale = computed(() => props.locale ?? configLocale.value);

  const isOutOfRange = computed(() => {
    const value = model.value;

    if (!value) return false;

    const beforeMin = !!props.minValue && value.compare(props.minValue) < 0;
    const afterMax = !!props.maxValue && value.compare(props.maxValue) > 0;

    return beforeMin || afterMax;
  });

  const getSegmentElements = () =>
    Array.from(
      groupRef.value?.querySelectorAll<HTMLElement>("[data-segment]") ?? [],
    );

  const focusSegment = (index: number) => {
    getSegmentElements()[index]?.focus();
  };

  const { segments, hourCycle, onKeydown, onBeforeInput, resetTyping } =
    useTimeSegments({
      modelValue: model,
      labels: () => t.value,
      locale,
      hourCycle: () => props.hourCycle,
      withSeconds: () => props.withSeconds,
      minuteStep: () => props.minuteStep,
      secondStep: () => props.secondStep,
      disabled: () => disabled.value,
      readonly: () => props.readonly,
      onSegmentComplete: (type) => {
        const index = segments.value.findIndex(
          (segment) => segment.type === type,
        );

        focusSegment(index + 1);
      },
    });

  const formatTime = (value: Time) => {
    const formatter = new DateFormatter(locale.value, {
      hour: "2-digit",
      minute: "2-digit",
      second: props.withSeconds ? "2-digit" : undefined,
      hourCycle: hourCycle.value === 12 ? "h12" : "h23",
      timeZone: "UTC",
    });

    return formatter.format(
      new Date(Date.UTC(2000, 0, 1, value.hour, value.minute, value.second)),
    );
  };

  const showsError = computed(() => {
    if (disabled.value) return false;

    return (
      (props.status === "error" && !!props.errorText) || isOutOfRange.value
    );
  });

  const message = computed(() => {
    if (!showsError.value) return props.helperText;
    if (props.errorText) return props.errorText;

    const min = props.minValue ? formatTime(props.minValue) : "";
    const max = props.maxValue ? formatTime(props.maxValue) : "";

    if (!max) return formatMessage(t.value.beforeMin, { min });
    if (!min) return formatMessage(t.value.afterMax, { max });

    return formatMessage(t.value.outOfRange, { min, max });
  });

  const messageStatus = computed(() => {
    if (showsError.value) return "error";
    if (props.status === "valid" && !disabled.value) return "valid";

    return "default";
  });

  const ownDescribedBy = computed(() => {
    const ids = [
      attrs.value["aria-describedby"] as string | undefined,
      message.value ? messageId : undefined,
    ];

    return ids.filter(Boolean).join(" ") || undefined;
  });

  const {
    id,
    invalid,
    required,
    disabled,
    describedBy,
    labelId: fieldLabelId,
    size: fieldSize,
  } = useFormField({
    id: () => attrs.value.id as string | undefined,
    invalid: () => props.status === "error" || isOutOfRange.value,
    required: () => props.required,
    disabled: () => props.disabled,
    describedBy: ownDescribedBy,
    labelledBy: true,
  });

  provideFieldContext(null);

  const isEditable = computed(() => !disabled.value && !props.readonly);

  const size = computed(() => props.size ?? fieldSize.value ?? "md");

  const iconSize = computed(() => (size.value === "lg" ? "md" : "sm"));

  const visualStatus = computed(() => {
    if (disabled.value) return "default";
    if (invalid.value) return "error";
    if (props.status === "valid") return "valid";

    return "default";
  });

  const groupLabelledBy = computed(() =>
    props.label ? labelId : fieldLabelId.value,
  );

  const hiddenValue = computed(() => {
    const value = model.value;

    if (!value) return "";

    const parts = [value.hour, value.minute];

    if (props.withSeconds) parts.push(value.second);

    return parts.map(padTimeValue).join(":");
  });

  const onSegmentKeydown = (
    type: MtTimeSegmentType,
    index: number,
    event: KeyboardEvent,
  ) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      focusSegment(event.key === "ArrowLeft" ? index - 1 : index + 1);
      return;
    }

    onKeydown(type, event);
  };

  const focus = () => focusSegment(0);

  defineExpose({ focus, el: groupRef });
</script>
