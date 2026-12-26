<template>
  <div
    :class="numberFieldRootStyles(rootClass)"
    :style="rootStyle"
    :data-invalid="invalid || undefined"
    :data-disabled="disabled || undefined"
  >
    <mt-label v-if="props.label" :for="id" :required :disabled :size>
      {{ props.label }}
    </mt-label>
    <div
      :class="
        fieldControlStyles(
          { status: visualStatus, disabled, focus: 'within' },
          numberFieldBoxStyles(),
        )
      "
    >
      <button
        type="button"
        tabindex="-1"
        :aria-label="t.decrement"
        :aria-controls="id"
        :disabled="!canDecrement"
        :class="numberFieldButtonStyles({ size })"
        @mousedown.prevent
        @click="stepBy(-stepSize)"
      >
        <mt-icon name="minus" :size="iconSize" />
      </button>
      <input
        ref="inputRef"
        v-bind="controlAttrs"
        v-model="inputText"
        data-slot="control"
        type="text"
        role="spinbutton"
        :inputmode="inputMode"
        autocomplete="off"
        autocorrect="off"
        spellcheck="false"
        :aria-valuenow="model ?? undefined"
        :aria-valuemin="props.min"
        :aria-valuemax="props.max"
        :aria-valuetext="model === null ? undefined : format(model)"
        :disabled
        :readonly="props.readonly"
        :required
        :placeholder="props.placeholder"
        :class="fieldInputStyles({ size }, numberFieldInputStyles())"
        @keydown="onKeydown"
        @blur="commit"
      />
      <button
        type="button"
        tabindex="-1"
        :aria-label="t.increment"
        :aria-controls="id"
        :disabled="!canIncrement"
        :class="numberFieldButtonStyles({ size })"
        @mousedown.prevent
        @click="stepBy(stepSize)"
      >
        <mt-icon name="plus" :size="iconSize" />
      </button>
    </div>
    <input
      v-if="props.name"
      type="hidden"
      :name="props.name"
      :value="model ?? ''"
      :disabled
    />
    <mt-field-message
      :id="messageId"
      :status="messageStatus"
      :size
      :text="message"
    />
  </div>
</template>

