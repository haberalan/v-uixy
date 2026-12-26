<template>
  <mt-toggle-group
    v-bind="attrs"
    :id="props.id"
    type="single"
    :model-value="model"
    :default-value="defaultValue"
    :name="props.name"
    :disabled="props.disabled"
    :aria-label="props.label ?? attrs['aria-label']"
    :class="segmentedTrackStyles({ fullWidth: props.fullWidth }, rootClass)"
    :style="rootStyle"
    @update:model-value="onUpdate"
  >
    <segmented-control-item
      v-for="option in props.options"
      :key="option.value"
      :option="option"
      :size
      :full-width="props.fullWidth"
      :pill-layout-id="pillLayoutId"
    />
  </mt-toggle-group>
</template>

<script setup lang="ts">
  import { useFieldContext, useForwardedAttrs } from "~/composables";
  import { MtToggleGroup, type MtToggleGroupValue } from "../ToggleGroup";
  import SegmentedControlItem from "./SegmentedControlItem.component.vue";
  import type {
    MtSegmentedControlProps,
    MtSegmentedValue,
  } from "./SegmentedControl.types";
  import { segmentedTrackStyles } from "./SegmentedControl.styles";

  const props = defineProps<MtSegmentedControlProps>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<MtSegmentedValue>();

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const field = useFieldContext();

  const size = computed(() => props.size ?? field?.size.value ?? "md");

  const pillLayoutId = `matcha-segmented-${useId()}`;

  const defaultValue = computed(
    () =>
      props.defaultValue ??
      props.options.find((option) => !option.disabled)?.value,
  );

  const onUpdate = (value: MtToggleGroupValue | undefined) => {
    if (value === undefined || Array.isArray(value)) return;

    model.value = value;
  };
</script>
