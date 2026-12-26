<template>
  <div
    v-bind="attrs"
    data-slot="card-action"
    :class="cardActionStyles(rootClass)"
    :style="rootStyle"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { cardActionStyles } from "./Card.styles";
  import type { MtCardSlots } from "./Card.types";

  defineSlots<MtCardSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();
</script>
