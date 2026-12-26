<template>
  <component
    :is="props.link ? MtLink : props.as"
    v-bind="bindings"
    data-slot="item"
    :class="
      itemStyles(
        {
          variant: props.variant,
          size: props.size,
          interactive: isInteractive,
        },
        rootClass,
      )
    "
    :style="rootStyle"
  >
    <span
      v-if="slots.media || props.icon"
      :class="itemMediaStyles({ icon: !slots.media })"
    >
      <slot name="media">
        <mt-icon v-if="props.icon" :name="props.icon" class="size-4" />
      </slot>
    </span>
    <span :class="itemContentStyles()">
      <span v-if="slots.title || props.title" :class="itemTitleStyles()">
        <slot name="title">{{ props.title }}</slot>
      </span>
      <span
        v-if="slots.description || props.description"
        :class="itemDescriptionStyles()"
      >
        <slot name="description">{{ props.description }}</slot>
      </span>
      <slot />
    </span>
    <span v-if="slots.actions" :class="itemActionsStyles()">
      <slot name="actions" />
    </span>
  </component>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { MtIcon } from "../Icon";
  import { MtLink } from "../Link";
  import {
    itemActionsStyles,
    itemContentStyles,
    itemDescriptionStyles,
    itemMediaStyles,
    itemStyles,
    itemTitleStyles,
  } from "./Item.styles";
  import type { MtItemProps, MtItemSlots } from "./Item.types";

  const props = withDefaults(defineProps<MtItemProps>(), {
    as: "div",
    variant: "default",
    size: "md",
  });

  const slots = defineSlots<MtItemSlots>();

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
