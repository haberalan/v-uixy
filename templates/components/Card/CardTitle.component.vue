<template>
  <component
    :is="props.as"
    v-bind="attrs"
    data-slot="card-title"
    :class="cardTitleStyles(rootClass)"
    :style="rootStyle"
  >
    <slot />
  </component>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { cardTitleStyles } from "./Card.styles";
  import type { MtCardSlots, MtCardTitleProps } from "./Card.types";

  const props = withDefaults(defineProps<MtCardTitleProps>(), {
    as: "h3",
  });

  defineSlots<MtCardSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();
</script>
