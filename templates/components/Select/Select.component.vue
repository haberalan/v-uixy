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
          selectBoxStyles({ size, disabled }),
        )
      "
    >
      <button
        ref="trigger"
        v-bind="triggerAttrs"
        type="button"
        role="combobox"
        data-slot="control"
        :aria-expanded="open"
        :aria-haspopup="props.tree ? 'tree' : 'listbox'"
        :aria-controls="open ? listId : undefined"
        :aria-activedescendant="
          open && !props.search ? listbox.activeId.value : undefined
        "
        :disabled
        :class="selectTriggerStyles()"
        @click="onTriggerClick"
        @keydown="onTriggerKeydown"
        @keyup.space.prevent
      >
        <span class="sr-only">{{ displayText }}</span>
      </button>
      <div
        v-if="isMultiple && selectedOptions.length"
        :aria-disabled="disabled || undefined"
        :class="selectChipListStyles()"
      >
        <slot name="value" :selected="selectedOptions">
          <mt-badge
            v-for="option in selectedOptions"
            :key="getOptionValue(option)"
            variant="outline"
            size="sm"
            :disabled
            :class="selectChipStyles()"
          >
            <span aria-hidden="true" :class="selectChipLabelStyles()">
              {{ option.label }}
            </span>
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
        </slot>
      </div>
      <span
        v-else
        aria-hidden="true"
        :aria-disabled="disabled || undefined"
        :class="selectValueStyles({ placeholder: !hasValue })"
      >
        <slot name="value" :selected="selectedOptions">
          {{ displayText }}
        </slot>
      </span>
      <span :class="selectTrailingStyles()">
        <span
          v-if="selection.hasMax.value"
          aria-hidden="true"
          :class="selectCounterStyles({ full: selection.isAtMax.value, size })"
        >
          {{ selectedValues.length }}/{{ props.max }}
        </span>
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
        <mt-icon
          name="chevron-down"
          :class="selectIconStyles({ open, size })"
        />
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
            @mousedown="onContentMousedown"
          >
            <div v-if="props.search" :class="selectSearchStyles()">
              <mt-input
                ref="searchInput"
                :model-value="searchText"
                type="text"
                role="combobox"
                autocomplete="off"
                aria-autocomplete="list"
                aria-expanded="true"
                :aria-controls="listId"
                :aria-activedescendant="listbox.activeId.value"
                :aria-label="t.searchLabel"
                :placeholder="t.searchPlaceholder"
                icon="search"
                icon-position="right"
                :size
                @update:model-value="onSearchInput"
                @keydown="onSearchKeydown"
              />
            </div>
            <ul
              :id="listId"
              ref="list"
              :role="props.tree ? 'tree' : 'listbox'"
              :aria-labelledby="labelledBy"
              :aria-label="labelledBy ? undefined : ariaLabel"
              :aria-multiselectable="isMultiple || undefined"
              :hidden="navRows.length === 0"
              :class="selectListStyles()"
            >
              <template v-if="props.tree">
                <select-tree-item
                  v-for="(row, index) in navRows"
                  :id="listbox.getOptionId(index)"
                  :key="row.key"
                  :row
                  :size
                  :state="getRowState(row)"
                  :active="index === listbox.activeIndex.value"
                  :disabled="isRowDisabled(row)"
                  :selectable="isRowSelectable(row)"
                  :multiple="isMultiple"
                  @pointermove="onRowPointerMove(index)"
                  @select="activateRow(row)"
                  @toggle="toggleExpanded(row.value)"
                >
                  <slot
                    v-if="!row.create"
                    name="option"
                    :option="row.option"
                    :selected="getRowState(row) === 'checked'"
                    :active="index === listbox.activeIndex.value"
                  >
                    {{ row.label }}
                  </slot>
                  <template v-else>{{ row.label }}</template>
                </select-tree-item>
              </template>
              <template v-else>
                <li
                  v-for="(row, index) in navRows"
                  :id="listbox.getOptionId(index)"
                  :key="row.key"
                  role="option"
                  :aria-selected="getRowState(row) === 'checked'"
                  :aria-disabled="isRowDisabled(row) || undefined"
                  :data-highlighted="
                    index === listbox.activeIndex.value || undefined
                  "
                  :data-disabled="isRowDisabled(row) || undefined"
                  :data-state="getRowState(row)"
                  :class="
                    selectOptionStyles({
                      size,
                      selected: getRowState(row) === 'checked',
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
                      :selected="getRowState(row) === 'checked'"
                      :active="index === listbox.activeIndex.value"
                    >
                      {{ row.label }}
                    </slot>
                    <template v-else>{{ row.label }}</template>
                  </span>
                  <span
                    v-if="getRowState(row) === 'checked'"
                    :class="selectIndicatorStyles({ size })"
                  >
                    <mt-icon name="check" class="size-full" />
                  </span>
                </li>
              </template>
            </ul>
            <p
              v-if="navRows.length === 0"
              role="status"
              :class="selectMessageStyles({ size })"
            >
              <slot name="empty" :search="searchText">{{ t.noResults }}</slot>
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
  import { MtInput, type MtInputExposed } from "../Input";
  import { MtLabel } from "../Label";
  import {
    formatMessage,
    getTabbables,
    provideFieldContext,
    useDismissableLayer,
    useFilter,
    useFormField,
    useForwardedAttrs,
    useListbox,
    useListSelection,
    useLocale,
    useMessages,
    usePosition,
    useShouldReduceMotion,
  } from "~/composables";
  import SelectTreeItem from "./SelectTreeItem.component.vue";
  import { getOptionValue, useSelectOptions } from "./composables";
  import { SELECT_MESSAGES } from "./Select.messages";
  import type {
    MtSelectEmits,
    MtSelectOptionType,
    MtSelectProps,
    MtSelectRow,
    MtSelectRowState,
    MtSelectSlots,
    MtSelectValue,
  } from "./Select.types";
  import {
    selectBoxStyles,
    selectChipLabelStyles,
    selectChipListStyles,
    selectChipRemoveStyles,
    selectChipStyles,
    selectClearStyles,
    selectContentStyles,
    selectContentTransition,
    selectCounterStyles,
    selectIconStyles,
    selectIndicatorStyles,
    selectListStyles,
    selectMessageStyles,
    selectOptionLabelStyles,
    selectOptionStyles,
    selectRootStyles,
    selectSearchStyles,
    selectTrailingStyles,
    selectTriggerStyles,
    selectValueStyles,
  } from "./Select.styles";

  const CREATE_KEY = "\u0000create";

  const props = withDefaults(defineProps<MtSelectProps<M>>(), {
    deselectable: true,
    maxBehavior: "block",
  });

  const emits = defineEmits<MtSelectEmits<M>>();

  defineSlots<MtSelectSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<MtSelectValue<M>>();

  const open = defineModel<boolean>("open", { default: false });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("select", SELECT_MESSAGES, () => ({
    searchPlaceholder: props.searchPlaceholder,
    noResults: props.emptyText,
    create: props.createText,
  }));

  const shouldReduceMotion = useShouldReduceMotion();

  const { dir } = useLocale();

  const { normalize, contains } = useFilter();

  const anchorRef = useTemplateRef<HTMLElement>("anchor");
  const triggerRef = useTemplateRef<HTMLButtonElement>("trigger");
  const listRef = useTemplateRef<HTMLElement>("list");
  const searchInputRef = useTemplateRef<MtInputExposed>("searchInput");

  const labelId = useId();
  const listId = useId();
  const messageId = useId();

  const searchText = ref("");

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
    id: () => props.id,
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

  const ariaLabel = computed(
    () => attrs.value["aria-label"] as string | undefined,
  );

  const labelledBy = computed(
    () =>
      (props.label ? labelId : fieldLabelId.value) ??
      (attrs.value["aria-labelledby"] as string | undefined),
  );

  const triggerAttrs = computed(() => ({
    ...attrs.value,
    ...ariaAttrs.value,
    "aria-labelledby": labelledBy.value,
  }));

  const currentValue = computed(() => model.value ?? props.defaultValue);

  const selection = useListSelection({
    value: currentValue,
    setValue: (value) => {
      model.value = value as MtSelectValue<M>;
    },
    multiple: isMultiple,
    min: () => props.min,
    max: () => props.max,
    maxBehavior: () => props.maxBehavior,
    deselectable: () => props.deselectable,
    onChange: (value) => emits("change", value as MtSelectValue<M>),
  });

  const selectedValues = selection.selectedValues;

  const {
    rows,
    findOption,
    getEnabledLeaves,
    getAncestors,
    hasOptionLabel,
    setExpanded,
    toggleExpanded,
    resetExpanded,
  } = useSelectOptions({
    options: () => props.options,
    tree: () => props.tree,
    query: searchText,
  });

  const selectedOptions = computed<MtSelectOptionType[]>(() =>
    selectedValues.value.map(
      (value) => findOption(value) ?? { label: value, value },
    ),
  );

  const hasValue = computed(() => selectedValues.value.length > 0);

  const displayText = computed(() =>
    hasValue.value
      ? selectedOptions.value.map((option) => option.label).join(", ")
      : (props.placeholder ?? ""),
  );

  const canRemove = computed(
    () => selectedValues.value.length > selection.minSelected.value,
  );

  const showClear = computed(
    () => !isMultiple.value && selection.canClear.value && !disabled.value,
  );

  const trimmedSearch = computed(() => searchText.value.trim());

  const canCreate = computed(() => {
    const value = trimmedSearch.value;

    if (!props.allowCustom || !props.search || !value) return false;
    if (selection.isSelected(value) || selection.isBlocked([value])) {
      return false;
    }

    return !findOption(value) && !hasOptionLabel(value, normalize);
  });

  const navRows = computed<MtSelectRow[]>(() => {
    if (!canCreate.value) return rows.value;

    const value = trimmedSearch.value;

    const createRow: MtSelectRow = {
      key: CREATE_KEY,
      value,
      label: formatMessage(t.value.create, { value }),
      option: { label: value, value },
      depth: 0,
      hasChildren: false,
      expanded: false,
      disabled: false,
      setSize: 1,
      posInSet: 1,
      create: true,
    };

    return [...rows.value, createRow];
  });

  const isParentInMultiTree = (row: MtSelectRow) =>
    Boolean(props.tree) && isMultiple.value && row.hasChildren;

  const getRowValues = (row: MtSelectRow) =>
    isParentInMultiTree(row) ? getEnabledLeaves(row.value) : [row.value];

  const isRowSelectable = (row: MtSelectRow) =>
    !(props.tree && props.leafOnly && !isMultiple.value && row.hasChildren);

  const isRowDisabled = (row: MtSelectRow) => {
    if (row.disabled) return true;
    if (!isRowSelectable(row)) return false;

    const values = getRowValues(row);

    return values.length === 0 || selection.isBlocked(values);
  };

  const isRowSkipped = (row: MtSelectRow) =>
    row.disabled || (!row.hasChildren && isRowDisabled(row));

  const getRowState = (row: MtSelectRow): MtSelectRowState => {
    if (row.create) return "unchecked";

    if (!isParentInMultiTree(row)) {
      return selection.isSelected(row.value) ? "checked" : "unchecked";
    }

    const leaves = getEnabledLeaves(row.value);
    const selectedCount = leaves.filter(selection.isSelected).length;

    if (selectedCount === 0) return "unchecked";

    return selectedCount === leaves.length ? "checked" : "mixed";
  };

  const listbox = useListbox({
    items: navRows,
    getKey: (row) => row.key,
    getText: (row) => row.label,
    isDisabled: isRowSkipped,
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

  let restoreFocusOnClose = true;
  let pendingOpenAction: (() => void) | undefined;

  const focusTrigger = () => triggerRef.value?.focus();

  const setOpen = (value: boolean, restoreFocus = true) => {
    restoreFocusOnClose = restoreFocus;
    open.value = value;
  };

  const highlightSelected = () => {
    const index = navRows.value.findIndex(
      (row) => getRowState(row) === "checked",
    );

    if (index === -1) listbox.highlightFirst();
    else listbox.setActiveIndex(index);
  };

  const highlightMatch = () => {
    const index = navRows.value.findIndex(
      (row) => !isRowSkipped(row) && contains(row.label, searchText.value),
    );

    if (index === -1) listbox.highlightFirst();
    else listbox.setActiveIndex(index);
  };

  const openWith = (action: () => void) => {
    if (disabled.value) return;

    if (open.value) {
      action();
      return;
    }

    pendingOpenAction = action;
    setOpen(true);
  };

  const prepareOpen = () => {
    const firstSelected = selectedValues.value[0];
    const expandSelection = props.tree && !isMultiple.value && firstSelected;

    resetExpanded(expandSelection ? getAncestors(firstSelected) : []);
  };

  const resetAfterClose = () => {
    searchText.value = "";
    listbox.setActiveKey(undefined);
    resetExpanded();
  };

  watch(open, (isOpen) => {
    if (isOpen) {
      prepareOpen();
      (pendingOpenAction ?? highlightSelected)();
      pendingOpenAction = undefined;
      return;
    }

    if (
      restoreFocusOnClose &&
      contentRef.value?.contains(document.activeElement)
    ) {
      focusTrigger();
    }

    restoreFocusOnClose = true;
    resetAfterClose();
  });

  watch(
    () => open.value && isPositioned.value,
    (ready) => {
      if (!ready) return;

      listbox.scrollActiveIntoView();
      if (props.search) searchInputRef.value?.focus();
    },
    { flush: "post" },
  );

  watch(disabled, (isDisabled) => {
    if (isDisabled && open.value) setOpen(false, false);
  });

  const getLabelElement = () =>
    labelledBy.value ? document.getElementById(labelledBy.value) : null;

  useDismissableLayer({
    enabled: open,
    isTop,
    elements: () => [anchorRef.value, contentRef.value, getLabelElement()],
    onEscape: () => setOpen(false),
    onPointerDownOutside: () => setOpen(false, false),
  });

  const activateRow = (row: MtSelectRow) => {
    if (isRowDisabled(row)) return;

    if (!isRowSelectable(row)) {
      toggleExpanded(row.value);
      return;
    }

    if (isParentInMultiTree(row)) selection.toggleMany(getRowValues(row));
    else selection.select(row.value);

    if (props.clearSearchOnSelect || row.create) searchText.value = "";
    if (!isMultiple.value) setOpen(false);
  };

  const focusAfterTrigger = () => {
    const trigger = triggerRef.value;
    const content = contentRef.value;

    if (!trigger) return;

    const tabbables = getTabbables(document.body).filter(
      (el) => !content?.contains(el),
    );
    const next = tabbables[tabbables.indexOf(trigger) + 1];

    (next ?? trigger).focus();
  };

  const handleTab = (event: KeyboardEvent, fromSearch: boolean) => {
    setOpen(false, false);

    if (!fromSearch) return;

    event.preventDefault();

    if (event.shiftKey) focusTrigger();
    else focusAfterTrigger();
  };

  const isCaretAt = (event: KeyboardEvent, edge: "start" | "end") => {
    const input = event.target;

    if (!(input instanceof HTMLInputElement)) return true;

    const position = edge === "start" ? 0 : input.value.length;

    return input.selectionStart === position && input.selectionEnd === position;
  };

  const handleTreeKey = (event: KeyboardEvent): boolean => {
    const row = listbox.activeItem.value;

    if (!props.tree || !row || row.create) return false;
    if (event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) {
      return false;
    }

    const expandKey = dir.value === "rtl" ? "ArrowLeft" : "ArrowRight";
    const collapseKey = dir.value === "rtl" ? "ArrowRight" : "ArrowLeft";

    if (event.key === expandKey && row.hasChildren && isCaretAt(event, "end")) {
      event.preventDefault();

      if (row.expanded) listbox.highlightNext();
      else setExpanded(row.value, true);

      return true;
    }

    if (event.key !== collapseKey || !isCaretAt(event, "start")) return false;

    if (row.hasChildren && row.expanded) {
      event.preventDefault();
      setExpanded(row.value, false);

      return true;
    }

    if (row.parent !== undefined) {
      event.preventDefault();
      listbox.setActiveKey(row.parent);

      return true;
    }

    return false;
  };

  const handleOpenKeydown = (event: KeyboardEvent, fromSearch: boolean) => {
    const { key } = event;

    if (key === "Tab") {
      handleTab(event, fromSearch);
      return;
    }

    if (key === "ArrowUp" && event.altKey) {
      event.preventDefault();

      const row = listbox.activeItem.value;

      if (row && !isMultiple.value && isRowSelectable(row)) activateRow(row);

      setOpen(false);
      return;
    }

    if (handleTreeKey(event)) return;

    const navigated = listbox.onKeydown(event, {
      homeEnd: !fromSearch,
      typeahead: !fromSearch,
    });

    if (navigated) return;

    if (key === "Enter" || (key === " " && !fromSearch)) {
      event.preventDefault();

      const row = listbox.activeItem.value;

      if (row) activateRow(row);

      return;
    }

    const canRemoveLast =
      isMultiple.value && (!fromSearch || searchText.value === "");

    if (key === "Backspace" && canRemoveLast) {
      event.preventDefault();
      if (event.repeat) return;

      selection.removeLast();
    }
  };

  const handleClosedKeydown = (event: KeyboardEvent) => {
    const { key } = event;

    const openActions: Record<string, () => void> = {
      ArrowDown: highlightSelected,
      ArrowUp: highlightSelected,
      Enter: highlightSelected,
      " ": highlightSelected,
      Home: listbox.highlightFirst,
      End: listbox.highlightLast,
    };

    const action = openActions[key];

    if (action) {
      event.preventDefault();
      openWith(action);
      return;
    }

    if ((key === "Backspace" || key === "Delete") && isMultiple.value) {
      event.preventDefault();
      if (!event.repeat) selection.removeLast();
      return;
    }

    if (!listbox.isTypeaheadKey(event)) return;

    event.preventDefault();

    if (props.search) {
      openWith(() => {
        searchText.value = key;
        highlightMatch();
      });
      return;
    }

    openWith(() => {
      highlightSelected();
      listbox.typeahead(key);
    });
  };

  const onTriggerKeydown = (event: KeyboardEvent) => {
    if (disabled.value || event.isComposing) return;

    if (!open.value) handleClosedKeydown(event);
    else if (!props.search) handleOpenKeydown(event, false);
  };

  const onSearchInput = (value: string | number | undefined) => {
    searchText.value = String(value ?? "");
    highlightMatch();
  };

  const onSearchKeydown = (event: KeyboardEvent) => {
    if (event.isComposing) return;

    handleOpenKeydown(event, true);
  };

  const onTriggerClick = () => {
    if (disabled.value) return;

    focusTrigger();

    if (open.value) setOpen(false);
    else openWith(highlightSelected);
  };

  const onRowPointerMove = (index: number) => {
    const row = navRows.value[index];

    if (!row || isRowSkipped(row)) return;
    if (listbox.activeIndex.value !== index) listbox.setActiveIndex(index);
  };

  const onContentMousedown = (event: MouseEvent) => {
    const target = event.target as HTMLElement;

    if (!target.closest("input")) event.preventDefault();
  };

  const onRemoveClick = (value: string) => {
    selection.remove(value);
    focusTrigger();
  };

  const onClearClick = () => {
    selection.clear();
    focusTrigger();
  };

  onMounted(() => {
    if (props.autoFocus) focusTrigger();

    if (props.defaultOpen) {
      openWith(highlightSelected);
    } else if (open.value) {
      prepareOpen();
      highlightSelected();
    }
  });

  defineExpose({
    focus: focusTrigger,
    open: () => openWith(highlightSelected),
    close: () => setOpen(false),
    el: triggerRef,
  });
</script>
