<template>
  <p
    v-bind="attrs"
    data-slot="card-description"
    :class="cardDescriptionStyles(rootClass)"
    :style="rootStyle"
  >
    <slot />
  </p>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { cardDescriptionStyles } from "./Card.styles";
  import type { MtCardSlots } from "./Card.types";

  defineSlots<MtCardSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();
</script>