<script setup lang="ts">
  import { MtIcon } from "../Icon";
  import { MtLabel } from "../Label";
  import { MtFieldMessage } from "../Field";
  import { fieldControlStyles, fieldInputStyles } from "../Field/Field.styles";
  import {
    provideFieldContext,
    useFormField,
    useForwardedAttrs,
    useLocale,
    useMessages,
    useNumberFormat,
  } from "~/composables";
  import type { MtNumberFieldProps } from "./NumberField.types";
  import { NUMBER_FIELD_MESSAGES } from "./NumberField.messages";
  import {
    numberFieldBoxStyles,
    numberFieldButtonStyles,
    numberFieldInputStyles,
    numberFieldRootStyles,
  } from "./NumberField.styles";

  const props = defineProps<MtNumberFieldProps>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<number | null>({ default: null });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("numberField", NUMBER_FIELD_MESSAGES, () => ({
    increment: props.incrementLabel,
    decrement: props.decrementLabel,
  }));

  const { locale: configLocale } = useLocale();

  const { format, parse } = useNumberFormat(
    () => props.locale ?? configLocale.value,
    () => props.formatOptions,
  );

  const inputRef = ref<HTMLInputElement>();

  const messageId = useId();

  const inputText = ref(format(model.value));

  const stepSize = computed(() => props.step ?? 1);

  const largeStepSize = computed(() => props.largeStep ?? stepSize.value * 10);

  const showsError = computed(
    () => props.status === "error" && !disabled.value && !!props.errorText,
  );

  const message = computed(() =>
    showsError.value ? props.errorText : props.helperText,
  );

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
    ariaAttrs,
    size: fieldSize,
  } = useFormField({
    id: () => attrs.value.id as string | undefined,
    invalid: () => props.status === "error",
    required: () => props.required,
    disabled: () => props.disabled,
    describedBy: ownDescribedBy,
  });

  provideFieldContext(null);

  const size = computed(() => props.size ?? fieldSize.value ?? "md");

  const iconSize = computed(() => (size.value === "lg" ? "md" : "sm"));

  const visualStatus = computed(() => {
    if (disabled.value) return "default";
    if (invalid.value) return "error";
    if (props.status === "valid") return "valid";

    return "default";
  });

  const inputMode = computed(() =>
    props.min !== undefined && props.min >= 0 ? "decimal" : "text",
  );

  const controlAttrs = computed(() => ({ ...attrs.value, ...ariaAttrs.value }));

  const editable = computed(() => !disabled.value && !props.readonly);

  const steppedValue = computed(() => currentValue());

  const canDecrement = computed(
    () =>
      editable.value &&
      (props.min === undefined ||
        steppedValue.value === null ||
        steppedValue.value > props.min),
  );

  const canIncrement = computed(
    () =>
      editable.value &&
      (props.max === undefined ||
        steppedValue.value === null ||
        steppedValue.value < props.max),
  );

  const clamp = (value: number) => {
    const lower = props.min ?? -Infinity;
    const upper = props.max ?? Infinity;

    return Math.min(Math.max(value, lower), upper);
  };

  const decimalPlaces = (value: number) => {
    const [mantissa = "", exponent = "0"] = String(value).split("e");
    const [, fraction = ""] = mantissa.split(".");

    return Math.min(Math.max(fraction.length - Number(exponent), 0), 100);
  };

  const setValue = (value: number | null) => {
    const next = value === null ? null : clamp(value);

    model.value = next;
    inputText.value = format(next);
  };

  const isEdited = () => inputText.value !== format(model.value);

  const currentValue = () => {
    if (!isEdited()) return model.value;

    const parsed = parse(inputText.value);

    if (parsed === null || Number.isNaN(parsed)) return model.value;

    return parsed;
  };

  const commit = () => {
    if (!isEdited()) return;

    const parsed = parse(inputText.value);

    if (parsed === null) {
      setValue(null);
    } else if (Number.isNaN(parsed)) {
      inputText.value = format(model.value);
    } else {
      setValue(parsed);
    }
  };

  const stepBy = (amount: number) => {
    if (!editable.value) return;

    const current = currentValue();

    if (current === null) {
      setValue(amount > 0 ? (props.min ?? 0) : (props.max ?? 0));
      return;
    }

    const precision = Math.max(decimalPlaces(current), decimalPlaces(amount));

    setValue(Number((current + amount).toFixed(precision)));
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.isComposing) return;

    switch (event.key) {
      case "ArrowUp":
        event.preventDefault();
        stepBy(stepSize.value);
        break;
      case "ArrowDown":
        event.preventDefault();
        stepBy(-stepSize.value);
        break;
      case "PageUp":
        event.preventDefault();
        stepBy(largeStepSize.value);
        break;
      case "PageDown":
        event.preventDefault();
        stepBy(-largeStepSize.value);
        break;
      case "Home":
        if (props.min === undefined || !editable.value) return;
        event.preventDefault();
        setValue(props.min);
        break;
      case "End":
        if (props.max === undefined || !editable.value) return;
        event.preventDefault();
        setValue(props.max);
        break;
      case "Enter":
        commit();
        break;
    }
  };

  watch(model, (value) => {
    inputText.value = format(value);
  });

  watch(
    [
      () => props.locale,
      configLocale,
      () => JSON.stringify(props.formatOptions),
    ],
    () => {
      inputText.value = format(model.value);
    },
  );

  const focus = () => inputRef.value?.focus({ preventScroll: true });

  onMounted(() => {
    if (props.autoFocus) nextTick(focus);
  });

  defineExpose({ focus, el: inputRef });
</script>
