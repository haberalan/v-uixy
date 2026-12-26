<template>
  <div
    v-bind="attrs"
    data-slot="input-group-addon"
    :data-align="align"
    :class="inputGroupAddonStyles({ align, size }, rootClass)"
    :style="rootStyle"
    @click="focusControl"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { useInputGroupContext } from "./InputGroup.context";
  import type {
    MtInputGroupAddonProps,
    MtInputGroupSlots,
  } from "./InputGroup.types";
  import { inputGroupAddonStyles } from "./InputGroup.styles";

  const props = defineProps<MtInputGroupAddonProps>();

  defineSlots<MtInputGroupSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const group = useInputGroupContext();

  const align = computed(() => props.align ?? "inline-start");

  const size = computed(() => group?.size.value ?? "md");

  const focusControl = (event: MouseEvent) => {
    const target = event.target as HTMLElement;

    if (target.closest("button, a, input, select, textarea")) return;

    group?.focusControl();
  };
</script>
