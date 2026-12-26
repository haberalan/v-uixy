import {
  computed,
  onMounted,
  onScopeDispose,
  shallowReactive,
  toValue,
  watch,
  type ComputedRef,
  type MaybeRefOrGetter,
} from "vue";

type MaybeElement = HTMLElement | null | undefined;

export interface UseDismissableLayerOptions {
  enabled: MaybeRefOrGetter<boolean | undefined>;
  isTop?: MaybeRefOrGetter<boolean | undefined>;
  elements: () => MaybeElement[];
  onEscape?: (event: KeyboardEvent) => void;
  onPointerDownOutside?: (event: PointerEvent) => void;
}

export interface UseDismissableLayerReturn {
  isTopLayer: ComputedRef<boolean>;
}

interface DismissableEntry {
  id: number;
  ready: boolean;
  options: UseDismissableLayerOptions;
}

interface DismissableStack {
  nextId: number;
  entries: DismissableEntry[];
}

let clientStack: DismissableStack | null = null;

const getStack = (): DismissableStack | null => {
  if (typeof document === "undefined") return null;

  clientStack ??= shallowReactive<DismissableStack>({
    nextId: 0,
    entries: [],
  });

  return clientStack;
};

const isInside = (
  el: MaybeElement,
  path: EventTarget[],
  target: Node | null,
): boolean => {
  if (!el) return false;

  return path.includes(el) || (target !== null && el.contains(target));
};

const handleKeydown = (event: KeyboardEvent) => {
  if (!clientStack) return;
  if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) {
    return;
  }

  const topWithEscape = [...clientStack.entries]
    .reverse()
    .find((entry) => entry.options.onEscape);

  if (!topWithEscape) return;
  if (toValue(topWithEscape.options.isTop) === false) return;

  event.preventDefault();
  event.stopPropagation();
  topWithEscape.options.onEscape?.(event);
};

const handlePointerDown = (event: PointerEvent) => {
  if (!clientStack) return;

  const entries = [...clientStack.entries];
  const path = event.composedPath();
  const target = event.target instanceof Node ? event.target : null;

  entries.forEach((entry, index) => {
    if (!entry.ready || !entry.options.onPointerDownOutside) return;

    const ownAndNestedElements = entries
      .slice(index)
      .flatMap((layer) => layer.options.elements());

    const isOutside = !ownAndNestedElements.some((el) =>
      isInside(el, path, target),
    );

    if (isOutside) entry.options.onPointerDownOutside(event);
  });
};

const addEntry = (stack: DismissableStack, entry: DismissableEntry) => {
  if (stack.entries.length === 0) {
    document.addEventListener("keydown", handleKeydown);
    document.addEventListener("pointerdown", handlePointerDown, true);
  }

  stack.entries = [...stack.entries, entry];
};

const removeEntry = (stack: DismissableStack, entry: DismissableEntry) => {
  stack.entries = stack.entries.filter((item) => item !== entry);

  if (stack.entries.length === 0) {
    document.removeEventListener("keydown", handleKeydown);
    document.removeEventListener("pointerdown", handlePointerDown, true);
  }
};

export function useDismissableLayer(
  options: UseDismissableLayerOptions,
): UseDismissableLayerReturn {
  let entry: DismissableEntry | null = null;
  let readyTimer: ReturnType<typeof setTimeout> | undefined;

  const isTopLayer = computed(() => {
    const entries = getStack()?.entries ?? [];

    return entry !== null && entries[entries.length - 1] === entry;
  });

  const deactivate = () => {
    clearTimeout(readyTimer);

    const stack = getStack();

    if (!stack || !entry) return;

    removeEntry(stack, entry);
    entry = null;
  };

  const activate = () => {
    const stack = getStack();

    if (!stack || entry) return;

    const newEntry: DismissableEntry = {
      id: ++stack.nextId,
      ready: false,
      options,
    };

    entry = newEntry;
    addEntry(stack, newEntry);

    readyTimer = setTimeout(() => {
      newEntry.ready = true;
    });
  };

  const sync = (enabled: boolean) => (enabled ? activate() : deactivate());

  onMounted(() => sync(Boolean(toValue(options.enabled))));

  watch(() => Boolean(toValue(options.enabled)), sync);

  onScopeDispose(deactivate);

  return { isTopLayer };
}
