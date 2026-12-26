<template>
  <div
    :class="datePickerRootStyles({ customTrigger: !!slots.trigger }, rootClass)"
    :style="rootStyle"
    :data-invalid="invalid || undefined"
    :data-disabled="disabled || undefined"
    :data-state="open ? 'open' : 'closed'"
  >
    <slot
      v-if="slots.trigger"
      name="trigger"
      :props="triggerProps"
      :open
      :display-value="props.displayValue"
    />

    <template v-else>
      <mt-label
        v-if="props.label"
        :id="labelId"
        :for="id"
        :required
        :disabled
        :size
      >
        {{ props.label }}
      </mt-label>

      <div
        :class="
          fieldControlStyles(
            { status: visualStatus, disabled, focus: 'within' },
            datePickerBoxStyles({ open, disabled }),
          )
        "
      >
        <button
          v-bind="triggerProps"
          role="combobox"
          data-slot="control"
          :aria-labelledby="triggerLabelledBy"
          :aria-label="triggerLabelledBy ? undefined : triggerLabel"
          :aria-invalid="invalid || undefined"
          :aria-required="required || undefined"
          :class="fieldInputStyles({ size }, datePickerTriggerStyles())"
        >
          <mt-icon
            :name="props.icon ?? 'calendar'"
            :size="iconSize"
            :class="datePickerIconStyles()"
          />
          <span
            :class="datePickerValueStyles({ placeholder: !props.hasValue })"
          >
            {{ props.displayValue }}
          </span>
        </button>
        <button
          v-if="props.hasValue && !disabled"
          type="button"
          :aria-label="props.clearValueLabel"
          :class="datePickerClearStyles()"
          @click="onClearButtonClick"
        >
          <mt-icon name="close" :size="iconSize" />
        </button>
      </div>

      <mt-field-message
        :id="messageId"
        :status="messageStatus"
        :size
        :text="message"
      />
    </template>

    <input
      v-for="input in props.hiddenInputs"
      :key="input.name"
      type="hidden"
      :name="input.name"
      :value="input.value"
      :disabled
    />

    <teleport to="body">
      <animate-presence>
        <motion.div
          v-if="open"
          data-matcha-overlay
          data-state="open"
          :data-side="side"
          class="w-max"
          :style="positionStyles"
          v-bind="datePickerFadeMotion"
          :transition="transition"
        >
          <div
            :id="panelId"
            ref="panelRef"
            role="dialog"
            aria-modal="true"
            :aria-label="props.dialogLabel"
            class="outline-none"
          >
            <motion.div
              :class="datePickerPanelStyles()"
              v-bind="datePickerScaleMotion"
              :transition="transition"
            >
              <div :class="datePickerPanelBodyStyles()">
                <slot />
              </div>
              <div :class="datePickerFooterStyles()">
                <mt-button variant="outline" size="sm" @click="clear">
                  {{ props.clearLabel }}
                </mt-button>
                <mt-button size="sm" @click="close">
                  {{ props.doneLabel }}
                </mt-button>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </animate-presence>
    </teleport>
  </div>
</template>

