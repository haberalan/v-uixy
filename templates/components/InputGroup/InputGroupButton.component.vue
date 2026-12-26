<template>
  <button
    v-bind="attrs"
    :type="props.type ?? 'button'"
    :disabled="disabled"
    :aria-label="ariaLabel"
    :class="
      inputGroupButtonStyles(
        {
          variant: props.variant ?? 'ghost',
          size,
          iconOnly,
        },
        rootClass,
      )
    "
    :style="rootStyle"
  >
    <mt-icon v-if="props.icon" :name="props.icon" :size="iconSize" />
    <slot />
  </button>
</template>

<script setup lang="ts">
  import { useFieldContext, useForwardedAttrs } from "~/composables";
  import { MtIcon } from "../Icon";
  import { useInputGroupContext } from "./InputGroup.context";
  import type {
    MtInputGroupButtonProps,
    MtInputGroupSlots,
  } from "./InputGroup.types";
  import { inputGroupButtonStyles } from "./InputGroup.styles";

  const props = defineProps<MtInputGroupButtonProps>();

  const slots = defineSlots<MtInputGroupSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const group = useInputGroupContext();

  const field = useFieldContext();

  const disabled = computed(
    () => props.disabled || Boolean(field?.disabled.value),
  );

  const size = computed(() => group?.size.value ?? "md");

  const iconOnly = computed(() => Boolean(props.icon) && !slots.default);

  const ariaLabel = computed(
    () =>
      (iconOnly.value ? props.label : undefined) ??
      (attrs.value["aria-label"] as string | undefined),
  );

  onMounted(() => {
    const hasName = ariaLabel.value || attrs.value["aria-labelledby"];

    if (import.meta.dev && iconOnly.value && !hasName) {
      console.warn(
        "[MtInputGroupButton] an icon button needs an accessible name: pass label.",
      );
    }
  });

  const iconSize = computed(() => (size.value === "lg" ? "md" : "sm"));
</script>
