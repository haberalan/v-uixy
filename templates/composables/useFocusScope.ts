import {
  nextTick,
  onMounted,
  onScopeDispose,
  toValue,
  watch,
  type MaybeRefOrGetter,
  type Ref,
} from "vue";

type MaybeElement = HTMLElement | null | undefined;

export interface UseFocusScopeOptions {
  enabled: MaybeRefOrGetter<boolean | undefined>;
  trap?: MaybeRefOrGetter<boolean | undefined>;
  initialFocus?: () => MaybeElement;
  restoreFocus?: MaybeRefOrGetter<boolean | undefined>;
}

export interface UseFocusScopeReturn {
  focusFirst: () => void;
  focusLast: () => void;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button",
  "input:not([type='hidden'])",
  "select",
  "textarea",
  "iframe",
  "audio[controls]",
  "video[controls]",
  "summary",
  "[contenteditable]:not([contenteditable='false'])",
  "[tabindex]",
].join(",");

const isVisible = (el: HTMLElement): boolean => {
  if (el.getClientRects().length === 0) return false;

  return window.getComputedStyle(el).visibility !== "hidden";
};

export const getTabbables = (container: HTMLElement): HTMLElement[] =>
  Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ).filter(
    (el) =>
      el.tabIndex >= 0 &&
      !el.matches(":disabled") &&
      !el.closest("[inert]") &&
      isVisible(el),
  );

const focusElement = (el: MaybeElement) => el?.focus({ preventScroll: true });

export function useFocusScope(
  container: Readonly<Ref<MaybeElement>>,
  options: UseFocusScopeOptions,
): UseFocusScopeReturn {
  let isActive = false;
  let isDisposed = false;
  let previouslyFocused: HTMLElement | null = null;
  let activeContainer: HTMLElement | null = null;
  let listeningOn: HTMLElement | null = null;

  const focusFirst = () => {
    const el = container.value;

    if (!el) return;

    focusElement(getTabbables(el)[0] ?? el);
  };

  const focusLast = () => {
    const el = container.value;

    if (!el) return;

    focusElement(getTabbables(el).at(-1) ?? el);
  };

  const onKeydown = (event: KeyboardEvent) => {
    const el = container.value;

    if (event.key !== "Tab" || !el || !toValue(options.trap)) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const tabbables = getTabbables(el);
    const first = tabbables[0];
    const last = tabbables.at(-1);
    const active = document.activeElement;

    if (!first || !last) {
      event.preventDefault();
      focusElement(el);
      return;
    }

    if (event.shiftKey && (active === first || active === el)) {
      event.preventDefault();
      focusElement(last);
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      focusElement(first);
    }
  };

  const stopListening = () => {
    listeningOn?.removeEventListener("keydown", onKeydown);
    listeningOn = null;
  };

  const listenOn = (el: HTMLElement) => {
    if (listeningOn === el) return;

    stopListening();
    el.addEventListener("keydown", onKeydown);
    listeningOn = el;
  };

  const moveFocusIn = (el: HTMLElement) => {
    if (el.contains(document.activeElement)) return;

    const target =
      options.initialFocus?.() ??
      el.querySelector<HTMLElement>("[autofocus]") ??
      getTabbables(el)[0];

    if (target) {
      focusElement(target);
      if (!el.contains(document.activeElement)) focusFirst();
      return;
    }

    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");

    focusElement(el);
  };

  const activate = (el: HTMLElement) => {
    isActive = true;
    activeContainer = el;
    previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    listenOn(el);
    moveFocusIn(el);
  };

  const restore = (target: HTMLElement) => {
    focusElement(target);

    if (document.activeElement !== target) {
      requestAnimationFrame(() => focusElement(target));
    }
  };

  const deactivate = () => {
    if (!isActive) return;

    isActive = false;
    stopListening();

    const target = previouslyFocused;
    const el = activeContainer;
    const active = document.activeElement;

    previouslyFocused = null;
    activeContainer = null;

    if (toValue(options.restoreFocus) === false || !target?.isConnected) return;

    const focusIsInsideOrLost =
      !active || active === document.body || Boolean(el?.contains(active));

    if (focusIsInsideOrLost) restore(target);
  };

  const sync = async () => {
    const enabled = Boolean(toValue(options.enabled));
    const el = container.value;

    if (!enabled) {
      deactivate();
      return;
    }

    if (!el) return;

    if (isActive) {
      activeContainer = el;
      listenOn(el);
      return;
    }

    await nextTick();

    const stillWanted =
      !isDisposed &&
      !isActive &&
      Boolean(toValue(options.enabled)) &&
      container.value === el;

    if (stillWanted) activate(el);
  };

  onMounted(sync);

  watch([() => Boolean(toValue(options.enabled)), container], sync, {
    flush: "post",
  });

  onScopeDispose(() => {
    isDisposed = true;
    deactivate();
    stopListening();
  });

  return { focusFirst, focusLast };
}
