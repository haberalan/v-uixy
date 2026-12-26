<template>
  <div
    v-bind="attrs"
    data-slot="empty"
    :class="emptyStyles({ variant: props.variant }, rootClass)"
    :style="rootStyle"
  >
    <div :class="emptyHeaderStyles()">
      <div
        v-if="slots.media || props.icon"
        :class="emptyMediaStyles({ icon: !slots.media })"
      >
        <slot name="media">
          <mt-icon v-if="props.icon" :name="props.icon" class="size-6" />
        </slot>
      </div>
      <p v-if="slots.title || props.title" :class="emptyTitleStyles()">
        <slot name="title">{{ props.title }}</slot>
      </p>
      <p
        v-if="slots.description || props.description"
        :class="emptyDescriptionStyles()"
      >
        <slot name="description">{{ props.description }}</slot>
      </p>
    </div>
    <slot />
    <div v-if="slots.actions" :class="emptyActionsStyles()">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { MtIcon } from "../Icon";
  import {
    emptyActionsStyles,
    emptyDescriptionStyles,
    emptyHeaderStyles,
    emptyMediaStyles,
    emptyStyles,
    emptyTitleStyles,
  } from "./Empty.styles";
  import type { MtEmptyProps, MtEmptySlots } from "./Empty.types";

  const props = withDefaults(defineProps<MtEmptyProps>(), {
    variant: "default",
  });

  const slots = defineSlots<MtEmptySlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();
</script>
