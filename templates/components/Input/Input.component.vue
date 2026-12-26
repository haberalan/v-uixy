<template>
  <div
    :class="inputRootStyles(rootClass)"
    :style="rootStyle"
    :data-invalid="invalid || undefined"
    :data-disabled="disabled || undefined"
  >
    <mt-label v-if="props.label" :for="id" :required :disabled :size>
      {{ props.label }}
    </mt-label>
    <div
      :class="
        fieldControlStyles(
          { status: visualStatus, disabled, focus: 'within' },
          inputBoxStyles({ disabled }),
        )
      "
      @click="focusFromBox"
    >
      <span
        v-if="hasLeading"
        :class="adornmentStyles({ side: 'left', size, status: visualStatus })"
      >
        <slot name="leading">
          <template v-if="props.icon">
            <button
              v-if="hasIconClickListener"
              type="button"
              :class="iconButtonStyles()"
              :disabled
              :aria-label="props.iconLabel"
              @click="emits('icon-click', $event)"
            >
              <mt-icon :name="props.icon" :size="iconSize" />
            </button>
            <mt-icon v-else :name="props.icon" :size="iconSize" />
          </template>
        </slot>
      </span>
      <input
        ref="inputRef"
        v-model="model"
        v-bind="controlAttrs"
        data-slot="control"
        :type="props.type ?? 'text'"
        :disabled
        :required
        :placeholder="props.placeholder"
        :class="
          fieldInputStyles(
            { size },
            inputStyles({ leading: hasLeading, trailing: hasTrailing }),
          )
        "
      />
      <span
        v-if="hasTrailing"
        :class="adornmentStyles({ side: 'right', size, status: visualStatus })"
      >
        <slot name="trailing">
          <template v-if="props.icon">
            <button
              v-if="hasIconClickListener"
              type="button"
              :class="iconButtonStyles()"
              :disabled
              :aria-label="props.iconLabel"
              @click="emits('icon-click', $event)"
            >
              <mt-icon :name="props.icon" :size="iconSize" />
            </button>
            <mt-icon v-else :name="props.icon" :size="iconSize" />
          </template>
        </slot>
      </span>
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
  import { fieldControlStyles, fieldInputStyles } from "../Field/Field.styles";
  import {
    provideFieldContext,
    useFormField,
    useForwardedAttrs,
  } from "~/composables";
  import type {
    MtInputEmits,
    MtInputProps,
    MtInputSlots,
    MtInputValue,
  } from "./Input.types";
  import {
    adornmentStyles,
    iconButtonStyles,
    inputBoxStyles,
    inputRootStyles,
    inputStyles,
  } from "./Input.styles";

  const props = defineProps<MtInputProps>();

  const emits = defineEmits<MtInputEmits>();

  const slots = defineSlots<MtInputSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<MtInputValue>();

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const instance = getCurrentInstance();

  const inputRef = ref<HTMLInputElement>();

  const messageId = useId();

  const hasIconClickListener = computed(() =>
    Boolean(instance?.vnode.props?.onIconClick),
  );

  const iconPosition = computed(() => props.iconPosition ?? "right");

  const hasLeading = computed(
    () =>
      Boolean(slots.leading) ||
      (Boolean(props.icon) && iconPosition.value === "left"),
  );

  const hasTrailing = computed(
    () =>
      Boolean(slots.trailing) ||
      (Boolean(props.icon) && iconPosition.value === "right"),
  );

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

  const controlAttrs = computed(() => ({ ...attrs.value, ...ariaAttrs.value }));

  const focus = () => inputRef.value?.focus({ preventScroll: true });

  const focusFromBox = (event: MouseEvent) => {
    const target = event.target as HTMLElement;

    if (target.closest("button, a, input, select, textarea")) return;

    inputRef.value?.focus();
  };

  onMounted(() => {
    if (props.autoFocus) nextTick(focus);

    if (import.meta.dev && hasIconClickListener.value && !props.iconLabel) {
      console.warn(
        "[MtInput] a clickable icon needs an accessible name: pass iconLabel.",
      );
    }
  });

  defineExpose({ focus, el: inputRef });
</script>
