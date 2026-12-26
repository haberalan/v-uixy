<template>
  <div
    v-bind="attrs"
    :role="props.decorative ? 'none' : 'separator'"
    :aria-orientation="ariaOrientation"
    :data-orientation="props.orientation"
    :class="separatorStyles({ orientation: props.orientation }, rootClass)"
    :style="rootStyle"
  />
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { separatorStyles } from "./Separator.styles";
  import type { MtSeparatorProps } from "./Separator.types";

  const props = withDefaults(defineProps<MtSeparatorProps>(), {
    orientation: "horizontal",
  });

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const ariaOrientation = computed(() =>
    !props.decorative && props.orientation === "vertical"
      ? "vertical"
      : undefined,
  );
</script>
