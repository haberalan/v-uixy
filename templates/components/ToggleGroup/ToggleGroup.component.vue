<template>
  <div
    ref="rootRef"
    v-bind="attrs"
    :id="id"
    :role="isSingle ? 'radiogroup' : 'group'"
    :aria-orientation="isSingle ? props.orientation : undefined"
    :aria-labelledby="labelledBy"
    :aria-describedby="describedBy"
    :aria-disabled="disabled || undefined"
    :data-orientation="props.orientation"
    :data-disabled="disabled || undefined"
    :class="toggleGroupStyles({ orientation: props.orientation }, rootClass)"
    :style="rootStyle"
    @keydown="onKeydown"
  >
    <slot />
    <template v-if="props.name">
      <input
        v-for="value in selectedValues"
        :key="value"
        type="hidden"
        :name="props.name"
        :value="value"
        :disabled
      />
    </template>
  </div>
</template>

<script setup lang="ts">
  import {
    useFormField,
    useForwardedAttrs,
    useLocale,
    useRovingFocus,
  } from "~/composables";
  import {
    MATCHA_TOGGLE_GROUP_KEY,
    type MtToggleGroupItemValue,
    type MtToggleGroupProps,
    type MtToggleGroupSlots,
    type MtToggleGroupValue,
  } from "./ToggleGroup.types";
  import { toggleGroupStyles } from "./ToggleGroup.styles";

  const props = withDefaults(defineProps<MtToggleGroupProps>(), {
    type: "single",
    orientation: "horizontal",
  });

  defineSlots<MtToggleGroupSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<MtToggleGroupValue>();

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const {
    id,
    labelId,
    describedBy,
    disabled,
    size: fieldSize,
  } = useFormField({
    id: () => props.id,
    disabled: () => props.disabled,
    describedBy: () => attrs.value["aria-describedby"] as string | undefined,
    labelledBy: true,
  });

  const labelledBy = computed(
    () =>
      (attrs.value["aria-labelledby"] as string | undefined) ?? labelId.value,
  );

  const rootRef = ref<HTMLElement | null>(null);

  const { dir } = useLocale();

  const roving = useRovingFocus(rootRef, {
    orientation: () => props.orientation,
    dir,
  });

  const isSingle = computed(() => props.type === "single");

  const selectedValues = computed<MtToggleGroupItemValue[]>(() => {
    const value = model.value ?? props.defaultValue;

    if (value === undefined) return [];

    return Array.isArray(value) ? value : [value];
  });

  const isPressed = (value: MtToggleGroupItemValue) =>
    selectedValues.value.includes(value);

  const toggle = (value: MtToggleGroupItemValue) => {
    if (isSingle.value) {
      model.value = value;
      return;
    }

    model.value = isPressed(value)
      ? selectedValues.value.filter((selected) => selected !== value)
      : [...selectedValues.value, value];
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented) return;

    roving.onKeydown(event);

    if (isSingle.value && event.defaultPrevented) {
      roving.getItems()[roving.currentIndex.value]?.click();
    }
  };

  provide(MATCHA_TOGGLE_GROUP_KEY, {
    type: computed(() => props.type),
    size: computed(() => props.size ?? fieldSize.value),
    variant: computed(() => props.variant),
    disabled,
    isPressed,
    toggle,
  });
</script>
