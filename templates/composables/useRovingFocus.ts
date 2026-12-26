import {
  onMounted,
  onScopeDispose,
  ref,
  toValue,
  watch,
  type MaybeRefOrGetter,
  type Ref,
} from "vue";

export interface UseRovingFocusOptions {
  orientation?: MaybeRefOrGetter<
    "horizontal" | "vertical" | "both" | undefined
  >;
  loop?: MaybeRefOrGetter<boolean | undefined>;
  itemSelector?: string;
  activeItemSelector?: string;
  dir?: MaybeRefOrGetter<"ltr" | "rtl" | undefined>;
}

export interface UseRovingFocusReturn {
  onKeydown: (event: KeyboardEvent) => void;
  focusItem: (target: number | HTMLElement) => void;
  currentIndex: Readonly<Ref<number>>;
  getItems: () => HTMLElement[];
  sync: () => void;
}

const DEFAULT_ITEM_SELECTOR = "[data-roving-item]:not([data-disabled])";
const DEFAULT_ACTIVE_ITEM_SELECTOR = [
  "[aria-checked='true']",
  "[aria-selected='true']",
  "[data-state='checked']",
  "[data-state='active']",
].join(",");

const WATCHED_ATTRIBUTES = [
  "data-disabled",
  "disabled",
  "aria-checked",
  "aria-selected",
  "data-state",
];

export function useRovingFocus(
  container: Readonly<Ref<HTMLElement | null | undefined>>,
  options: UseRovingFocusOptions = {},
): UseRovingFocusReturn {
  const itemSelector = options.itemSelector ?? DEFAULT_ITEM_SELECTOR;
  const activeItemSelector =
    options.activeItemSelector ?? DEFAULT_ACTIVE_ITEM_SELECTOR;

  const currentIndex = ref(-1);
  let currentItem: HTMLElement | null = null;
  let observer: MutationObserver | null = null;
  let listeningOn: HTMLElement | null = null;

  const getItems = (): HTMLElement[] => {
    const el = container.value;

    if (!el) return [];

    return Array.from(el.querySelectorAll<HTMLElement>(itemSelector));
  };

  const applyTabIndexes = (items: HTMLElement[]) => {
    items.forEach((item) => {
      const tabIndex = item === currentItem ? "0" : "-1";

      if (item.getAttribute("tabindex") !== tabIndex) {
        item.setAttribute("tabindex", tabIndex);
      }
    });
  };

  const pickCurrentItem = (items: HTMLElement[]): HTMLElement | null => {
    const focused = items.find((item) => item === document.activeElement);

    if (focused) return focused;

    const selected = items.find((item) => item.matches(activeItemSelector));

    if (selected) return selected;

    if (currentItem && items.includes(currentItem)) return currentItem;

    return items[0] ?? null;
  };

  const sync = () => {
    const items = getItems();

    currentItem = pickCurrentItem(items);
    currentIndex.value = currentItem ? items.indexOf(currentItem) : -1;

    applyTabIndexes(items);
  };

  const focusItem = (target: number | HTMLElement) => {
    const items = getItems();
    const item = typeof target === "number" ? items[target] : target;

    if (!item || !items.includes(item)) return;

    currentItem = item;
    currentIndex.value = items.indexOf(item);

    applyTabIndexes(items);
    item.focus();
  };

  const getKeyStep = (key: string): number | "first" | "last" | null => {
    const orientation = toValue(options.orientation) ?? "horizontal";
    const isRtl = toValue(options.dir) === "rtl";
    const allowsHorizontal = orientation !== "vertical";
    const allowsVertical = orientation !== "horizontal";

    if (key === "Home") return "first";
    if (key === "End") return "last";

    if (allowsHorizontal && key === "ArrowRight") return isRtl ? -1 : 1;
    if (allowsHorizontal && key === "ArrowLeft") return isRtl ? 1 : -1;
    if (allowsVertical && key === "ArrowDown") return 1;
    if (allowsVertical && key === "ArrowUp") return -1;

    return null;
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const step = getKeyStep(event.key);

    if (step === null) return;

    const items = getItems();
    const origin =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>(itemSelector)
        : null;
    const index = origin ? items.indexOf(origin) : -1;

    if (items.length === 0 || index === -1) return;

    event.preventDefault();

    if (step === "first") {
      focusItem(0);
      return;
    }

    if (step === "last") {
      focusItem(items.length - 1);
      return;
    }

    const loop = toValue(options.loop) ?? true;
    const nextIndex = index + step;

    if (nextIndex >= 0 && nextIndex < items.length) {
      focusItem(nextIndex);
    } else if (loop) {
      focusItem((nextIndex + items.length) % items.length);
    }
  };

  const onFocusIn = (event: FocusEvent) => {
    const items = getItems();
    const item = items.find((candidate) => candidate === event.target);

    if (!item || item === currentItem) return;

    currentItem = item;
    currentIndex.value = items.indexOf(item);

    applyTabIndexes(items);
  };

  const teardown = () => {
    listeningOn?.removeEventListener("focusin", onFocusIn);
    listeningOn = null;
    observer?.disconnect();
    observer = null;
  };

  const setup = (el: HTMLElement | null | undefined) => {
    if (el === listeningOn) return;

    teardown();

    if (!el) return;

    el.addEventListener("focusin", onFocusIn);
    listeningOn = el;

    observer = new MutationObserver(sync);
    observer.observe(el, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: WATCHED_ATTRIBUTES,
    });

    sync();
  };

  onMounted(() => setup(container.value));

  watch(container, setup, { flush: "post" });

  onScopeDispose(teardown);

  return { onKeydown, focusItem, currentIndex, getItems, sync };
}
