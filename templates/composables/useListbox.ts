import {
  computed,
  onScopeDispose,
  ref,
  toValue,
  useId,
  watch,
  type ComputedRef,
  type MaybeRefOrGetter,
  type Ref,
} from "vue";
import { normalizeForSearch } from "./useFilter";

type MaybeElement = HTMLElement | null | undefined;

const PAGE_SIZE = 10;
const TYPEAHEAD_RESET_MS = 500;

export interface UseListboxOptions<T> {
  items: MaybeRefOrGetter<readonly T[]>;
  getKey: (item: T) => string;
  getText: (item: T) => string;
  isDisabled?: (item: T) => boolean;
  loop?: MaybeRefOrGetter<boolean | undefined>;
  container?: Readonly<Ref<MaybeElement>>;
}

export interface UseListboxKeydownOptions {
  homeEnd?: boolean;
  typeahead?: boolean;
}

export interface UseListboxReturn<T> {
  activeKey: Readonly<Ref<string | undefined>>;
  activeIndex: ComputedRef<number>;
  activeItem: ComputedRef<T | undefined>;
  activeId: ComputedRef<string | undefined>;
  getOptionId: (index: number) => string;
  setActiveIndex: (index: number) => void;
  setActiveKey: (key: string | undefined) => void;
  highlightFirst: () => void;
  highlightLast: () => void;
  highlightNext: () => void;
  highlightPrevious: () => void;
  isTypeaheadKey: (event: KeyboardEvent) => boolean;
  typeahead: (character: string) => void;
  onKeydown: (
    event: KeyboardEvent,
    options?: UseListboxKeydownOptions,
  ) => boolean;
  scrollActiveIntoView: () => void;
}

export function useListbox<T>(
  options: UseListboxOptions<T>,
): UseListboxReturn<T> {
  const idPrefix = useId();
  const activeKey = ref<string>();

  let typeaheadBuffer = "";
  let typeaheadTimer: ReturnType<typeof setTimeout> | undefined;

  const items = computed(() => toValue(options.items));

  const isEnabled = (item: T) => !options.isDisabled?.(item);

  const activeIndex = computed(() => {
    if (activeKey.value === undefined) return -1;

    return items.value.findIndex(
      (item) => options.getKey(item) === activeKey.value,
    );
  });

  const activeItem = computed(() => items.value[activeIndex.value]);

  const getOptionId = (index: number) => `${idPrefix}-option-${index}`;

  const activeId = computed(() =>
    activeIndex.value === -1 ? undefined : getOptionId(activeIndex.value),
  );

  const setActiveKey = (key: string | undefined) => {
    activeKey.value = key;
  };

  const setActiveIndex = (index: number) => {
    const item = items.value[index];

    activeKey.value =
      item !== undefined && isEnabled(item) ? options.getKey(item) : undefined;
  };

  const findEnabled = (start: number, step: 1 | -1): number => {
    const list = items.value;

    for (let index = start; index >= 0 && index < list.length; index += step) {
      if (isEnabled(list[index]!)) return index;
    }

    return -1;
  };

  const highlightFirst = () => setActiveIndex(findEnabled(0, 1));

  const highlightLast = () =>
    setActiveIndex(findEnabled(items.value.length - 1, -1));

  const move = (step: 1 | -1) => {
    const current = activeIndex.value;

    if (current === -1) {
      if (step === 1) highlightFirst();
      else highlightLast();

      return;
    }

    const next = findEnabled(current + step, step);

    if (next !== -1) {
      setActiveIndex(next);
      return;
    }

    if (!toValue(options.loop)) return;

    if (step === 1) highlightFirst();
    else highlightLast();
  };

  const highlightNext = () => move(1);

  const highlightPrevious = () => move(-1);

  const moveByPage = (step: 1 | -1) => {
    const lastIndex = items.value.length - 1;
    const current = Math.max(activeIndex.value, 0);
    const target = Math.min(Math.max(current + step * PAGE_SIZE, 0), lastIndex);
    const next = findEnabled(target, step);

    setActiveIndex(
      next !== -1 ? next : findEnabled(target, step === 1 ? -1 : 1),
    );
  };

  const isTypeaheadKey = (event: KeyboardEvent) =>
    event.key.length === 1 &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    (event.key !== " " || typeaheadBuffer !== "");

  const typeahead = (character: string) => {
    clearTimeout(typeaheadTimer);

    typeaheadBuffer += normalizeForSearch(character);
    typeaheadTimer = setTimeout(() => {
      typeaheadBuffer = "";
    }, TYPEAHEAD_RESET_MS);

    // APG: typing the same letter repeatedly cycles through the items starting with it.
    const isRepeated = [...typeaheadBuffer].every(
      (char) => char === typeaheadBuffer[0],
    );
    const query = isRepeated ? typeaheadBuffer.charAt(0) : typeaheadBuffer;
    const list = items.value;
    const current = activeIndex.value;
    const start = current === -1 ? 0 : current + (query.length === 1 ? 1 : 0);

    for (let offset = 0; offset < list.length; offset += 1) {
      const index = (start + offset) % list.length;
      const item = list[index]!;
      const text = normalizeForSearch(options.getText(item));

      if (isEnabled(item) && text.startsWith(query)) {
        setActiveIndex(index);
        return;
      }
    }
  };

  const onKeydown = (
    event: KeyboardEvent,
    keydownOptions: UseListboxKeydownOptions = {},
  ): boolean => {
    const { homeEnd = true, typeahead: withTypeahead = false } = keydownOptions;

    const actions: Record<string, () => void> = {
      ArrowDown: highlightNext,
      ArrowUp: highlightPrevious,
      PageDown: () => moveByPage(1),
      PageUp: () => moveByPage(-1),
    };

    if (homeEnd) {
      actions.Home = highlightFirst;
      actions.End = highlightLast;
    }

    const action = actions[event.key];

    if (action) {
      event.preventDefault();
      action();

      return true;
    }

    if (withTypeahead && isTypeaheadKey(event)) {
      event.preventDefault();
      typeahead(event.key);

      return true;
    }

    return false;
  };

  const scrollActiveIntoView = () => {
    const container = options.container?.value;
    const id = activeId.value;

    if (!container || !id) return;

    const option = document.getElementById(id);

    if (!option || !container.contains(option)) return;

    const optionRect = option.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    // Rects shrink while an opening panel is scaled, scrollTop does not.
    const scale = containerRect.height / container.offsetHeight || 1;

    if (optionRect.top < containerRect.top) {
      container.scrollTop -= (containerRect.top - optionRect.top) / scale;
    } else if (optionRect.bottom > containerRect.bottom) {
      container.scrollTop += (optionRect.bottom - containerRect.bottom) / scale;
    }
  };

  watch(activeId, scrollActiveIntoView, { flush: "post" });

  watch(activeIndex, (index) => {
    if (index === -1) activeKey.value = undefined;
  });

  onScopeDispose(() => clearTimeout(typeaheadTimer));

  return {
    activeKey,
    activeIndex,
    activeItem,
    activeId,
    getOptionId,
    setActiveIndex,
    setActiveKey,
    highlightFirst,
    highlightLast,
    highlightNext,
    highlightPrevious,
    isTypeaheadKey,
    typeahead,
    onKeydown,
    scrollActiveIntoView,
  };
}

