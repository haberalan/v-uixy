<template>
  <span
    v-bind="attrs"
    :class="inputGroupTextStyles(rootClass)"
    :style="rootStyle"
  >
    <slot />
  </span>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import type { MtInputGroupSlots } from "./InputGroup.types";
  import { inputGroupTextStyles } from "./InputGroup.styles";

  defineSlots<MtInputGroupSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();
</script>
