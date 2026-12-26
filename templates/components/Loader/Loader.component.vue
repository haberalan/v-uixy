<template>
  <span
    v-bind="attrs"
    :class="loaderStyles({ size: props.size }, rootClass)"
    :style="rootStyle"
    :role="props.decorative ? undefined : 'status'"
    :aria-hidden="props.decorative ? 'true' : undefined"
  >
    <span v-if="!props.decorative" class="sr-only">{{ t.label }}</span>
  </span>
</template>

<script setup lang="ts">
  import { useForwardedAttrs, useMessages } from "~/composables";
  import type { MtLoaderProps } from "./Loader.types";
  import { LOADER_MESSAGES } from "./Loader.messages";
  import { loaderStyles } from "./Loader.styles";

  const props = withDefaults(defineProps<MtLoaderProps>(), {
    size: "md",
  });

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("loader", LOADER_MESSAGES, () => ({
    label: props.label,
  }));
</script>
