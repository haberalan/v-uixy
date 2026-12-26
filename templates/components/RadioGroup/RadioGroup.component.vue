<template>
  <div
    ref="rootRef"
    v-bind="attrs"
    :id="id"
    role="radiogroup"
    :aria-labelledby="labelledBy"
    :aria-describedby="describedBy"
    :aria-invalid="invalid || undefined"
    :aria-required="required || undefined"
    :aria-disabled="disabled || undefined"
    :data-orientation="props.orientation"
    :data-disabled="disabled || undefined"
    :class="radioGroupStyles({ orientation: props.orientation }, rootClass)"
    :style="rootStyle"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { useFormField, useForwardedAttrs } from "~/composables";
  import { MATCHA_RADIO_GROUP_KEY, type MtRadioValue } from "../Radio";
  import type {
    MtRadioGroupProps,
    MtRadioGroupSlots,
  } from "./RadioGroup.types";
  import { radioGroupStyles } from "./RadioGroup.styles";

  const props = withDefaults(defineProps<MtRadioGroupProps>(), {
    defaultValue: undefined,
    orientation: "vertical",
  });

  defineSlots<MtRadioGroupSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<MtRadioValue | undefined>({ default: undefined });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const { id, labelId, describedBy, invalid, required, disabled } =
    useFormField({
      id: () => props.id,
      invalid: () => props.invalid,
      required: () => props.required,
      disabled: () => props.disabled,
      describedBy: () => attrs.value["aria-describedby"] as string | undefined,
      labelledBy: true,
    });

  const labelledBy = computed(
    () =>
      (attrs.value["aria-labelledby"] as string | undefined) ?? labelId.value,
  );

  const rootRef = ref<HTMLElement | null>(null);

  const generatedName = useId();

  const current = computed(() => model.value ?? props.defaultValue);

  const syncInputs = () => {
    const inputs = rootRef.value?.querySelectorAll<HTMLInputElement>(
      "input[type='radio']",
    );

    inputs?.forEach((input) => {
      input.checked = input.dataset.state === "checked";
    });
  };

  const select = (value: MtRadioValue) => {
    model.value = value;

    nextTick(syncInputs);
  };

  provide(MATCHA_RADIO_GROUP_KEY, {
    name: computed(() => props.name ?? generatedName),
    required,
    disabled,
    invalid,
    isChecked: (value) => current.value === value,
    select,
  });
</script>