export type MtListMaxBehavior = "block" | "replace";

export type MtListValue = string | string[];

export interface UseListSelectionOptions {
  value: MaybeRefOrGetter<MtListValue | undefined>;
  setValue: (value: MtListValue) => void;
  multiple?: MaybeRefOrGetter<boolean | undefined>;
  min?: MaybeRefOrGetter<number | undefined>;
  max?: MaybeRefOrGetter<number | undefined>;
  maxBehavior?: MaybeRefOrGetter<MtListMaxBehavior | undefined>;
  deselectable?: MaybeRefOrGetter<boolean | undefined>;
  onChange?: (value: MtListValue) => void;
}

export interface UseListSelectionReturn {
  selectedValues: ComputedRef<string[]>;
  minSelected: ComputedRef<number>;
  hasMax: ComputedRef<boolean>;
  isAtMax: ComputedRef<boolean>;
  canClear: ComputedRef<boolean>;
  isSelected: (value: string) => boolean;
  isBlocked: (values: string[]) => boolean;
  select: (value: string) => boolean;
  toggleMany: (values: string[]) => boolean;
  remove: (value: string) => boolean;
  removeLast: () => boolean;
  clear: () => boolean;
}

export function useListSelection(
  options: UseListSelectionOptions,
): UseListSelectionReturn {
  const isMultiple = computed(() => Boolean(toValue(options.multiple)));

  const selectedValues = computed<string[]>(() => {
    const value = toValue(options.value);

    if (Array.isArray(value)) return value;

    return value ? [value] : [];
  });

  const deselectable = computed(() => toValue(options.deselectable) ?? true);

  const minSelected = computed(() => {
    if (!isMultiple.value) return deselectable.value ? 0 : 1;

    const min = Math.max(toValue(options.min) ?? 0, 0);

    return deselectable.value ? min : Math.max(min, 1);
  });

  const max = computed(() =>
    isMultiple.value ? toValue(options.max) : undefined,
  );

  const hasMax = computed(() => typeof max.value === "number");

  const isAtMax = computed(
    () => hasMax.value && selectedValues.value.length >= max.value!,
  );

  const canReplace = computed(
    () => toValue(options.maxBehavior) === "replace" && max.value !== 0,
  );

  const canClear = computed(
    () => selectedValues.value.length > 0 && minSelected.value === 0,
  );

  const commit = (next: MtListValue) => {
    options.setValue(next);
    options.onChange?.(next);

    return true;
  };

  const isSelected = (value: string) => selectedValues.value.includes(value);

  const isBlocked = (values: string[]) => {
    if (!hasMax.value || canReplace.value) return false;

    const added = values.filter((value) => !isSelected(value)).length;

    return added > 0 && selectedValues.value.length + added > max.value!;
  };

  const toggleMany = (values: string[]): boolean => {
    if (values.length === 0) return false;

    const previous = selectedValues.value;

    if (values.every(isSelected)) {
      const next = previous.filter((value) => !values.includes(value));

      return next.length < minSelected.value ? false : commit(next);
    }

    const merged = [...new Set([...previous, ...values])];

    if (hasMax.value && merged.length > max.value!) {
      if (!canReplace.value) return false;

      return commit(merged.slice(merged.length - max.value!));
    }

    return commit(merged);
  };

  const clear = () => {
    if (!canClear.value) return false;

    return commit(isMultiple.value ? [] : "");
  };

  const select = (value: string) => {
    if (isMultiple.value) return toggleMany([value]);
    if (toValue(options.value) === value) return false;

    return commit(value);
  };

  const remove = (value: string) => {
    if (!isSelected(value)) return false;
    if (!isMultiple.value) return clear();

    const next = selectedValues.value.filter((item) => item !== value);

    return next.length < minSelected.value ? false : commit(next);
  };

  const removeLast = () => {
    const last = selectedValues.value.at(-1);

    return last === undefined ? false : remove(last);
  };

  return {
    selectedValues,
    minSelected,
    hasMax,
    isAtMax,
    canClear,
    isSelected,
    isBlocked,
    select,
    toggleMany,
    remove,
    removeLast,
    clear,
  };
}
