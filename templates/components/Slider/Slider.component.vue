<template>
  <input
    ref="inputRef"
    v-bind="attrs"
    :id="id"
    type="range"
    :name="props.name"
    :min="props.min"
    :max="props.max"
    :step="props.step"
    :value="current"
    :disabled="disabled"
    :aria-describedby="describedBy"
    :aria-invalid="invalid || undefined"
    :data-disabled="disabled || undefined"
    :class="sliderStyles({ invalid }, rootClass)"
    :style="[rangeStyle, rootStyle]"
    @input="onInput"
  />
</template>

<script setup lang="ts">
  import { useFormField, useForwardedAttrs, useLocale } from "~/composables";
  import type { MtSliderProps } from "./Slider.types";
  import { SLIDER_THUMB_SIZE, sliderStyles } from "./Slider.styles";

  const props = withDefaults(defineProps<MtSliderProps>(), {
    min: 0,
    max: 100,
    step: 1,
  });

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<number>();

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const { id, describedBy, invalid, disabled } = useFormField({
    id: () => props.id,
    invalid: () => props.invalid,
    disabled: () => props.disabled,
    describedBy: () => attrs.value["aria-describedby"] as string | undefined,
  });

  const { dir } = useLocale();

  const inputRef = ref<HTMLInputElement | null>(null);

  const current = computed(() => model.value ?? props.min);

  const progress = computed(() => {
    const range = props.max - props.min;

    if (range <= 0) return 0;

    return Math.min(Math.max((current.value - props.min) / range, 0), 1);
  });

  const rangeStyle = computed(() => {
    const direction = dir.value === "rtl" ? "left" : "right";
    const fillEnd = `calc(${SLIDER_THUMB_SIZE / 2}px + ${progress.value} * (100% - ${SLIDER_THUMB_SIZE}px))`;

    return {
      backgroundImage: `linear-gradient(to ${direction}, var(--matcha-slider-range) ${fillEnd}, transparent ${fillEnd})`,
    };
  });

  const onInput = (event: Event) => {
    model.value = (event.target as HTMLInputElement).valueAsNumber;

    nextTick(() => {
      if (inputRef.value) inputRef.value.value = String(current.value);
    });
  };

  const focus = () => inputRef.value?.focus();

  defineExpose({ focus, el: inputRef });
</script>
