import {
  onWatcherCleanup,
  watch,
  computed,
  ref,
  onUnmounted,
  type Ref,
} from "vue";
import type { UixySelectOptionType, UixySelectProps } from "../Select.types";

const normalizeForSearch = (str: string): string =>
  str.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

const getValue = (option: UixySelectOptionType): string =>
  option.value ?? option.label;

const collectLeafValues = (option: UixySelectOptionType): string[] => {
  if (!option.children?.length) return [getValue(option)];

  return option.children.flatMap(collectLeafValues);
};

const findInTree = (
  options: UixySelectOptionType[],
  value: string,
): UixySelectOptionType | null => {
  for (const option of options) {
    if (getValue(option) === value) return option;

    if (option.children?.length) {
      const found = findInTree(option.children, value);

      if (found) return found;
    }
  }

  return null;
};

const isNotNull = (
  option: UixySelectOptionType | null,
): option is UixySelectOptionType => option !== null;

export const useSelect = <T extends string | string[]>(
  props: UixySelectProps,
  model: Ref<T>,
  emit: (event: "change", v: string) => void,
  dropdownRef?: Ref<HTMLElement | undefined>,
) => {
  const open = ref(false);
  const search = ref("");
  const refOptions = ref<HTMLDivElement>();
  const lastScrollAt = ref(0);
  const expandedItems = ref<string[]>([]);

  const selectedValues = computed<string[]>(() =>
    Array.isArray(model.value) ? (model.value as string[]) : [],
  );

  const filterTreeOptions = (
    items: UixySelectOptionType[],
    searchTerm: string,
  ): UixySelectOptionType[] => {
    if (!searchTerm) return items;

    const normalizedSearch = normalizeForSearch(searchTerm);

    const filterNode = (
      node: UixySelectOptionType,
    ): UixySelectOptionType | null => {
      const matches = normalizeForSearch(node.label).includes(normalizedSearch);
      const filteredChildren = (node.children ?? [])
        .map(filterNode)
        .filter(isNotNull);

      if (!matches && filteredChildren.length === 0) return null;

      return { ...node, children: filteredChildren };
    };

    return items.map(filterNode).filter(isNotNull);
  };

  const filteredOptions = computed(() => {
    const options = props.options ?? [];

    if (props.tree) return filterTreeOptions(options, search.value);

    const normalizedSearch = normalizeForSearch(search.value);

    return options.filter((option) =>
      normalizeForSearch(option.label).includes(normalizedSearch),
    );
  });

  const collectParentsWithMatchingDescendants = (
    items: UixySelectOptionType[],
    searchTerm: string,
  ): string[] => {
    if (!searchTerm) return [];

    const lowerSearch = searchTerm.toLowerCase();
    const parentsToExpand: string[] = [];

    const checkNode = (node: UixySelectOptionType): boolean => {
      const nodeMatches = node.label.toLowerCase().includes(lowerSearch);
      let hasMatchingDescendant = false;

      for (const child of node.children ?? []) {
        if (checkNode(child)) hasMatchingDescendant = true;
      }

      if (hasMatchingDescendant) parentsToExpand.push(getValue(node));

      return nodeMatches || hasMatchingDescendant;
    };

    for (const item of items) checkNode(item);

    return parentsToExpand;
  };

  const effectiveExpandedItems = computed(() => {
    if (!search.value) return expandedItems.value;

    const autoExpanded = collectParentsWithMatchingDescendants(
      props.options,
      search.value,
    );

    return Array.from(new Set([...expandedItems.value, ...autoExpanded]));
  });

  const toggleExpand = (value: string) => {
    const index = expandedItems.value.indexOf(value);

    if (index >= 0) {
      expandedItems.value.splice(index, 1);
    } else {
      expandedItems.value.push(value);
    }
  };

  const isSelected = (option: UixySelectOptionType): boolean => {
    if (props.tree && props.multiple && option.children?.length) {
      const leaves = collectLeafValues(option);

      return (
        leaves.length > 0 &&
        leaves.every((leaf) => selectedValues.value.includes(leaf))
      );
    }

    const value = getValue(option);

    if (Array.isArray(model.value)) return selectedValues.value.includes(value);

    return (model.value as string) === value;
  };

  const isPartiallySelected = (option: UixySelectOptionType): boolean => {
    if (!props.tree || !props.multiple || !option.children?.length) {
      return false;
    }

    const leaves = collectLeafValues(option);
    const selectedCount = leaves.filter((leaf) =>
      selectedValues.value.includes(leaf),
    ).length;

    return selectedCount > 0 && selectedCount < leaves.length;
  };

  const minSelected = computed(() => {
    if (!props.multiple) return props.deselectable ? 0 : 1;

    const min = Math.max(props.min ?? 0, 0);

    return props.deselectable ? min : Math.max(min, 1);
  });

  const hasMax = computed(
    () => !!props.multiple && typeof props.max === "number",
  );

  const isAtMax = computed(
    () => hasMax.value && selectedValues.value.length >= props.max!,
  );

  const canReplace = computed(
    () => props.maxBehavior === "replace" && props.max !== 0,
  );

  const isBlocked = (option: UixySelectOptionType): boolean => {
    if (!hasMax.value || canReplace.value || isSelected(option)) return false;

    const prev = selectedValues.value;
    const values =
      props.tree && option.children?.length
        ? collectLeafValues(option)
        : [getValue(option)];
    const added = values.filter((v) => !prev.includes(v)).length;

    return prev.length + added > props.max!;
  };

  const setMultiValues = (next: string[]) => {
    (model.value as string[]) = next;
  };

  const toggleMultiValue = (v: string): boolean => {
    const prev = selectedValues.value;

    if (prev.includes(v)) {
      if (prev.length <= minSelected.value) return false;

      setMultiValues(prev.filter((item) => item !== v));

      return true;
    }

    if (hasMax.value && prev.length >= props.max!) {
      if (!canReplace.value) return false;

      setMultiValues([...prev.slice(prev.length - props.max! + 1), v]);

      return true;
    }

    setMultiValues([...prev, v]);

    return true;
  };

  const cascadeMultiTree = (option: UixySelectOptionType): boolean => {
    const leaves = collectLeafValues(option);
    const prev = selectedValues.value;
    const allSelected = leaves.every((leaf) => prev.includes(leaf));

    if (allSelected) {
      const next = prev.filter((v) => !leaves.includes(v));

      if (next.length < minSelected.value) return false;

      setMultiValues(next);

      return true;
    }

    const merged = Array.from(new Set([...prev, ...leaves]));

    if (hasMax.value && merged.length > props.max!) {
      if (!canReplace.value) return false;

      setMultiValues(merged.slice(merged.length - props.max!));

      return true;
    }

    setMultiValues(merged);

    return true;
  };

  const applyChange = (v: string): boolean => {
    if (!props.multiple) {
      (model.value as string) = v;

      return true;
    }

    if (props.tree) {
      const node = findInTree(props.options, v);

      if (node?.children?.length) return cascadeMultiTree(node);
    }

    return toggleMultiValue(v);
  };

  const handleClick = (value: string) => {
    if (!applyChange(value)) return;

    emit("change", value);

    if (props.clearSearchOnSelect) search.value = "";
    if (!props.multiple) open.value = false;
  };

  const handleClickSelectedOption = (item: string) => {
    if (!applyChange(item)) return;

    emit("change", item);
  };

  const handleDeselect = () => {
    if (minSelected.value > 0) return;

    (model.value as string) = "";
  };

  const getLabel = (value: string): string => {
    if (!value) return "";

    return findInTree(props.options, value)?.label ?? value;
  };

  const customAddVisible = computed(() => {
    if (!props.allowCustom || !search.value) return false;
    if (isAtMax.value && !canReplace.value) return false;

    const lowerSearch = search.value.toLowerCase();

    return !filteredOptions.value.some(
      (option) => option.label.toLowerCase() === lowerSearch,
    );
  });

  const handleCustomAdd = () => {
    handleClick(search.value);
  };

  const handleOpen = (e?: MouseEvent) => {
    const isBadgeClick =
      !!e && "badge" in (e.target as HTMLDivElement).dataset;

    if (props.disabled || isBadgeClick) return;

    open.value = !open.value;
  };

  const handleKeydownSelect = (e: KeyboardEvent) => {
    if (e.key === "Tab") return;

    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();

      open.value = !open.value;
    }
  };

  const getFocusableOptions = (): HTMLElement[] => {
    const container = dropdownRef?.value ?? refOptions.value;

    if (!container) return [];

    const elements = container.querySelectorAll<HTMLElement>(
      "[select-dropdown] input, [select-dropdown] li",
    );

    return Array.from(elements).filter(
      (el) =>
        el.tabIndex >= 0 &&
        el.getAttribute("aria-disabled") !== "true" &&
        !el.hasAttribute("disabled"),
    );
  };

  const handleKeydownOption = (
    e: KeyboardEvent,
    option: UixySelectOptionType,
  ) => {
    const isSelectKey = e.key === "Enter" || e.key === " ";

    if (isSelectKey && !option.disabled) {
      e.preventDefault();

      return handleClick(getValue(option));
    }

    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;

    const focusables = getFocusableOptions();

    if (!focusables.length) return;

    e.preventDefault();

    const current = e.currentTarget as HTMLElement | null;
    const currentIndex = current ? focusables.indexOf(current) : -1;
    const step = e.key === "ArrowDown" ? 1 : -1;
    const nextIndex =
      (currentIndex + step + focusables.length) % focusables.length;

    focusables[nextIndex]?.focus();
  };

  const handleClickOutside = (e: MouseEvent) => {
    if (Date.now() - lastScrollAt.value < 250) return;

    const target = e.target as HTMLElement;

    if (refOptions.value?.contains(target)) return;
    if (dropdownRef?.value?.contains(target)) return;
    if (target.closest?.("[select-dropdown]")) return;

    open.value = false;
  };

  const markScroll = () => {
    lastScrollAt.value = Date.now();
  };

  const addWindowListeners = () => {
    window.addEventListener("click", handleClickOutside);
    window.addEventListener("scroll", markScroll, true);
    window.addEventListener("wheel", markScroll, { passive: true });
    window.addEventListener("touchmove", markScroll, { passive: true });
  };

  const removeWindowListeners = () => {
    window.removeEventListener("click", handleClickOutside);
    window.removeEventListener("scroll", markScroll, true);
    window.removeEventListener("wheel", markScroll);
    window.removeEventListener("touchmove", markScroll);
  };

  watch(
    () => open.value,
    (isOpen, wasOpen) => {
      if (!isOpen) expandedItems.value = [];

      if (wasOpen) return;

      requestAnimationFrame(addWindowListeners);

      onWatcherCleanup(removeWindowListeners);
    },
  );

  onUnmounted(removeWindowListeners);

  return {
    open,
    search,
    refOptions,
    filteredOptions,
    expandedItems,
    effectiveExpandedItems,
    customAddVisible,
    selectedValues,
    hasMax,
    isAtMax,
    minSelected,
    isSelected,
    isPartiallySelected,
    isBlocked,
    getLabel,
    toggleExpand,
    handleOpen,
    handleKeydownSelect,
    handleKeydownOption,
    handleClickSelectedOption,
    handleClick,
    handleDeselect,
    handleCustomAdd,
  };
};
