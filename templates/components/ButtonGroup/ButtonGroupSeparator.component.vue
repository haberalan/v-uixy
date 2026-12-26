<template>
  <div
    v-bind="attrs"
    aria-hidden="true"
    :class="
      buttonGroupSeparatorStyles({ orientation: props.orientation }, rootClass)
    "
    :style="rootStyle"
    :data-orientation="props.orientation"
  />
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import type { MtButtonGroupSeparatorProps } from "./ButtonGroup.types";
  import { buttonGroupSeparatorStyles } from "./ButtonGroup.styles";

  const props = withDefaults(defineProps<MtButtonGroupSeparatorProps>(), {
    orientation: "vertical",
  });

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();
</script>