<script setup lang="ts">
  import { AnimatePresence, motion } from "motion-v";
  import {
    getOverlaysAbove,
    provideFieldContext,
    useDismissableLayer,
    useFocusScope,
    useFormField,
    useForwardedAttrs,
    usePosition,
    useShouldReduceMotion,
    useTriggerElement,
  } from "~/composables";
  import { MtIcon } from "../Icon";
  import { MtButton } from "../Button";
  import { MtLabel } from "../Label";
  import { MtFieldMessage } from "../Field";
  import { fieldControlStyles, fieldInputStyles } from "../Field/Field.styles";
  import type {
    MtDatePickerShellProps,
    MtDatePickerShellSlots,
    MtDatePickerTriggerProps,
  } from "./DatePicker.types";
  import {
    datePickerBoxStyles,
    datePickerClearStyles,
    datePickerFadeMotion,
    datePickerFooterStyles,
    datePickerIconStyles,
    datePickerPanelBodyStyles,
    datePickerPanelStyles,
    datePickerRootStyles,
    datePickerScaleMotion,
    datePickerTransition,
    datePickerTriggerStyles,
    datePickerValueStyles,
  } from "./DatePicker.styles";

  const props = withDefaults(defineProps<MtDatePickerShellProps>(), {
    side: "bottom",
    align: "start",
  });

  const slots = defineSlots<MtDatePickerShellSlots>();

  const emit = defineEmits<{ clear: [] }>();

  const open = defineModel<boolean>("open", { default: false });

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const shouldReduceMotion = useShouldReduceMotion();

  const transition = computed(() =>
    shouldReduceMotion.value ? { duration: 0 } : datePickerTransition,
  );

  const labelId = useId();
  const messageId = useId();
  const panelId = useId();

  const { element: triggerElement, setElement: setTriggerElement } =
    useTriggerElement();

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
      message.value && !slots.trigger ? messageId : undefined,
    ];

    return ids.filter(Boolean).join(" ") || undefined;
  });

  const {
    id,
    invalid,
    required,
    disabled,
    describedBy,
    labelId: fieldLabelId,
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

  const iconSize = computed(() => (size.value === "lg" ? "md" : "sm"));

  const visualStatus = computed(() => {
    if (disabled.value) return "default";
    if (invalid.value) return "error";
    if (props.status === "valid") return "valid";

    return "default";
  });

  const triggerLabelledBy = computed(() =>
    props.label ? labelId : fieldLabelId.value,
  );

  const triggerLabel = computed(
    () =>
      (attrs.value["aria-label"] as string | undefined) ?? props.dialogLabel,
  );

  let restoreFocusOnClose = true;

  const {
    styles: positionStyles,
    refElement: panelRef,
    side,
    zIndex,
    isTop,
    isPositioned,
  } = usePosition({
    trigger: triggerElement,
    open,
    direction: () => props.side,
    align: () => props.align,
    fitHeight: true,
  });

  useFocusScope(panelRef, {
    enabled: () => open.value && isPositioned.value,
    trap: true,
    initialFocus: () =>
      panelRef.value?.querySelector<HTMLElement>(
        "[data-calendar-cell][tabindex='0']",
      ),
    restoreFocus: () => restoreFocusOnClose,
  });

  const setOpen = (value: boolean, restoreFocus = true) => {
    restoreFocusOnClose = restoreFocus;
    open.value = value;
  };

  const close = () => setOpen(false);

  const toggle = (event: MouseEvent) => {
    if (disabled.value) return;

    if (!triggerElement.value && event.currentTarget instanceof HTMLElement) {
      triggerElement.value = event.currentTarget;
    }

    setOpen(!open.value);
  };

  useDismissableLayer({
    enabled: open,
    isTop,
    elements: () => [
      triggerElement.value,
      panelRef.value,
      ...getOverlaysAbove(zIndex.value, panelRef.value),
    ],
    onEscape: close,
    onPointerDownOutside: () => setOpen(false, false),
  });

  const clear = () => emit("clear");

  const onClearButtonClick = () => {
    setOpen(false, false);
    clear();
    triggerElement.value?.focus();
  };

  const onTriggerKeydown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowDown" || disabled.value) return;

    event.preventDefault();
    setOpen(true);
  };

  watch(open, (isOpen) => {
    if (isOpen) return;

    panelRef.value?.parentElement?.setAttribute("data-state", "closed");
  });

  const triggerProps = computed<MtDatePickerTriggerProps>(() => ({
    ...attrs.value,
    ref: setTriggerElement,
    id: id.value,
    type: "button",
    disabled: disabled.value,
    "aria-haspopup": "dialog",
    "aria-expanded": open.value,
    "aria-controls": open.value ? panelId : undefined,
    "aria-describedby": describedBy.value,
    "data-state": open.value ? "open" : "closed",
    onClick: toggle,
    onKeydown: onTriggerKeydown,
  }));

  const focus = () => triggerElement.value?.focus({ preventScroll: true });

  defineExpose({ focus, close, el: triggerElement });
</script>
