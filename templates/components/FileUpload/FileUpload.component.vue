<template>
  <div
    :class="fileUploadRootStyles(rootClass)"
    :style="rootStyle"
    :data-invalid="invalid || undefined"
    :data-disabled="disabled || undefined"
  >
    <input
      ref="inputRef"
      v-bind="attrs"
      :id
      type="file"
      class="sr-only"
      tabindex="-1"
      aria-hidden="true"
      :name="props.name"
      :accept="props.accept"
      :multiple="props.multiple"
      :disabled
      :required
      :aria-invalid="invalid || undefined"
      @change="onInputChange"
    />

    <div
      v-if="props.variant === 'button'"
      class="flex flex-wrap items-center gap-3"
    >
      <mt-button
        :id="triggerId"
        ref="buttonRef"
        type="button"
        :variant="props.buttonVariant ?? 'secondary'"
        :size="props.buttonSize ?? size ?? 'md'"
        :icon="props.icon ?? 'upload'"
        :disabled
        :aria-labelledby="triggerLabelledBy"
        :aria-describedby="describedBy"
        @click="open"
      >
        {{ props.label ?? t.buttonLabel }}
      </mt-button>
      <span v-if="props.hint" :id="hintId" :class="dropzoneHintStyles()">
        {{ props.hint }}
      </span>
    </div>

    <div
      v-else
      :id="triggerId"
      ref="dropzoneRef"
      role="button"
      :tabindex="disabled ? -1 : 0"
      :aria-disabled="disabled || undefined"
      :aria-labelledby="triggerLabelledBy"
      :aria-describedby="describedBy"
      :data-state="state"
      :class="dropzoneStyles({ state })"
      @click="open"
      @keydown.enter.self.prevent="open"
      @keydown.space.self.prevent="open"
      @dragenter.prevent="onDragEnter"
      @dragover.prevent="onDragOver"
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDrop"
    >
      <slot :open :dragging="isDragging">
        <mt-icon
          :name="props.icon ?? 'cloud-upload'"
          size="lg"
          :class="dropzoneIconStyles({ state })"
        />
        <div class="flex flex-col gap-0.5">
          <span :class="dropzoneLabelStyles({ state })">
            {{ props.label ?? t.dropzoneLabel }}
          </span>
          <span v-if="props.hint" :class="dropzoneHintStyles()">
            {{ props.hint }}
          </span>
        </div>
      </slot>
    </div>

    <ul
      v-if="!props.hideList && model.length"
      ref="listRef"
      role="list"
      :aria-label="t.fileList"
      :class="fileListStyles()"
    >
      <li
        v-for="(file, index) in model"
        :key="fileKey(file)"
        :class="fileRowStyles()"
      >
        <slot name="file" :file :index :remove="() => removeFile(index)">
          <mt-icon :name="fileIconFor(file)" :class="fileIconStyles()" />
          <span :class="fileNameStyles()">{{ file.name }}</span>
          <span :class="fileSizeStyles()">{{ formatSize(file.size) }}</span>
          <mt-icon-button
            icon="close"
            variant="outline"
            size="sm"
            :label="formatMessage(t.remove, { name: file.name })"
            :disabled
            @click="removeFile(index)"
          />
        </slot>
      </li>
    </ul>

    <mt-field-message
      :id="messageId"
      :status="messageStatus"
      :text="message"
    />
  </div>
</template>

