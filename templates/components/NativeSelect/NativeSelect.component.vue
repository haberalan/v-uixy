<template>
  <div
    :class="nativeSelectRootStyles(rootClass)"
    :style="rootStyle"
    :data-invalid="invalid || undefined"
    :data-disabled="disabled || undefined"
  >
    <mt-label v-if="props.label" :for="id" :required :disabled :size>
      {{ props.label }}
    </mt-label>
    <div :class="nativeSelectWrapperStyles()">
      <select
        ref="selectRef"
        v-model="model"
        v-bind="controlAttrs"
        :disabled
        :required
        :class="
          fieldControlStyles(
            { status: visualStatus, disabled, focus: 'self' },
            nativeSelectStyles({ size, placeholder: showsPlaceholder }),
          )
        "
      >
        <option
          v-if="props.placeholder"
          value=""
          disabled
          :class="nativeSelectOptionStyles()"
        >
          {{ props.placeholder }}
        </option>
        <template v-for="item in props.options" :key="itemKey(item)">
          <optgroup
            v-if="isGroup(item)"
            :label="item.label"
            :disabled="item.disabled"
          >
            <option
              v-for="option in item.options"
              :key="option.value"
              :value="option.value"
              :disabled="option.disabled"
              :class="nativeSelectOptionStyles()"
            >
              {{ option.label }}
            </option>
          </optgroup>
          <option
            v-else
            :value="item.value"
            :disabled="item.disabled"
            :class="nativeSelectOptionStyles()"
          >
            {{ item.label }}
          </option>
        </template>
        <slot />
      </select>
      <mt-icon
        name="chevron-down"
        :size="iconSize"
        :class="nativeSelectIconStyles({ size })"
      />
    </div>
    <mt-field-message
      :id="messageId"
      :status="messageStatus"
      :size
      :text="message"
    />
  </div>
</template>

<script setup lang="ts">
  import { MtIcon } from "../Icon";
  import { MtLabel } from "../Label";
  import { MtFieldMessage } from "../Field";
  import { fieldControlStyles } from "../Field/Field.styles";
  import {
    provideFieldContext,
    useFormField,
    useForwardedAttrs,
  } from "~/composables";
  import type {
    MtNativeSelectOption,
    MtNativeSelectOptionGroup,
    MtNativeSelectProps,
    MtNativeSelectSlots,
    MtNativeSelectValue,
  } from "./NativeSelect.types";
  import {
    nativeSelectIconStyles,
    nativeSelectOptionStyles,
    nativeSelectRootStyles,
    nativeSelectStyles,
    nativeSelectWrapperStyles,
  } from "./NativeSelect.styles";

  const props = defineProps<MtNativeSelectProps>();

  defineSlots<MtNativeSelectSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<MtNativeSelectValue>({ default: "" });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const selectRef = ref<HTMLSelectElement>();

  const messageId = useId();

  const showsError = computed(
    () => props.status === "error" && !disabled.value && !!props.errorText,
  );

  const message = computed(() =>
    showsError.value ? props.errorText : props.helperText,
  );

  const messageStatus = computed(() => {
    if (showsError.value) return "error";
    if (props.status === "valid" && !disabled.value) return "valid";

    return "default";
  });

  const ownDescribedBy = computed(() => {
    const ids = [
      attrs.value["aria-describedby"] as string | undefined,
      message.value ? messageId : undefined,
    ];

    return ids.filter(Boolean).join(" ") || undefined;
  });

  const {
    id,
    invalid,
    required,
    disabled,
    ariaAttrs,
    size: fieldSize,
  } = useFormField({
    id: () => attrs.value.id as string | undefined,
    invalid: () => props.status === "error",
    required: () => props.required,
    disabled: () => props.disabled,
    describedBy: ownDescribedBy,
  });

  provideFieldContext(null);

  const size = computed(() => props.size ?? fieldSize.value ?? "md");

  const iconSize = computed(() => (size.value === "sm" ? "sm" : "md"));

  const visualStatus = computed(() => {
    if (disabled.value) return "default";
    if (invalid.value) return "error";
    if (props.status === "valid") return "valid";

    return "default";
  });

  const showsPlaceholder = computed(
    () => Boolean(props.placeholder) && model.value === "",
  );

  const controlAttrs = computed(() => ({ ...attrs.value, ...ariaAttrs.value }));

  const isGroup = (
    item: MtNativeSelectOption | MtNativeSelectOptionGroup,
  ): item is MtNativeSelectOptionGroup => "options" in item;

  const itemKey = (item: MtNativeSelectOption | MtNativeSelectOptionGroup) =>
    isGroup(item) ? `group:${item.label}` : `option:${item.value}`;

  const focus = () => selectRef.value?.focus({ preventScroll: true });

  onMounted(() => {
    if (props.autoFocus) nextTick(focus);
  });

  defineExpose({ focus, el: selectRef });
</script>
