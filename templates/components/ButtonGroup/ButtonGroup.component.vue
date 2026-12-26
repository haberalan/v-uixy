<template>
  <div
    v-bind="attrs"
    role="group"
    :class="buttonGroupStyles({ orientation: props.orientation }, rootClass)"
    :style="rootStyle"
    :data-orientation="props.orientation"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import type {
    MtButtonGroupProps,
    MtButtonGroupSlots,
  } from "./ButtonGroup.types";
  import { buttonGroupStyles } from "./ButtonGroup.styles";

  const props = withDefaults(defineProps<MtButtonGroupProps>(), {
    orientation: "horizontal",
  });

  defineSlots<MtButtonGroupSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();
</script>
