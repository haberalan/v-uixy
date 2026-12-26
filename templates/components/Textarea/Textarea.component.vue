<template>
  <div
    :class="textareaRootStyles(rootClass)"
    :style="rootStyle"
    :data-invalid="invalid || undefined"
    :data-disabled="disabled || undefined"
  >
    <mt-label v-if="props.label" :for="id" :required :disabled :size>
      {{ props.label }}
    </mt-label>
    <textarea
      ref="textareaRef"
      v-model="model"
      v-bind="controlAttrs"
      :disabled
      :required
      :placeholder="props.placeholder"
      :rows="props.rows ?? 3"
      :maxlength="props.maxLength"
      :class="
        fieldControlStyles(
          { status: visualStatus, disabled, focus: 'self' },
          textareaStyles({ size, resizable }),
        )
      "
    />
    <div :class="footerStyles()">
      <div class="min-w-0 flex-1">
        <mt-field-message
          :id="messageId"
          :status="messageStatus"
          :size
          :text="message"
          :class="messageAlignStyles({ align: props.alignText ?? 'left' })"
        />
      </div>
      <template v-if="props.showCount">
        <span aria-hidden="true" :class="counterStyles({ size })">
          {{ countText }}
        </span>
        <span :id="counterId" class="sr-only" aria-live="polite">
          {{ countAnnouncement }}
        </span>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { MtLabel } from "../Label";
  import { MtFieldMessage } from "../Field";
  import { fieldControlStyles } from "../Field/Field.styles";
  import {
    formatMessage,
    provideFieldContext,
    useFormField,
    useForwardedAttrs,
    useMessages,
  } from "~/composables";
  import type { MtTextareaProps } from "./Textarea.types";
  import { TEXTAREA_MESSAGES } from "./Textarea.messages";
  import {
    counterStyles,
    footerStyles,
    messageAlignStyles,
    textareaRootStyles,
    textareaStyles,
  } from "./Textarea.styles";

  const props = defineProps<MtTextareaProps>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<string>();

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("textarea", TEXTAREA_MESSAGES);

  const textareaRef = ref<HTMLTextAreaElement>();

  const messageId = useId();

  const counterId = useId();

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
      props.showCount ? counterId : undefined,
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

  const visualStatus = computed(() => {
    if (disabled.value) return "default";
    if (invalid.value) return "error";
    if (props.status === "valid") return "valid";

    return "default";
  });

  const resizable = computed(
    () => !props.noResize && !props.autoresize && !disabled.value,
  );

  const controlAttrs = computed(() => ({ ...attrs.value, ...ariaAttrs.value }));

  const count = computed(() => model.value?.length ?? 0);

  const countText = computed(() => {
    if (props.maxLength === undefined) {
      return formatMessage(t.value.countWithoutLimit, { count: count.value });
    }

    return formatMessage(t.value.count, {
      count: count.value,
      max: props.maxLength,
    });
  });

  const describeCount = () => {
    if (props.maxLength === undefined) {
      return formatMessage(t.value.typed, { count: count.value });
    }

    return formatMessage(t.value.remaining, {
      remaining: Math.max(0, props.maxLength - count.value),
    });
  };

  const countAnnouncement = ref(describeCount());

  let announceTimer: ReturnType<typeof setTimeout> | undefined;

  watch(count, () => {
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => {
      countAnnouncement.value = describeCount();
    }, 1000);
  });

  const resize = () => {
    const el = textareaRef.value;

    if (!el || !props.autoresize) return;

    el.style.height = "auto";

    const style = getComputedStyle(el);
    const borders =
      parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
    const padding =
      parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
    const lineHeight =
      parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5;
    const contentHeight = el.scrollHeight + borders;
    const maxHeight = props.maxRows
      ? props.maxRows * lineHeight + padding + borders
      : Infinity;

    el.style.height = `${Math.min(contentHeight, maxHeight)}px`;
    el.style.overflowY = contentHeight > maxHeight ? "auto" : "hidden";
  };

  watch(
    [
      model,
      size,
      () => props.autoresize,
      () => props.maxRows,
      () => props.rows,
    ],
    () => nextTick(resize),
  );

  watch(
    () => props.autoresize,
    (autoresize) => {
      if (autoresize || !textareaRef.value) return;

      textareaRef.value.style.height = "";
      textareaRef.value.style.overflowY = "";
    },
  );

  const focus = () => textareaRef.value?.focus({ preventScroll: true });

  onMounted(() => {
    resize();

    if (props.autoFocus) nextTick(focus);
  });

  onBeforeUnmount(() => clearTimeout(announceTimer));

  defineExpose({ focus, el: textareaRef });
</script>
