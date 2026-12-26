<template>
  <div
    v-bind="attrs"
    :class="aspectRatioStyles(rootClass)"
    :style="[rootStyle, { aspectRatio: props.ratio }]"
    data-slot="aspect-ratio"
  >
    <div :class="aspectRatioContentStyles()">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import {
    aspectRatioContentStyles,
    aspectRatioStyles,
  } from "./AspectRatio.styles";
  import type {
    MtAspectRatioProps,
    MtAspectRatioSlots,
  } from "./AspectRatio.types";

  const props = withDefaults(defineProps<MtAspectRatioProps>(), {
    ratio: 1,
  });

  defineSlots<MtAspectRatioSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();
</script>
