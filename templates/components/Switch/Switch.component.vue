<template>
  <label
    :class="switchStyles({ disabled }, rootClass)"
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
        role="switch"
        :name="props.name"
        :value="props.value"
        :checked="model"
        :required="required"
        :disabled="disabled"
        :aria-describedby="describedBy"
        :aria-invalid="invalid || undefined"
        :data-state="state"
        :class="trackStyles({ size, invalid })"
        @change="onChange"
      />
      <motion.span
        :initial="false"
        :animate="{ x: model ? thumbTravel[size] : 0 }"
        :transition="getTransition(0.15)"
        :class="thumbStyles({ size, checked: model })"
      />
    </span>
    <span v-if="hasLabel" :class="labelStyles({ size })">
      <slot>{{ props.label }}</slot>
    </span>
  </label>
</template>

<script setup lang="ts">
  import { motion } from "motion-v";
  import {
    useFormField,
    useForwardedAttrs,
    useShouldReduceMotion,
  } from "~/composables";
  import type { MtSwitchProps, MtSwitchSlots } from "./Switch.types";
  import {
    controlStyles,
    labelStyles,
    switchStyles,
    thumbStyles,
    thumbTravel,
    trackStyles,
  } from "./Switch.styles";

  const props = defineProps<MtSwitchProps>();

  const slots = defineSlots<MtSwitchSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<boolean>({ default: false });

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

  const state = computed(() => (model.value ? "checked" : "unchecked"));

  const hasLabel = computed(() => Boolean(props.label || slots.default));

  const onChange = (event: Event) => {
    model.value = (event.target as HTMLInputElement).checked;

    nextTick(() => {
      if (inputRef.value) inputRef.value.checked = model.value;
    });
  };

  const focus = () => inputRef.value?.focus();

  defineExpose({ focus, el: inputRef });
</script>
