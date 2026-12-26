<template>
  <div
    :class="inputOTPRootStyles(rootClass)"
    :style="rootStyle"
    :data-invalid="invalid || undefined"
    :data-disabled="disabled || undefined"
  >
    <mt-label v-if="props.label" :id="labelId" :for="id" :required :disabled>
      {{ props.label }}
    </mt-label>
    <div
      ref="groupRef"
      role="group"
      dir="ltr"
      :aria-label="groupLabelledBy ? undefined : t.groupLabel"
      :aria-labelledby="groupLabelledBy"
      :aria-busy="verifying || undefined"
      :class="inputOTPGroupStyles()"
      v-bind="groupAttrs"
    >
      <template v-for="(group, groupIndex) in groups" :key="groupIndex">
        <div
          v-if="groupIndex > 0"
          aria-hidden="true"
          :class="inputOTPSeparatorStyles()"
        >
          <slot name="separator">
            <span :class="inputOTPSeparatorLineStyles()" />
          </slot>
        </div>
        <div class="flex">
          <input
            v-for="index in group"
            :key="index"
            :ref="(el) => setCellRef(el, index)"
            :id="index === 0 ? id : undefined"
            type="text"
            :inputmode="props.type === 'alphanumeric' ? 'text' : 'numeric'"
            :autocomplete="index === 0 ? 'one-time-code' : 'off'"
            autocapitalize="off"
            autocorrect="off"
            spellcheck="false"
            :value="cells[index]"
            :placeholder="props.placeholder"
            :aria-label="cellLabel(index)"
            :aria-describedby="describedBy"
            :aria-invalid="invalid || undefined"
            :disabled
            :readonly="verifying"
            :required
            :class="
              fieldControlStyles(
                { status: visualStatus, disabled, focus: 'self' },
                inputOTPCellStyles({
                  busy: verifying,
                  start: cellEdge(index, group[0]),
                  end: cellEdge(index, group[group.length - 1]),
                }),
              )
            "
            @input="onInput(index, $event)"
            @keydown="onKeydown(index, $event)"
            @paste="onPaste(index, $event)"
            @focus="selectCell"
          />
        </div>
      </template>
    </div>
    <input
      v-if="props.name"
      type="hidden"
      :name="props.name"
      :value="model"
      :disabled
    />
    <mt-field-message
      :id="messageId"
      :status="messageStatus"
      :text="message"
    />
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
  import type {
    MtInputOTPEmits,
    MtInputOTPProps,
    MtInputOTPSlots,
  } from "./InputOTP.types";
  import { INPUT_OTP_MESSAGES } from "./InputOTP.messages";
  import {
    inputOTPCellStyles,
    inputOTPGroupStyles,
    inputOTPRootStyles,
    inputOTPSeparatorLineStyles,
    inputOTPSeparatorStyles,
  } from "./InputOTP.styles";

  const props = withDefaults(defineProps<MtInputOTPProps>(), {
    length: 6,
    type: "numeric",
  });

  const emits = defineEmits<MtInputOTPEmits>();

  defineSlots<MtInputOTPSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<string>({ default: "" });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("inputOtp", INPUT_OTP_MESSAGES);

  const groupRef = ref<HTMLDivElement>();

  const cellRefs: (HTMLInputElement | null)[] = [];

  const labelId = useId();

  const messageId = useId();

  const verifying = ref(false);

  const rejected = ref(false);

  const groupSizes = computed(() => {
    if (props.groups?.length) return props.groups;

    if (props.length >= 6 && props.length % 2 === 0) {
      return [props.length / 2, props.length / 2];
    }

    return [props.length];
  });

  const length = computed(() =>
    groupSizes.value.reduce((total, size) => total + size, 0),
  );

  const groups = computed(() => {
    let start = 0;

    return groupSizes.value.map((size) => {
      const indices = Array.from(
        { length: size },
        (_, offset) => start + offset,
      );
      start += size;

      return indices;
    });
  });

  const sanitize = (text: string) =>
    props.type === "alphanumeric"
      ? text.replace(/[^a-z0-9]/gi, "")
      : text.replace(/\D/g, "");

  const toCells = (code: string) =>
    Array.from({ length: length.value }, (_, index) => code[index] ?? "");

  const cells = ref<string[]>(toCells(sanitize(model.value)));

  let verifyRequest = 0;

  const cancelVerify = () => {
    verifyRequest += 1;
    verifying.value = false;
  };

  watch(model, (code) => {
    if (code === cells.value.join("")) return;

    cancelVerify();
    cells.value = toCells(sanitize(code));
  });

  watch(length, () => {
    cells.value = toCells(cells.value.join(""));

    const code = cells.value.join("");

    if (code !== model.value) model.value = code;
  });

  const showsError = computed(() => {
    if (disabled.value) return false;

    return rejected.value || (props.status === "error" && !!props.errorText);
  });

  const message = computed(() => {
    if (!showsError.value) return props.helperText;

    return props.errorText ?? t.value.rejected;
  });

  const messageStatus = computed(() => {
    if (showsError.value) return "error";
    if (props.status === "valid" && !disabled.value) return "valid";

    return "default";
  });

  const {
    id,
    invalid,
    required,
    disabled,
    describedBy,
    labelId: fieldLabelId,
  } = useFormField({
    id: () => attrs.value.id as string | undefined,
    invalid: () => props.status === "error" || rejected.value,
    required: () => props.required,
    disabled: () => props.disabled,
    describedBy: () => (message.value ? messageId : undefined),
  });

  provideFieldContext(null);

  const groupLabelledBy = computed(() =>
    props.label ? labelId : fieldLabelId.value,
  );

  const groupAttrs = computed(() => {
    const { id: _id, ...rest } = attrs.value;

    return rest;
  });

  const visualStatus = computed(() => {
    if (disabled.value) return "default";
    if (invalid.value) return "error";
    if (props.status === "valid") return "valid";

    return "default";
  });

  const cellLabel = (index: number) => {
    const template =
      props.type === "alphanumeric"
        ? t.value.characterLabel
        : t.value.digitLabel;

    return formatMessage(template, { index: index + 1, length: length.value });
  };

  const cellEdge = (index: number, groupEdgeIndex: number | undefined) => {
    if (index !== groupEdgeIndex) return "none";
    if (index === 0 || index === length.value - 1) return "outer";

    return "inner";
  };

  const setCellRef = (el: unknown, index: number) => {
    cellRefs[index] = el as HTMLInputElement | null;
  };

  const focusCell = (index: number) => {
    const target = Math.min(Math.max(index, 0), length.value - 1);

    cellRefs[target]?.focus();
  };

  const selectCell = (event: FocusEvent) => {
    (event.target as HTMLInputElement).select();
  };

  const verify = async (code: string) => {
    if (!props.verify) return;

    verifyRequest += 1;
    verifying.value = true;

    const request = verifyRequest;

    let accepted = false;

    try {
      accepted = await props.verify(code);
    } catch (error) {
      if (request !== verifyRequest) return;

      if (import.meta.dev) console.error("[MtInputOTP] verify failed", error);

      verifying.value = false;
      emits("verifyError", error);
      return;
    }

    if (request !== verifyRequest) return;

    verifying.value = false;

    if (accepted) return;

    cells.value = toCells("");
    model.value = "";
    rejected.value = true;

    await nextTick();
    focusCell(0);
  };

  const commit = (next: string[]) => {
    cells.value = next;
    rejected.value = false;

    const code = next.join("");
    model.value = code;

    if (next.every(Boolean)) {
      emits("complete", code);
      verify(code);
    }
  };

  const setCell = (index: number, char: string) => {
    const next = cells.value.slice();
    next[index] = char;

    commit(next);
  };

  const fillFrom = (start: number, text: string) => {
    const chars = sanitize(text)
      .slice(0, length.value - start)
      .split("");

    if (!chars.length) return;

    const next = cells.value.slice();
    chars.forEach((char, offset) => {
      next[start + offset] = char;
    });

    commit(next);
    focusCell(start + chars.length);
  };

  const onInput = (index: number, event: Event) => {
    const input = event.target as HTMLInputElement;
    const { data, inputType } = event as InputEvent;

    if (inputType?.startsWith("delete")) {
      setCell(index, "");
      return;
    }

    const inserted = sanitize(data ?? input.value);

    input.value = cells.value[index] ?? "";

    if (!inserted) return;

    if (inserted.length > 1) {
      fillFrom(index, inserted);
      return;
    }

    input.value = inserted;
    setCell(index, inserted);
    focusCell(index + 1);
  };

  const onPaste = (index: number, event: ClipboardEvent) => {
    event.preventDefault();

    if (verifying.value) return;

    const pasted = sanitize(event.clipboardData?.getData("text") ?? "");

    fillFrom(pasted.length >= length.value ? 0 : index, pasted);
  };

  const onKeydown = (index: number, event: KeyboardEvent) => {
    const editing = event.key === "Backspace" || event.key === "Delete";

    if (editing && verifying.value) return;

    switch (event.key) {
      case "Backspace":
        event.preventDefault();

        if (cells.value[index]) {
          setCell(index, "");
        } else if (index > 0) {
          setCell(index - 1, "");
          focusCell(index - 1);
        }
        break;
      case "Delete":
        event.preventDefault();
        setCell(index, "");
        break;
      case "ArrowLeft":
        event.preventDefault();
        focusCell(index - 1);
        break;
      case "ArrowRight":
        event.preventDefault();
        focusCell(index + 1);
        break;
      case "Home":
        event.preventDefault();
        focusCell(0);
        break;
      case "End":
        event.preventDefault();
        focusCell(length.value - 1);
        break;
    }
  };

  const focus = () => {
    const firstEmpty = cells.value.findIndex((char) => !char);

    focusCell(firstEmpty === -1 ? length.value - 1 : firstEmpty);
  };

  const clear = () => {
    cancelVerify();
    cells.value = toCells("");
    model.value = "";
    rejected.value = false;
  };

  onMounted(() => {
    if (props.autoFocus) focusCell(0);
  });

  onBeforeUnmount(cancelVerify);

  defineExpose({ focus, clear, el: groupRef });
</script>
