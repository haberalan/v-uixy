<template>
  <div
    ref="rootRef"
    v-bind="attrs"
    role="group"
    data-slot="input-group"
    :class="
      fieldControlStyles(
        { status: 'default', disabled: false, focus: 'within' },
        inputGroupStyles(rootClass),
      )
    "
    :style="rootStyle"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { useFieldContext, useForwardedAttrs } from "~/composables";
  import { fieldControlStyles } from "../Field/Field.styles";
  import { MATCHA_INPUT_GROUP_KEY } from "./InputGroup.context";
  import type {
    MtInputGroupProps,
    MtInputGroupSlots,
  } from "./InputGroup.types";
  import { inputGroupStyles } from "./InputGroup.styles";

  const props = defineProps<MtInputGroupProps>();

  defineSlots<MtInputGroupSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const field = useFieldContext();

  const rootRef = ref<HTMLDivElement>();

  const focusControl = () => {
    rootRef.value
      ?.querySelector<HTMLElement>("[data-slot=control]:not(:disabled)")
      ?.focus();
  };

  provide(MATCHA_INPUT_GROUP_KEY, {
    size: computed(() => props.size ?? field?.size.value ?? "md"),
    focusControl,
  });

  defineExpose({ focus: focusControl, el: rootRef });
</script>
