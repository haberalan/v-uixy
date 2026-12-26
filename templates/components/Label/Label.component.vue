<template>
  <label
    v-bind="attrs"
    :id
    :for="htmlFor"
    :class="labelStyles({ size, disabled }, rootClass)"
    :style="rootStyle"
    :data-disabled="disabled || undefined"
  >
    <slot />
    <span v-if="required" aria-hidden="true" :class="requiredIndicatorStyles()">
      *
    </span>
  </label>
</template>

<script setup lang="ts">
  import { useFieldContext, useForwardedAttrs } from "~/composables";
  import type { MtLabelProps, MtLabelSlots } from "./Label.types";
  import { labelStyles, requiredIndicatorStyles } from "./Label.styles";

  const props = defineProps<MtLabelProps>();

  defineSlots<MtLabelSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const field = useFieldContext();

  const id = computed(
    () => (attrs.value.id as string | undefined) ?? field?.labelId.value,
  );

  const htmlFor = computed(() => props.for ?? field?.id.value);

  const required = computed(() => props.required || !!field?.required.value);

  const disabled = computed(() => props.disabled || !!field?.disabled.value);

  const size = computed(() => props.size ?? field?.size.value ?? "md");
</script>
