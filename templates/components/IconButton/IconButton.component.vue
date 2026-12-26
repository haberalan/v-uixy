<template>
  <mt-button
    ref="buttonRef"
    :class="iconButtonStyles({ size: props.size })"
    :aria-label="props.label"
    :variant="props.variant"
    :size="props.size"
    :type="props.type"
    :disabled="props.disabled"
    :loading="props.loading"
    :rounded="props.rounded"
    :link="props.link"
    @click="emit('click', $event)"
  >
    <slot>
      <mt-icon v-if="props.icon" :name="props.icon" :size="props.size" />
    </slot>
  </mt-button>
</template>

<script setup lang="ts">
  import { MtButton } from "../Button";
  import { MtIcon } from "../Icon";
  import type {
    MtIconButtonEmits,
    MtIconButtonProps,
    MtIconButtonSlots,
  } from "./IconButton.types";
  import { iconButtonStyles } from "./IconButton.styles";

  const props = withDefaults(defineProps<MtIconButtonProps>(), {
    variant: "default",
    size: "md",
    type: "button",
  });

  const emit = defineEmits<MtIconButtonEmits>();

  defineSlots<MtIconButtonSlots>();

  const buttonRef =
    useTemplateRef<InstanceType<typeof MtButton>>("buttonRef");

  const el = computed(() => buttonRef.value?.el ?? null);

  function focus(options?: FocusOptions) {
    buttonRef.value?.focus(options);
  }

  defineExpose({ el, focus });
</script>
