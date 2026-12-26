<template>
  <label
    :class="checkboxStyles({ disabled }, rootClass)"
    :style="rootStyle"
    :data-state="state"
    :data-disabled="disabled || undefined"
  >
    <span :class="controlStyles()">
      <input
        ref="inputRef"
        v-bind="attrs"
        :id="id"
        type="checkbox"
        :name="props.name"
        :value="props.value"
        :checked="isChecked"
        :indeterminate="isIndeterminate"
        :required="required"
        :disabled="disabled"
        :aria-describedby="describedBy"
        :aria-invalid="invalid || undefined"
        :data-state="state"
        :class="inputStyles({ size, invalid })"
        @change="onChange"
      />
      <animate-presence>
        <motion.span
          v-if="state !== 'unchecked'"
          :initial="{ opacity: 0 }"
          :animate="{ opacity: 1 }"
          :exit="{ opacity: 0 }"
          :transition="getTransition(0.08)"
          :class="indicatorStyles()"
        >
          <mt-icon
            :name="isIndeterminate ? 'minus' : 'check'"
            aria-hidden="true"
            :class="iconStyles({ size })"
          />
        </motion.span>
      </animate-presence>
    </span>
    <span v-if="hasLabel" :class="labelStyles({ size })">
      <slot>{{ props.label }}</slot>
    </span>
  </label>
</template>

<script setup lang="ts">
  import { motion, AnimatePresence } from "motion-v";
  import {
    useFormField,
    useForwardedAttrs,
    useShouldReduceMotion,
  } from "~/composables";
  import { MtIcon } from "../Icon";
  import type {
    MtCheckboxProps,
    MtCheckboxSlots,
    MtCheckboxValue,
  } from "./Checkbox.types";
  import {
    checkboxStyles,
    controlStyles,
    iconStyles,
    indicatorStyles,
    inputStyles,
    labelStyles,
  } from "./Checkbox.styles";

  const props = defineProps<MtCheckboxProps>();

  const slots = defineSlots<MtCheckboxSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<MtCheckboxValue>({ default: false });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const {
    id,
    describedBy,
    invalid,
    required,
    disabled,
    size: fieldSize,
  } = useFormField({
    id: () => props.id,
    invalid: () => props.invalid,
    required: () => props.required,
    disabled: () => props.disabled,
    describedBy: () => attrs.value["aria-describedby"] as string | undefined,
  });

  const size = computed(() => props.size ?? fieldSize.value ?? "md");

  const shouldReduceMotion = useShouldReduceMotion();

  const getTransition = (duration: number) => ({
    duration: shouldReduceMotion.value ? 0 : duration,
    ease: "easeInOut" as const,
  });

  const inputRef = ref<HTMLInputElement | null>(null);

  const isIndeterminate = computed(() => model.value === "indeterminate");

  const isChecked = computed(() => model.value === true);

  const state = computed(() => {
    if (isIndeterminate.value) return "indeterminate";

    return isChecked.value ? "checked" : "unchecked";
  });

  const hasLabel = computed(() => Boolean(props.label || slots.default));

  const syncInput = () => {
    if (!inputRef.value) return;

    inputRef.value.checked = isChecked.value;
    inputRef.value.indeterminate = isIndeterminate.value;
  };

  const onChange = (event: Event) => {
    const input = event.target as HTMLInputElement;

    model.value = isIndeterminate.value ? true : input.checked;

    nextTick(syncInput);
  };

  const focus = () => inputRef.value?.focus();

  defineExpose({ focus, el: inputRef });
</script>
