<template>
  <kbd v-bind="attrs" :class="kbdGroupStyles(rootClass)" :style="rootStyle">
    <slot />
  </kbd>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import type { MtKbdSlots } from "./Kbd.types";
  import { kbdGroupStyles } from "./Kbd.styles";

  defineSlots<MtKbdSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();
</script>
