<template>
  <div
    :class="tagsInputRootStyles(rootClass)"
    :style="rootStyle"
    :data-invalid="invalid || undefined"
    :data-disabled="disabled || undefined"
  >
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
          tagsInputBoxStyles({ size, disabled }),
        )
      "
      @click="focusFromBox"
    >
      <ul
        v-if="model.length"
        ref="listRef"
        role="list"
        :aria-labelledby="listLabelledBy"
        :aria-label="listLabelledBy ? undefined : t.list"
        :class="tagListStyles({ size })"
      >
        <li
          v-for="(tag, index) in model"
          :key="`${index}:${tag}`"
          :class="tagStyles({ size })"
        >
          <span :class="tagTextStyles()">{{ tag }}</span>
          <button
            type="button"
            :aria-label="formatMessage(t.remove, { tag })"
            :disabled
            :class="tagRemoveStyles()"
            @click="removeTag(index)"
          >
            <mt-icon name="close" size="sm" />
          </button>
        </li>
      </ul>
      <input
        ref="inputRef"
        v-model="draft"
        v-bind="controlAttrs"
        data-slot="control"
        type="text"
        autocomplete="off"
        :disabled
        :required="required && model.length === 0"
        :placeholder="props.placeholder"
        :class="tagsInputFieldStyles({ size })"
        @keydown="onKeydown"
        @paste="onPaste"
        @blur="onBlur"
      />
    </div>
    <span role="status" class="sr-only">{{ announcement }}</span>
    <template v-if="props.name">
      <input
        v-for="(tag, index) in model"
        :key="`${index}:${tag}`"
        type="hidden"
        :name="props.name"
        :value="tag"
        :disabled
      />
    </template>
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
    formatMessage,
    provideFieldContext,
    useFormField,
    useForwardedAttrs,
    useMessages,
  } from "~/composables";
  import type {
    MtTagsInputEmits,
    MtTagsInputProps,
  } from "./TagsInput.types";
  import { TAGS_INPUT_MESSAGES } from "./TagsInput.messages";
  import {
    tagListStyles,
    tagRemoveStyles,
    tagStyles,
    tagTextStyles,
    tagsInputBoxStyles,
    tagsInputFieldStyles,
    tagsInputRootStyles,
  } from "./TagsInput.styles";

  const props = defineProps<MtTagsInputProps>();

  const emits = defineEmits<MtTagsInputEmits>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<string[]>({ default: () => [] });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("tagsInput", TAGS_INPUT_MESSAGES);

  const inputRef = ref<HTMLInputElement>();

  const listRef = ref<HTMLUListElement>();

  const labelId = useId();

  const messageId = useId();

  const draft = ref("");

  const announcement = ref("");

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

  const visualStatus = computed(() => {
    if (disabled.value) return "default";
    if (invalid.value) return "error";
    if (props.status === "valid") return "valid";

    return "default";
  });

  const listLabelledBy = computed(() =>
    props.label ? labelId : fieldLabelId.value,
  );

  const controlAttrs = computed(() => ({ ...attrs.value, ...ariaAttrs.value }));

  const announce = (text: string) => {
    announcement.value = "";
    nextTick(() => {
      announcement.value = text;
    });
  };

  const addTags = (candidates: string[]) => {
    const next = model.value.slice();
    const feedback = new Set<string>();

    for (const candidate of candidates) {
      const tag = candidate.trim();

      if (!tag) continue;

      if (props.max !== undefined && next.length >= props.max) {
        feedback.add(formatMessage(t.value.limit, { max: props.max }));
        emits("invalid", tag, "max");
      } else if (!props.allowDuplicates && next.includes(tag)) {
        feedback.add(formatMessage(t.value.duplicate, { tag }));
        emits("invalid", tag, "duplicate");
      } else {
        next.push(tag);
        feedback.add(formatMessage(t.value.added, { tag }));
        emits("add", tag);
      }
    }

    const addedCount = next.length - model.value.length;

    if (addedCount > 0) model.value = next;
    if (feedback.size) announce([...feedback].join(". "));

    return addedCount;
  };

  const commitDraft = () => {
    if (addTags([draft.value]) > 0) draft.value = "";
  };

  const focusAfterRemoval = (removedIndex: number) => {
    const buttons = listRef.value?.querySelectorAll<HTMLButtonElement>(
      "button:not(:disabled)",
    );
    const neighbour = buttons?.[removedIndex] ?? buttons?.[removedIndex - 1];

    (neighbour ?? inputRef.value)?.focus();
  };

  const removeTag = async (index: number, moveFocus = true) => {
    const tag = model.value[index];

    if (tag === undefined || disabled.value) return;

    model.value = model.value.filter((_, position) => position !== index);
    emits("remove", tag);
    announce(formatMessage(t.value.removed, { tag }));

    if (!moveFocus) return;

    await nextTick();
    focusAfterRemoval(index);
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.isComposing) return;

    if (event.key === "Enter" || event.key === ",") {
      if (event.key === ",") event.preventDefault();
      if (!draft.value.trim()) return;

      event.preventDefault();
      commitDraft();
      return;
    }

    if (event.key === "Backspace" && draft.value === "" && model.value.length) {
      event.preventDefault();
      if (event.repeat) return;

      removeTag(model.value.length - 1, false);
    }
  };

  const onPaste = (event: ClipboardEvent) => {
    const text = event.clipboardData?.getData("text") ?? "";

    if (!/[,\n]/.test(text)) return;

    event.preventDefault();
    addTags(text.split(/[,\n]/));
  };

  const onBlur = () => {
    if (props.addOnBlur) commitDraft();
  };

  const focus = () => inputRef.value?.focus({ preventScroll: true });

  const focusFromBox = (event: MouseEvent) => {
    const target = event.target as HTMLElement;

    if (target.closest("button, a, input")) return;

    inputRef.value?.focus();
  };

  onMounted(() => {
    if (props.autoFocus) nextTick(focus);
  });

  defineExpose({ focus, el: inputRef });
</script>