<script setup lang="ts">
  import { MtIcon } from "../Icon";
  import { MtButton } from "../Button";
  import { MtIconButton } from "../IconButton";
  import { MtFieldMessage } from "../Field";
  import {
    formatMessage,
    provideFieldContext,
    useFormField,
    useForwardedAttrs,
    useLocale,
    useMessages,
  } from "~/composables";
  import type { IconName } from "~/types/icons";
  import type {
    MtFileRejection,
    MtFileUploadEmits,
    MtFileUploadProps,
    MtFileUploadSlots,
  } from "./FileUpload.types";
  import { FILE_UPLOAD_MESSAGES } from "./FileUpload.messages";
  import {
    dropzoneHintStyles,
    dropzoneIconStyles,
    dropzoneLabelStyles,
    dropzoneStyles,
    fileIconStyles,
    fileListStyles,
    fileNameStyles,
    fileRowStyles,
    fileSizeStyles,
    fileUploadRootStyles,
  } from "./FileUpload.styles";

  const props = defineProps<MtFileUploadProps>();

  const emits = defineEmits<MtFileUploadEmits>();

  defineSlots<MtFileUploadSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<File[]>({ default: () => [] });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const { locale } = useLocale();

  const t = useMessages("fileUpload", FILE_UPLOAD_MESSAGES);

  const inputRef = ref<HTMLInputElement>();

  const dropzoneRef = ref<HTMLElement>();

  const buttonRef = ref<InstanceType<typeof MtButton>>();

  const listRef = ref<HTMLUListElement>();

  const triggerId = useId();

  const hintId = useId();

  const messageId = useId();

  const dragDepth = ref(0);

  const lastError = ref<string | null>(null);

  const isDragging = computed(() => dragDepth.value > 0);

  const showsError = computed(() => {
    if (disabled.value) return false;

    return (
      lastError.value !== null ||
      (props.status === "error" && !!props.errorText)
    );
  });

  const message = computed(() => {
    if (!showsError.value) return props.helperText;

    return lastError.value ?? props.errorText;
  });

  const messageStatus = computed(() => {
    if (showsError.value) return "error";
    if (props.status === "valid" && !disabled.value) return "valid";

    return "default";
  });

  const ownDescribedBy = computed(() => {
    const ids = [
      props.variant === "button" && props.hint ? hintId : undefined,
      message.value ? messageId : undefined,
    ];

    return ids.filter(Boolean).join(" ") || undefined;
  });

  const { id, invalid, required, disabled, describedBy, labelId, size } =
    useFormField({
      id: () => attrs.value.id as string | undefined,
      invalid: () => props.status === "error" || lastError.value !== null,
      required: () => props.required,
      disabled: () => props.disabled,
      describedBy: ownDescribedBy,
    });

  provideFieldContext(null);

  const triggerLabelledBy = computed(() =>
    labelId.value ? `${labelId.value} ${triggerId}` : undefined,
  );

  const state = computed(() => {
    if (disabled.value) return "disabled";
    if (isDragging.value) return "dragging";
    if (invalid.value) return "error";

    return "default";
  });

  const fileIconFor = (file: File): IconName =>
    file.type.startsWith("image/") ? "image" : "file";

  const fileKey = (file: File) =>
    `${file.name}-${file.size}-${file.lastModified}`;

  const formatSize = (bytes: number) => {
    const units = ["B", "KB", "MB", "GB"];
    const exponent =
      bytes === 0
        ? 0
        : Math.min(
            units.length - 1,
            Math.floor(Math.log(bytes) / Math.log(1024)),
          );
    const value = bytes / Math.pow(1024, exponent);
    const formatter = new Intl.NumberFormat(locale.value, {
      maximumFractionDigits: 1,
    });

    return `${formatter.format(value)} ${units[exponent]}`;
  };

  const matchesAccept = (file: File) => {
    const accept = props.accept?.trim();

    if (!accept) return true;

    const name = file.name.toLowerCase();
    const type = file.type.toLowerCase().split(";")[0]!.trim();

    return accept
      .split(",")
      .map((token) => token.trim().toLowerCase())
      .filter(Boolean)
      .some((token) => {
        if (token === "*/*") return true;
        if (token.startsWith(".")) return name.endsWith(token);
        if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));

        return type === token;
      });
  };

  const rejectionMessage = (rejections: MtFileRejection[]) => {
    const reasons = new Set(rejections.map((rejection) => rejection.reason));
    const parts: string[] = [];

    if (reasons.has("type")) parts.push(t.value.reasonType);
    if (reasons.has("size") && props.maxSize !== undefined) {
      parts.push(
        formatMessage(t.value.reasonSize, { size: formatSize(props.maxSize) }),
      );
    }
    if (reasons.has("count")) parts.push(t.value.reasonCount);
    if (reasons.has("duplicate")) parts.push(t.value.reasonDuplicate);

    const count = rejections.length;
    const template = count === 1 ? t.value.rejectedOne : t.value.rejectedOther;

    return formatMessage(template, { count, reasons: parts.join(", ") });
  };

  const syncNativeFiles = () => {
    const input = inputRef.value;

    if (!input || typeof DataTransfer === "undefined") return;

    const transfer = new DataTransfer();
    model.value.forEach((file) => transfer.items.add(file));
    input.files = transfer.files;
  };

  watch(model, syncNativeFiles, { flush: "post" });

  onMounted(syncNativeFiles);

  watch(disabled, (isDisabled) => {
    if (isDisabled) dragDepth.value = 0;
  });

  const open = () => {
    if (disabled.value) return;

    inputRef.value?.click();
  };

  const focus = () => {
    if (props.variant === "button") {
      buttonRef.value?.focus();
    } else {
      dropzoneRef.value?.focus();
    }
  };

  const handleFiles = (fileList: FileList | null) => {
    if (disabled.value || !fileList) return;

    const limit = props.multiple ? props.maxFiles : 1;
    const current = props.multiple ? model.value.slice() : [];
    const knownKeys = new Set(current.map(fileKey));
    const accepted: File[] = [];
    const rejections: MtFileRejection[] = [];

    for (const file of Array.from(fileList)) {
      if (!matchesAccept(file)) {
        rejections.push({ file, reason: "type" });
      } else if (props.maxSize !== undefined && file.size > props.maxSize) {
        rejections.push({ file, reason: "size" });
      } else if (knownKeys.has(fileKey(file))) {
        rejections.push({ file, reason: "duplicate" });
      } else if (
        limit !== undefined &&
        current.length + accepted.length >= limit
      ) {
        rejections.push({ file, reason: "count" });
      } else {
        accepted.push(file);
        knownKeys.add(fileKey(file));
      }
    }

    if (accepted.length) {
      const next = props.multiple ? [...current, ...accepted] : [accepted[0]!];
      model.value = next;
      emits("change", next);
    }

    lastError.value = rejections.length ? rejectionMessage(rejections) : null;

    if (rejections.length) emits("reject", rejections);

    syncNativeFiles();
  };

  const onInputChange = (event: Event) => {
    handleFiles((event.target as HTMLInputElement).files);
  };

  const onDrop = (event: DragEvent) => {
    dragDepth.value = 0;

    handleFiles(event.dataTransfer?.files ?? null);
  };

  const onDragEnter = (event: DragEvent) => {
    if (disabled.value || !event.dataTransfer?.types.includes("Files")) return;

    dragDepth.value += 1;
  };

  const onDragOver = (event: DragEvent) => {
    if (disabled.value && event.dataTransfer) {
      event.dataTransfer.dropEffect = "none";
    }
  };

  const onDragLeave = () => {
    if (disabled.value) return;

    dragDepth.value = Math.max(0, dragDepth.value - 1);
  };

  const focusAfterRemoval = (removedIndex: number) => {
    const rows = listRef.value?.children;
    const neighbour = rows?.[removedIndex] ?? rows?.[removedIndex - 1];
    const button = neighbour?.querySelector<HTMLElement>(
      "button:not(:disabled)",
    );

    if (button) {
      button.focus();
    } else {
      focus();
    }
  };

  const removeFile = async (index: number) => {
    if (disabled.value) return;

    const next = model.value.slice();
    next.splice(index, 1);

    model.value = next;
    lastError.value = null;
    emits("change", next);

    await nextTick();
    focusAfterRemoval(index);
  };

  const clear = () => {
    lastError.value = null;

    if (!model.value.length) return;

    model.value = [];
    emits("change", []);
  };

  defineExpose({ open, clear, focus, el: inputRef });
</script>
