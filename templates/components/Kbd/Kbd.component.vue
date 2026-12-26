<template>
  <kbd
    v-bind="attrs"
    :class="kbdStyles({ size: props.size }, rootClass)"
    :style="rootStyle"
  >
    <slot />
  </kbd>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import type { MtKbdProps, MtKbdSlots } from "./Kbd.types";
  import { kbdStyles } from "./Kbd.styles";

  const props = withDefaults(defineProps<MtKbdProps>(), {
    size: "md",
  });

  defineSlots<MtKbdSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();
</script>
