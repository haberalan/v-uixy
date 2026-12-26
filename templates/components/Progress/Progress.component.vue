<template>
  <div
    v-bind="attrs"
    role="progressbar"
    :aria-label="t.label"
    aria-valuemin="0"
    :aria-valuemax="max"
    :aria-valuenow="isIndeterminate ? undefined : clampedValue"
    :aria-valuetext="valueText"
    :data-state="state"
    :data-value="isIndeterminate ? undefined : clampedValue"
    :data-max="max"
    :class="progressStyles({ size: props.size }, rootClass)"
    :style="rootStyle"
  >
    <template v-if="isIndeterminate">
      <div v-if="reduceMotion" :class="progressStaticIndeterminateStyles()" />
      <div v-else :class="progressIndeterminateStyles()" />
    </template>
    <div
      v-else
      :class="progressIndicatorStyles()"
      :style="{ transform: `translateX(${indicatorOffset}%)` }"
    />
  </div>
</template>

<script setup lang="ts">
  import {
    useForwardedAttrs,
    useLocale,
    useMessages,
    useShouldReduceMotion,
  } from "~/composables";
  import { PROGRESS_MESSAGES } from "./Progress.messages";
  import {
    progressIndeterminateStyles,
    progressIndicatorStyles,
    progressStaticIndeterminateStyles,
    progressStyles,
  } from "./Progress.styles";
  import type { MtProgressProps } from "./Progress.types";

  const props = withDefaults(defineProps<MtProgressProps>(), {
    value: null,
    max: 100,
    size: "md",
  });

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("progress", PROGRESS_MESSAGES, () => ({
    label: props.label,
  }));

  const { locale, dir } = useLocale();
  const reduceMotion = useShouldReduceMotion();

  const max = computed(() => (props.max > 0 ? props.max : 100));

  const isIndeterminate = computed(
    () => props.value === null || props.value === undefined,
  );

  const clampedValue = computed(() =>
    Math.min(Math.max(props.value ?? 0, 0), max.value),
  );

  const percentage = computed(() => (clampedValue.value / max.value) * 100);

  const indicatorOffset = computed(() => {
    const remaining = 100 - percentage.value;

    return dir.value === "rtl" ? remaining : -remaining;
  });

  const state = computed(() => {
    if (isIndeterminate.value) return "indeterminate";

    return clampedValue.value >= max.value ? "complete" : "loading";
  });

  const valueText = computed(() => {
    if (props.valueText) return props.valueText;
    if (isIndeterminate.value) return t.value.loading;

    const formatter = new Intl.NumberFormat(locale.value, {
      style: "percent",
      maximumFractionDigits: 0,
    });

    return formatter.format(percentage.value / 100);
  });
</script>

<style>
  @keyframes matcha-progress-indeterminate {
    from {
      transform: translateX(-100%);
    }

    to {
      transform: translateX(250%);
    }
  }
</style>
