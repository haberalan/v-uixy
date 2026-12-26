<template>
  <button
    ref="buttonRef"
    v-bind="buttonAttrs"
    type="button"
    :disabled="disabled"
    :data-state="pressed ? 'on' : 'off'"
    :data-disabled="disabled || undefined"
    :class="toggleStyles({ variant, size, pressed }, rootClass)"
    :style="rootStyle"
    @click="onClick"
  >
    <slot>
      <mt-icon
        v-if="props.icon"
        :name="props.icon"
        aria-hidden="true"
        :class="toggleIconStyles({ size })"
      />
      <span v-if="props.label" :class="toggleLabelStyles()">{{ props.label }}</span>
    </slot>
  </button>
</template>

<script setup lang="ts">
  import { warn } from "vue";
  import { useForwardedAttrs } from "~/composables";
  import { MtIcon } from "../Icon";
  import { useToggleGroupItem } from "../ToggleGroup";
  import type { MtToggleProps, MtToggleSlots } from "./Toggle.types";
  import {
    toggleIconStyles,
    toggleLabelStyles,
    toggleStyles,
  } from "./Toggle.styles";

  const props = defineProps<MtToggleProps>();

  const slots = defineSlots<MtToggleSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<boolean>({ default: false });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const groupItem = useToggleGroupItem({
    value: () => props.value,
    disabled: () => props.disabled,
  });

  const buttonRef = ref<HTMLButtonElement | null>(null);

  const pressed = computed(() =>
    groupItem.inGroup.value ? groupItem.pressed.value : model.value,
  );

  const disabled = groupItem.disabled;

  const variant = computed(
    () => props.variant ?? groupItem.group?.variant.value ?? "default",
  );

  const size = computed(
    () => props.size ?? groupItem.group?.size.value ?? "md",
  );

  const buttonAttrs = computed(() => {
    const stateAttrs = groupItem.inGroup.value
      ? groupItem.itemAttrs.value
      : { "aria-pressed": model.value };

    return { ...attrs.value, ...stateAttrs };
  });

  const hasAccessibleName = Boolean(
    props.label ||
    slots.default ||
    attrs.value["aria-label"] ||
    attrs.value["aria-labelledby"],
  );

  if (!hasAccessibleName) {
    warn("MtToggle needs a label, slot content or an aria-label.");
  }

  if (groupItem.group && props.value === undefined) {
    warn("MtToggle needs a value inside MtToggleGroup.");
  }

  const onClick = () => {
    if (groupItem.inGroup.value) {
      groupItem.toggle();
      return;
    }

    model.value = !model.value;
  };

  const focus = () => buttonRef.value?.focus();

  defineExpose({ focus, el: buttonRef });
</script>
