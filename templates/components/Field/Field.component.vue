<template>
  <div
    v-bind="attrs"
    :class="fieldStyles(rootClass)"
    :style="rootStyle"
    :data-invalid="field.invalid.value || undefined"
    :data-disabled="field.disabled.value || undefined"
  >
    <mt-label v-if="hasLabel">
      <slot name="label">{{ props.label }}</slot>
    </mt-label>
    <slot
      :id="field.id.value"
      :described-by="field.describedBy.value"
      :invalid="field.invalid.value"
      :required="field.required.value"
      :disabled="field.disabled.value"
    />
    <mt-field-message
      :id="field.descriptionId.value"
      :size="field.size.value"
      :text="props.description"
    >
      <template v-if="slots.description" #default>
        <slot name="description" />
      </template>
    </mt-field-message>
    <mt-field-message
      :id="field.errorId.value"
      status="error"
      :size="field.size.value"
      :text="props.error"
    >
      <template v-if="slots.error" #default>
        <slot name="error" />
      </template>
    </mt-field-message>
  </div>
</template>

<script setup lang="ts">
  import {
    createFieldContext,
    provideFieldContext,
    useForwardedAttrs,
  } from "~/composables";
  import { MtLabel } from "../Label";
  import MtFieldMessage from "./FieldMessage.component.vue";
  import type { MtFieldProps, MtFieldSlots } from "./Field.types";
  import { fieldStyles } from "./Field.styles";

  const props = withDefaults(defineProps<MtFieldProps>(), {
    size: "md",
  });

  const slots = defineSlots<MtFieldSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const hasLabel = computed(() => Boolean(props.label || slots.label));

  const hasDescription = computed(() =>
    Boolean(props.description || slots.description),
  );

  const hasError = computed(() => Boolean(props.error || slots.error));

  const field = createFieldContext({
    id: () => props.id,
    hasLabel,
    hasDescription,
    hasError,
    invalid: () => props.invalid || hasError.value,
    required: () => props.required,
    disabled: () => props.disabled,
    size: () => props.size,
  });

  provideFieldContext(field);
</script>
