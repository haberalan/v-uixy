<template>
  <input
    ref="inputRef"
    v-model="model"
    v-bind="controlAttrs"
    data-slot="control"
    :data-status="props.status"
    :type="props.type ?? 'text'"
    :disabled
    :required
    :placeholder="props.placeholder"
    :class="fieldInputStyles({ size }, inputGroupControlStyles(rootClass))"
    :style="rootStyle"
  />
</template>

<script setup lang="ts">
  import { useFormField, useForwardedAttrs } from "~/composables";
  import { fieldInputStyles } from "../Field/Field.styles";
  import { useInputGroupContext } from "./InputGroup.context";
  import type {
    MtInputGroupInputProps,
    MtInputGroupValue,
  } from "./InputGroup.types";
  import { inputGroupControlStyles } from "./InputGroup.styles";

  const props = defineProps<MtInputGroupInputProps>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<MtInputGroupValue>();

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const group = useInputGroupContext();

  const inputRef = ref<HTMLInputElement>();

  const {
    required,
    disabled,
    ariaAttrs,
    size: fieldSize,
  } = useFormField({
    id: () => attrs.value.id as string | undefined,
    invalid: () => props.status === "error",
    required: () => props.required,
    disabled: () => props.disabled,
    describedBy: () => attrs.value["aria-describedby"] as string | undefined,
  });

  const size = computed(
    () => props.size ?? group?.size.value ?? fieldSize.value ?? "md",
  );

  const controlAttrs = computed(() => ({ ...attrs.value, ...ariaAttrs.value }));

  const focus = () => inputRef.value?.focus({ preventScroll: true });

  onMounted(() => {
    if (props.autoFocus) nextTick(focus);
  });

  defineExpose({ focus, el: inputRef });
</script>
