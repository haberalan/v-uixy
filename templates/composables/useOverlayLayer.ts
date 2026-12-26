import {
  computed,
  nextTick,
  onScopeDispose,
  reactive,
  ref,
  type ComputedRef,
} from "vue";

const PAGE_ANCHORED_Z = 30;
const BASE_Z = 60;
const STEP_Z = 10;

export const NOTIFICATION_Z = 1000;

export const OVERLAY_ATTR = "data-matcha-overlay";
export const MODAL_ATTR = "data-matcha-modal";
export const MODAL_ID_ATTR = "data-matcha-modal-id";
export const INERT_MANAGED_ATTR = "data-matcha-inert-managed";

interface LayerStack {
  nextId: number;
  layers: number[];
  modals: number[];
}

let clientStack: LayerStack | null = null;

const getStack = (): LayerStack | null => {
  if (typeof window === "undefined") return null;

  clientStack ??= reactive<LayerStack>({ nextId: 0, layers: [], modals: [] });

  return clientStack;
};

const zOf = (el: Element): number => {
  const parsed = Number.parseInt(window.getComputedStyle(el).zIndex, 10);

  return Number.isFinite(parsed) ? parsed : 0;
};

export const hasPinnedAncestor = (el: Element | null | undefined): boolean => {
  if (typeof window === "undefined") return false;

  let current: Element | null | undefined = el;

  while (current) {
    const { position } = window.getComputedStyle(current);

    if (position === "fixed" || position === "sticky") return true;

    current = current.parentElement;
  }

  return false;
};

const isAnchoredToPage = (anchor: HTMLElement): boolean => {
  const overlay = anchor.closest(`[${OVERLAY_ATTR}]`);

  if (overlay && zOf(overlay) > PAGE_ANCHORED_Z) return false;

  return !hasPinnedAncestor(anchor);
};

export interface UseOverlayLayerReturn {
  id: number;
  zIndex: ComputedRef<number>;
  isTop: ComputedRef<boolean>;
  isActive: ComputedRef<boolean>;
  acquire: (anchor?: HTMLElement | null) => void;
  release: () => void;
}

export function useOverlayLayer(): UseOverlayLayerReturn {
  const stack = getStack();
  const id = stack ? ++stack.nextId : 0;

  const pageAnchored = ref(false);

  const index = computed(() => stack?.layers.indexOf(id) ?? -1);
  const isActive = computed(() => index.value !== -1);

  const isTop = computed(
    () =>
      isActive.value &&
      stack !== null &&
      index.value === stack.layers.length - 1,
  );

  const zIndex = computed(() => {
    if (pageAnchored.value) return PAGE_ANCHORED_Z;

    const position = isActive.value ? index.value + 1 : 1;

    return BASE_Z + position * STEP_Z;
  });

  const acquire = (anchor?: HTMLElement | null) => {
    if (!stack) return;

    pageAnchored.value = Boolean(anchor && isAnchoredToPage(anchor));

    if (!stack.layers.includes(id)) stack.layers.push(id);
  };

  const release = () => {
    pageAnchored.value = false;

    if (!stack) return;

    const position = stack.layers.indexOf(id);

    if (position !== -1) stack.layers.splice(position, 1);
  };

  onScopeDispose(release);

  return { id, zIndex, isTop, isActive, acquire, release };
}

export const getTopModalEl = (): HTMLElement | null => {
  const stack = getStack();

  if (!stack || typeof document === "undefined") return null;

  const openModals = Array.from(
    document.querySelectorAll<HTMLElement>(`[${MODAL_ATTR}]`),
  ).filter((el) => {
    const rawId = el.getAttribute(MODAL_ID_ATTR);

    return rawId === null || stack.modals.includes(Number(rawId));
  });

  if (openModals.length === 0) return null;

  return openModals.reduce((a, b) => (zOf(b) >= zOf(a) ? b : a));
};

const reconcileInert = () => {
  if (typeof document === "undefined") return;

  document.querySelectorAll(`[${INERT_MANAGED_ATTR}]`).forEach((el) => {
    el.removeAttribute("inert");
    el.removeAttribute("aria-hidden");
    el.removeAttribute(INERT_MANAGED_ATTR);
  });

  const topEl = getTopModalEl();

  if (!topEl) return;

  const topZ = zOf(topEl);

  Array.from(document.body.children).forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    if (el === topEl || el.contains(topEl)) return;
    if (el.hasAttribute(OVERLAY_ATTR) && zOf(el) > topZ) return;

    el.setAttribute("inert", "");
    el.setAttribute("aria-hidden", "true");
    el.setAttribute(INERT_MANAGED_ATTR, "");
  });
};

export interface UseModalLayerReturn {
  id: number;
  zIndex: ComputedRef<number>;
  isTopModal: ComputedRef<boolean>;
  open: () => void;
  close: () => void;
}

export function useModalLayer(): UseModalLayerReturn {
  const stack = getStack();
  const layer = useOverlayLayer();

  const isTopModal = computed(
    () => stack !== null && stack.modals[stack.modals.length - 1] === layer.id,
  );

  const open = () => {
    if (!stack) return;

    layer.acquire();

    if (!stack.modals.includes(layer.id)) stack.modals.push(layer.id);

    nextTick(reconcileInert);
  };

  const close = () => {
    layer.release();

    if (!stack) return;

    const position = stack.modals.indexOf(layer.id);

    if (position === -1) return;

    stack.modals.splice(position, 1);

    reconcileInert();
    nextTick(reconcileInert);
  };

  onScopeDispose(close);

  return { id: layer.id, zIndex: layer.zIndex, isTopModal, open, close };
}
