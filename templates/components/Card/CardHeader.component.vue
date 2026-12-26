<template>
  <div
    v-bind="attrs"
    data-slot="card-header"
    :class="cardHeaderStyles(rootClass)"
    :style="rootStyle"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { cardHeaderStyles } from "./Card.styles";
  import type { MtCardSlots } from "./Card.types";

  defineSlots<MtCardSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();
</script>
