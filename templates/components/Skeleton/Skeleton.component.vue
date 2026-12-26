<template>
  <div
    v-bind="attrs"
    aria-hidden="true"
    :class="skeletonStyles(rootClass)"
    :style="rootStyle"
  />
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { skeletonStyles } from "./Skeleton.styles";

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();
</script>
