<template>
  <textarea
    ref="textareaRef"
    v-model="model"
    v-bind="controlAttrs"
    data-slot="control"
    :data-status="props.status"
    :rows="props.rows ?? 3"
    :maxlength="props.maxLength"
    :disabled
    :required
    :placeholder="props.placeholder"
    :class="
      fieldInputStyles(
        { size },
        inputGroupControlStyles(inputGroupTextareaStyles(rootClass)),
      )
    "
    :style="rootStyle"
  />
</template>

<script setup lang="ts">
  import { useFormField, useForwardedAttrs } from "~/composables";
  import { fieldInputStyles } from "../Field/Field.styles";
  import { useInputGroupContext } from "./InputGroup.context";
  import type { MtInputGroupTextareaProps } from "./InputGroup.types";
  import {
    inputGroupControlStyles,
    inputGroupTextareaStyles,
  } from "./InputGroup.styles";

  const props = defineProps<MtInputGroupTextareaProps>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<string>();

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const group = useInputGroupContext();

  const textareaRef = ref<HTMLTextAreaElement>();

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

  const focus = () => textareaRef.value?.focus({ preventScroll: true });

  onMounted(() => {
    if (props.autoFocus) nextTick(focus);
  });

  defineExpose({ focus, el: textareaRef });
</script>
