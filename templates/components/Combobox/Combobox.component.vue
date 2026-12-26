<template>
  <div
    :class="selectRootStyles(rootClass)"
    :style="rootStyle"
    :data-state="open ? 'open' : 'closed'"
    :data-disabled="disabled || undefined"
    :data-invalid="invalid || undefined"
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
      ref="anchor"
      :class="
        fieldControlStyles(
          { status: visualStatus, disabled, focus: 'within' },
          comboboxControlStyles({ size, disabled }),
        )
      "
      @mousedown="onControlMousedown"
      @click="onControlClick"
    >
      <div :class="comboboxValueStyles()">
        <template v-if="isMultiple">
          <mt-badge
            v-for="option in selectedOptions"
            :key="getOptionValue(option)"
            variant="outline"
            size="sm"
            :disabled
            :class="selectChipStyles()"
          >
            <span :class="selectChipLabelStyles()">{{ option.label }}</span>
            <button
              type="button"
              tabindex="-1"
              :aria-label="formatMessage(t.remove, { label: option.label })"
              :disabled="disabled || !canRemove"
              :class="selectChipRemoveStyles()"
              @mousedown.prevent
              @click="onRemoveClick(getOptionValue(option))"
            >
              <mt-icon name="close" size="sm" />
            </button>
          </mt-badge>
        </template>
        <input
          ref="input"
          v-bind="inputAttrs"
          :value="search"
          type="text"
          role="combobox"
          data-slot="control"
          autocomplete="off"
          aria-autocomplete="list"
          :aria-expanded="open"
          :aria-controls="open ? listId : undefined"
          :aria-activedescendant="open ? listbox.activeId.value : undefined"
          :placeholder="showPlaceholder ? props.placeholder : undefined"
          :disabled
          :class="comboboxInputStyles({ disabled })"
          @input="onInput"
          @keydown="onKeydown"
          @focus="onFocus"
          @blur="onBlur"
        />
      </div>
      <span :class="comboboxTrailingStyles()">
        <button
          v-if="showClear"
          type="button"
          :aria-label="t.clear"
          :class="selectClearStyles({ size })"
          @mousedown.prevent
          @click="onClearClick"
        >
          <mt-icon name="close" class="size-full" />
        </button>
        <button
          type="button"
          tabindex="-1"
          :aria-label="t.toggle"
          :aria-expanded="open"
          :aria-controls="open ? listId : undefined"
          :disabled
          :class="comboboxToggleStyles()"
          @mousedown.prevent="onToggleMousedown"
          @click="onToggleClick"
        >
          <mt-icon
            name="chevron-down"
            :class="selectIconStyles({ open, size })"
          />
        </button>
      </span>
    </div>
    <select
      v-if="props.name || required"
      aria-hidden="true"
      tabindex="-1"
      class="sr-only"
      :name="props.name"
      :required
      :disabled
      :multiple="isMultiple"
    >
      <option value="" />
      <option v-for="value in selectedValues" :key="value" :value selected>
        {{ value }}
      </option>
    </select>
    <mt-field-message
      :id="messageId"
      :status="messageStatus"
      :size
      :text="message"
    />
    <client-only>
      <teleport to="body">
        <transition v-bind="selectContentTransition" :css="!shouldReduceMotion">
          <div
            v-if="open"
            ref="contentRef"
            data-matcha-overlay
            data-state="open"
            :data-side="side"
            :class="selectContentStyles({ size })"
            :style="dropdownStyles"
            @mousedown.prevent
          >
            <ul
              :id="listId"
              ref="list"
              role="listbox"
              :aria-labelledby="labelledBy"
              :aria-label="labelledBy ? undefined : ariaLabel"
              :aria-multiselectable="isMultiple || undefined"
              :aria-busy="props.loading || undefined"
              :hidden="rows.length === 0"
              :class="selectListStyles()"
            >
              <li
                v-for="(row, index) in rows"
                :id="listbox.getOptionId(index)"
                :key="row.key"
                role="option"
                :aria-selected="isRowSelected(row)"
                :aria-disabled="isRowDisabled(row) || undefined"
                :data-highlighted="
                  index === listbox.activeIndex.value || undefined
                "
                :data-disabled="isRowDisabled(row) || undefined"
                :data-state="isRowSelected(row) ? 'checked' : 'unchecked'"
                :class="
                  selectOptionStyles({
                    size,
                    selected: isRowSelected(row),
                    muted: row.create,
                  })
                "
                @pointermove="onRowPointerMove(index)"
                @click="activateRow(row)"
              >
                <span :class="selectOptionLabelStyles()">
                  <slot
                    v-if="!row.create"
                    name="option"
                    :option="row.option"
                    :selected="isRowSelected(row)"
                    :active="index === listbox.activeIndex.value"
                  >
                    {{ row.label }}
                  </slot>
                  <template v-else>{{ row.label }}</template>
                </span>
                <span
                  v-if="isRowSelected(row)"
                  :class="selectIndicatorStyles({ size })"
                >
                  <mt-icon name="check" class="size-full" />
                </span>
              </li>
            </ul>
            <p
              v-if="props.loading"
              role="status"
              :class="selectMessageStyles({ size })"
            >
              {{ t.loading }}
            </p>
            <p
              v-else-if="rows.length === 0"
              role="status"
              :class="selectMessageStyles({ size })"
            >
              <slot name="empty" :search>{{ t.noResults }}</slot>
            </p>
          </div>
        </transition>
      </teleport>
    </client-only>
  </div>
