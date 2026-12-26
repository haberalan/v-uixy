import { computed, ref, toValue, watch, type MaybeRefOrGetter } from "vue";
import { useFilter } from "~/composables";
import type { MtSelectOptionType, MtSelectRow } from "../Select.types";

export const getOptionValue = (option: MtSelectOptionType): string =>
  option.value ?? option.label;

interface OptionIndex {
  nodes: Map<string, MtSelectOptionType>;
  parents: Map<string, string | undefined>;
  enabledLeaves: Map<string, string[]>;
  disabled: Set<string>;
}

const buildIndex = (options: MtSelectOptionType[]): OptionIndex => {
  const index: OptionIndex = {
    nodes: new Map(),
    parents: new Map(),
    enabledLeaves: new Map(),
    disabled: new Set(),
  };

  const visit = (
    option: MtSelectOptionType,
    parent: string | undefined,
    parentDisabled: boolean,
  ): string[] => {
    const value = getOptionValue(option);
    const isDisabled = parentDisabled || Boolean(option.disabled);
    const children = option.children ?? [];

    index.nodes.set(value, option);
    index.parents.set(value, parent);

    if (isDisabled) index.disabled.add(value);

    let leaves: string[] = isDisabled ? [] : [value];

    if (children.length) {
      leaves = children.flatMap((child) => visit(child, value, isDisabled));
    }

    index.enabledLeaves.set(value, leaves);

    return leaves;
  };

  options.forEach((option) => visit(option, undefined, false));

  return index;
};

interface FilterResult {
  visible: Set<string>;
  autoExpanded: Set<string>;
}

export interface UseSelectOptionsOptions {
  options: MaybeRefOrGetter<MtSelectOptionType[]>;
  tree: MaybeRefOrGetter<boolean | undefined>;
  query: MaybeRefOrGetter<string>;
}

export const useSelectOptions = (options: UseSelectOptionsOptions) => {
  const { contains } = useFilter();

  const manualExpanded = ref(new Set<string>());
  const collapsedWhileSearching = ref(new Set<string>());

  const index = computed(() => buildIndex(toValue(options.options)));

  const term = computed(() => toValue(options.query).trim());

  const filterResult = computed<FilterResult | null>(() => {
    if (!term.value) return null;

    const result: FilterResult = {
      visible: new Set(),
      autoExpanded: new Set(),
    };

    // A parent that matches keeps all its children; a match deeper down keeps and expands its ancestors.
    const visit = (
      option: MtSelectOptionType,
      ancestorMatches: boolean,
    ): boolean => {
      const value = getOptionValue(option);
      const matches = contains(option.label, term.value);
      let hasMatchingDescendant = false;

      for (const child of option.children ?? []) {
        if (visit(child, ancestorMatches || matches)) {
          hasMatchingDescendant = true;
        }
      }

      if (hasMatchingDescendant) result.autoExpanded.add(value);

      if (matches || hasMatchingDescendant || ancestorMatches) {
        result.visible.add(value);
      }

      return matches || hasMatchingDescendant;
    };

    toValue(options.options).forEach((option) => visit(option, false));

    return result;
  });

  const isExpanded = (value: string): boolean => {
    if (manualExpanded.value.has(value)) return true;

    const autoExpanded = filterResult.value?.autoExpanded.has(value) ?? false;

    return autoExpanded && !collapsedWhileSearching.value.has(value);
  };

  const setExpanded = (value: string, expanded: boolean) => {
    if (expanded) {
      manualExpanded.value.add(value);
      collapsedWhileSearching.value.delete(value);
      return;
    }

    manualExpanded.value.delete(value);

    if (term.value) collapsedWhileSearching.value.add(value);
  };

  const toggleExpanded = (value: string) => {
    setExpanded(value, !isExpanded(value));
  };

  const resetExpanded = (values: string[] = []) => {
    manualExpanded.value = new Set(values);
    collapsedWhileSearching.value = new Set();
  };

  watch(term, () => {
    collapsedWhileSearching.value = new Set();
  });

  const rows = computed<MtSelectRow[]>(() => {
    const isTree = Boolean(toValue(options.tree));
    const visible = filterResult.value?.visible;
    const list: MtSelectRow[] = [];

    const visit = (
      siblings: MtSelectOptionType[],
      depth: number,
      parent?: string,
    ) => {
      const shown = visible
        ? siblings.filter((option) => visible.has(getOptionValue(option)))
        : siblings;

      shown.forEach((option, position) => {
        const value = getOptionValue(option);
        const hasChildren = isTree && Boolean(option.children?.length);
        const expanded = hasChildren && isExpanded(value);

        list.push({
          key: value,
          value,
          label: option.label,
          option,
          depth,
          parent,
          hasChildren,
          expanded,
          disabled: index.value.disabled.has(value),
          setSize: shown.length,
          posInSet: position + 1,
        });

        if (expanded) visit(option.children ?? [], depth + 1, value);
      });
    };

    visit(toValue(options.options), 0);

    return list;
  });

  const findOption = (value: string) => index.value.nodes.get(value);

  const getLabel = (value: string) => findOption(value)?.label ?? value;

  const getEnabledLeaves = (value: string) =>
    index.value.enabledLeaves.get(value) ?? [];

  const getAncestors = (value: string): string[] => {
    const ancestors: string[] = [];
    let parent = index.value.parents.get(value);

    while (parent !== undefined) {
      ancestors.push(parent);
      parent = index.value.parents.get(parent);
    }

    return ancestors;
  };

  const hasOptionLabel = (
    label: string,
    normalize: (text: string) => string,
  ) => {
    const target = normalize(label);

    return [...index.value.nodes.values()].some(
      (option) => normalize(option.label) === target,
    );
  };

  return {
    rows,
    findOption,
    getLabel,
    getEnabledLeaves,
    getAncestors,
    hasOptionLabel,
    isExpanded,
    setExpanded,
    toggleExpanded,
    resetExpanded,
  };
};
