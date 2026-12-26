<template>
  <component
    :is="props.link ? MtLink : props.as"
    v-bind="bindings"
    :class="cardStyles({ interactive: isInteractive }, rootClass)"
    :style="rootStyle"
  >
    <slot />
  </component>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { MtLink } from "../Link";
  import { cardStyles } from "./Card.styles";
  import type { MtCardProps, MtCardSlots } from "./Card.types";

  const props = withDefaults(defineProps<MtCardProps>(), {
    as: "div",
  });

  defineSlots<MtCardSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const isInteractive = computed(
    () => Boolean(props.link) || props.as === "button" || props.as === "a",
  );

  const bindings = computed(() => {
    if (props.link) return { raw: true, ...props.link, ...attrs.value };
    if (props.as === "button") return { type: "button", ...attrs.value };

    return attrs.value;
  });
</script>