</template>

<script setup lang="ts" generic="M extends boolean = false">
  import { MtBadge } from "../Badge";
  import { MtFieldMessage } from "../Field";
  import { fieldControlStyles } from "../Field/Field.styles";
  import { MtIcon } from "../Icon";
  import { MtLabel } from "../Label";
  import { getOptionValue } from "../Select/composables";
  import {
    selectChipLabelStyles,
    selectChipRemoveStyles,
    selectChipStyles,
    selectClearStyles,
    selectContentStyles,
    selectContentTransition,
    selectIconStyles,
    selectIndicatorStyles,
    selectListStyles,
    selectMessageStyles,
    selectOptionLabelStyles,
    selectOptionStyles,
    selectRootStyles,
  } from "../Select/Select.styles";
  import {
    formatMessage,
    useDismissableLayer,
    useFilter,
    useFormField,
    useForwardedAttrs,
    useListbox,
    useListSelection,
    useMessages,
    usePosition,
    useShouldReduceMotion,
  } from "~/composables";
  import { COMBOBOX_MESSAGES } from "./Combobox.messages";
  import type {
    MtComboboxEmits,
    MtComboboxOption,
    MtComboboxProps,
    MtComboboxRow,
    MtComboboxSlots,
    MtComboboxValue,
  } from "./Combobox.types";
  import {
    comboboxControlStyles,
    comboboxInputStyles,
    comboboxToggleStyles,
    comboboxTrailingStyles,
    comboboxValueStyles,
  } from "./Combobox.styles";

  const CREATE_KEY = "\u0000create";

  const props = withDefaults(defineProps<MtComboboxProps<M>>(), {
    filter: true,
    deselectable: true,
  });

  const emits = defineEmits<MtComboboxEmits<M>>();

  defineSlots<MtComboboxSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<MtComboboxValue<M>>();

  const open = defineModel<boolean>("open", { default: false });

  const search = defineModel<string>("search", { default: "" });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("combobox", COMBOBOX_MESSAGES, () => ({
    noResults: props.emptyText,
    create: props.createText,
    loading: props.loadingText,
  }));

  const shouldReduceMotion = useShouldReduceMotion();

  const { contains, normalize } = useFilter();

  const anchorRef = useTemplateRef<HTMLElement>("anchor");
  const inputRef = useTemplateRef<HTMLInputElement>("input");
  const listRef = useTemplateRef<HTMLElement>("list");

  const labelId = useId();
  const listId = useId();
  const messageId = useId();

  const isDirty = ref(false);

  const isMultiple = computed(() => props.multiple === true);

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

  const size = computed(() => props.size ?? fieldSize.value ?? "md");

  const visualStatus = computed(() => {
    if (disabled.value) return "default";
    if (invalid.value) return "error";
    if (props.status === "valid") return "valid";

    return "default";
  });

  const ariaLabel = computed(
    () => attrs.value["aria-label"] as string | undefined,
  );

  const labelledBy = computed(
    () =>
      (props.label ? labelId : fieldLabelId.value) ??
      (attrs.value["aria-labelledby"] as string | undefined),
  );

  const inputAttrs = computed(() => ({
    ...attrs.value,
    ...ariaAttrs.value,
  }));

  const currentValue = computed(() => model.value ?? props.defaultValue);

  const selection = useListSelection({
    value: currentValue,
    setValue: (value) => {
      model.value = value as MtComboboxValue<M>;
    },
    multiple: isMultiple,
    max: () => props.max,
    deselectable: () => props.deselectable,
    onChange: (value) => emits("change", value as MtComboboxValue<M>),
  });

  const selectedValues = selection.selectedValues;

  const findOption = (value: string) =>
    props.options.find((option) => getOptionValue(option) === value);

  const findOptionByLabel = (label: string) => {
    const target = normalize(label);

    return props.options.find((option) => normalize(option.label) === target);
  };

  const knownOptions = new Map<string, MtComboboxOption>();

  watchEffect(() => {
    props.options.forEach((option) => {
      knownOptions.set(getOptionValue(option), option);
    });
  });

  const selectedOptions = computed<MtComboboxOption[]>(() =>
    selectedValues.value.map(
      (value) =>
        findOption(value) ?? knownOptions.get(value) ?? { label: value, value },
    ),
  );

  const selectedLabel = computed(() =>
    isMultiple.value ? "" : (selectedOptions.value[0]?.label ?? ""),
  );

  const showPlaceholder = computed(
    () => !isMultiple.value || selectedValues.value.length === 0,
  );

  const canRemove = computed(
    () => selectedValues.value.length > selection.minSelected.value,
  );

  const showClear = computed(() => {
    if (disabled.value) return false;

    return (
      selection.canClear.value || (isMultiple.value && search.value !== "")
    );
  });

  const query = computed(() => {
    const isShowingSelection =
      !isMultiple.value &&
      !isDirty.value &&
      search.value === selectedLabel.value;

    return isShowingSelection ? "" : search.value.trim();
  });

  const matchesQuery = (option: MtComboboxOption) => {
    if (!query.value || props.filter === false) return true;
    if (typeof props.filter === "function") {
      return props.filter(option, query.value);
    }

    return contains(option.label, query.value);
  };

  const canCreate = computed(() => {
    const value = query.value;

    if (!props.creatable || !value) return false;
    if (selection.isSelected(value) || selection.isBlocked([value])) {
      return false;
    }

    return !findOption(value) && !findOptionByLabel(value);
  });

  const rows = computed<MtComboboxRow[]>(() => {
    const list: MtComboboxRow[] = props.options
      .filter(matchesQuery)
      .map((option) => ({
        key: getOptionValue(option),
        value: getOptionValue(option),
        label: option.label,
        option,
        disabled: Boolean(option.disabled),
      }));

    if (canCreate.value) {
      list.push({
        key: CREATE_KEY,
        value: query.value,
        label: formatMessage(t.value.create, { value: query.value }),
        option: { label: query.value, value: query.value },
        disabled: false,
        create: true,
      });
    }

    return list;
  });

  const isRowSelected = (row: MtComboboxRow) =>
    !row.create && selection.isSelected(row.value);

  const isRowDisabled = (row: MtComboboxRow) =>
    row.disabled || selection.isBlocked([row.value]);

  const listbox = useListbox({
    items: rows,
    getKey: (row) => row.key,
    getText: (row) => row.label,
    isDisabled: isRowDisabled,
    container: listRef,
  });

  const {
    styles: dropdownStyles,
    refElement: contentRef,
    side,
    isTop,
    isPositioned,
  } = usePosition({
    trigger: anchorRef,
    open,
    align: "start",
    gap: 4,
    matchMinWidth: true,
    fitHeight: true,
  });

  const focusInput = () => inputRef.value?.focus();

  const syncText = () => {
    search.value = isMultiple.value ? "" : selectedLabel.value;
    isDirty.value = false;
  };

  const highlightSelected = () => {
    const index = rows.value.findIndex(isRowSelected);

    if (index === -1) listbox.highlightFirst();
    else listbox.setActiveIndex(index);
  };

  const openList = (highlight: () => void = highlightSelected) => {
    if (disabled.value) return;

    open.value = true;
    highlight();
  };

  const closeList = () => {
    open.value = false;
  };

  const create = (value: string) => {
    emits("create", value);
    selection.select(value);
  };

  const activateRow = (row: MtComboboxRow) => {
    if (isRowDisabled(row)) return;

    if (row.create) create(row.value);
    else selection.select(row.value);

    syncText();

    if (!isMultiple.value) closeList();
  };

  const commitText = () => {
    if (!isDirty.value) return;

    const text = search.value.trim();

    if (!isMultiple.value && !text) {
      selection.clear();
    } else if (!isMultiple.value) {
      const match = findOptionByLabel(text);

      if (match && !match.disabled) selection.select(getOptionValue(match));
      else if (props.creatable && !findOption(text)) create(text);
    }

    syncText();
  };

  watch(
    selectedLabel,
    () => {
      if (!isDirty.value) syncText();
    },
    { immediate: true },
  );

  watch(
    () => rows.value.map((row) => row.key).join("\n"),
    () => {
      const isActiveGone = listbox.activeIndex.value === -1;

      if (open.value && isActiveGone && query.value) listbox.highlightFirst();
    },
  );

  watch(open, (isOpen) => {
    if (!isOpen) listbox.setActiveKey(undefined);
  });

  watch(
    () => open.value && isPositioned.value,
    (ready) => {
      if (ready) listbox.scrollActiveIntoView();
    },
    { flush: "post" },
  );

  watch(disabled, (isDisabled) => {
    if (isDisabled) closeList();
  });

  useDismissableLayer({
    enabled: open,
    isTop,
    elements: () => [anchorRef.value, contentRef.value],
    onEscape: () => {
      if (!isMultiple.value) syncText();

      closeList();
    },
    onPointerDownOutside: closeList,
  });

  const onInput = (event: Event) => {
    search.value = (event.target as HTMLInputElement).value;
    isDirty.value = true;

    openList(listbox.highlightFirst);
  };

  const handleOpenKeydown = (event: KeyboardEvent) => {
    const { key } = event;

    if (key === "ArrowUp" && event.altKey) {
      event.preventDefault();
      closeList();
      return;
    }

    if (listbox.onKeydown(event, { homeEnd: false })) return;

    if (key === "Enter") {
      event.preventDefault();

      const row = listbox.activeItem.value;

      if (row) {
        activateRow(row);
        return;
      }

      commitText();
      closeList();
      return;
    }

    if (key === "Tab") closeList();
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (disabled.value || event.isComposing) return;

    const { key } = event;
    const isCaretAtStart =
      inputRef.value?.selectionStart === 0 && inputRef.value.selectionEnd === 0;

    if (key === "Backspace" && isMultiple.value && isCaretAtStart) {
      if (!event.repeat && selection.removeLast()) event.preventDefault();
      return;
    }

    if (open.value) {
      handleOpenKeydown(event);
      return;
    }

    if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();

      if (event.altKey) openList(() => undefined);
      else if (key === "ArrowDown") openList();
      else openList(listbox.highlightLast);
    }
  };

  const onFocus = () => {
    if (props.openOnFocus) openList();
  };

  const onBlur = () => {
    commitText();
    closeList();
  };

  const onControlClick = (event: MouseEvent) => {
    const isButton = (event.target as HTMLElement).closest("button");

    if (!isButton && !open.value) openList();
  };

  let wasOpenOnPress: boolean | undefined;

  const onToggleMousedown = () => {
    wasOpenOnPress = open.value;
  };

  const onToggleClick = () => {
    const wasOpen = wasOpenOnPress ?? open.value;

    wasOpenOnPress = undefined;
    focusInput();

    if (wasOpen) closeList();
    else openList();
  };

  const onControlMousedown = (event: MouseEvent) => {
    if (event.target === inputRef.value || disabled.value) return;

    event.preventDefault();
    focusInput();
  };

  const onRowPointerMove = (index: number) => {
    const row = rows.value[index];

    if (!row || isRowDisabled(row)) return;
    if (listbox.activeIndex.value !== index) listbox.setActiveIndex(index);
  };

  const onRemoveClick = (value: string) => {
    selection.remove(value);
    focusInput();
  };

  const onClearClick = () => {
    selection.clear();
    syncText();
    focusInput();
  };

  onMounted(() => {
    if (props.autoFocus) focusInput();
  });

  defineExpose({
    focus: focusInput,
    open: () => openList(),
    close: closeList,
    el: inputRef,
  });
</script>
