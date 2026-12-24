import { computed, nextTick, onScopeDispose, ref, type ComputedRef } from "vue";

const PAGE_ANCHORED_Z = 30;
const BASE_Z = 60;
const STEP_Z = 10;

const MANAGED_ATTR = "data-matcha-inert-managed";
const OVERLAY_ATTR = "data-matcha-overlay";
export const MODAL_ATTR = "data-matcha-modal";
export const MODAL_ID_ATTR = "data-matcha-modal-id";

let seq = 0;

const layers = ref<number[]>([]);

const modalStack = ref<number[]>([]);

const zOf = (el: Element): number => {
  const raw = window.getComputedStyle(el).zIndex;
  const parsed = Number.parseInt(raw ?? "", 10);

  return Number.isFinite(parsed) ? parsed : 0;
};

const hasPinnedAncestor = (el: HTMLElement | null): boolean => {
  while (el) {
    const { position } = window.getComputedStyle(el);

    if (position === "fixed" || position === "sticky") return true;

    el = el.parentElement;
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
  const id = ++seq;

  const pageAnchored = ref(false);

  const index = computed(() => layers.value.indexOf(id));
  const isActive = computed(() => index.value !== -1);

  const zIndex = computed(() => {
    if (pageAnchored.value) return PAGE_ANCHORED_Z;

    const position = isActive.value ? index.value + 1 : 1;

    return BASE_Z + position * STEP_Z;
  });

  const isTop = computed(
    () => isActive.value && index.value === layers.value.length - 1,
  );

  const release = () => {
    pageAnchored.value = false;

    if (layers.value.includes(id)) {
      layers.value = layers.value.filter((x) => x !== id);
    }
  };

  const acquire = (anchor?: HTMLElement | null) => {
    if (anchor && isAnchoredToPage(anchor)) {
      release();

      pageAnchored.value = true;

      return;
    }

    pageAnchored.value = false;

    if (!layers.value.includes(id)) {
      layers.value = [...layers.value, id];
    }
  };

  onScopeDispose(release);

  return { id, zIndex, isTop, isActive, acquire, release };
}

export const getTopModalEl = (): HTMLElement | null => {
  if (typeof document === "undefined") return null;

  const modals = Array.from(
    document.querySelectorAll<HTMLElement>(`[${MODAL_ATTR}]`),
  );

  const openModals = modals.filter((el) => {
    const rawId = el.getAttribute(MODAL_ID_ATTR);

    if (rawId === null) return true;

    return modalStack.value.includes(Number(rawId));
  });

  if (openModals.length === 0) return null;

  return openModals.reduce((a, b) => (zOf(b) >= zOf(a) ? b : a));
};

function reconcileInert() {
  if (typeof document === "undefined") return;

  document.querySelectorAll(`[${MANAGED_ATTR}]`).forEach((el) => {
    el.removeAttribute("inert");
    el.removeAttribute("aria-hidden");
    el.removeAttribute(MANAGED_ATTR);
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
    el.setAttribute(MANAGED_ATTR, "");
  });
}

export interface UseModalLayerReturn {
  id: number;
  zIndex: ComputedRef<number>;
  isTopModal: ComputedRef<boolean>;
  open: () => void;
  close: () => void;
}

export function useModalLayer(): UseModalLayerReturn {
  const layer = useOverlayLayer();

  const isTopModal = computed(
    () => modalStack.value[modalStack.value.length - 1] === layer.id,
  );

  const open = () => {
    layer.acquire();

    if (!modalStack.value.includes(layer.id)) {
      modalStack.value = [...modalStack.value, layer.id];
    }

    nextTick(reconcileInert);
  };

  const close = () => {
    layer.release();

    modalStack.value = modalStack.value.filter((x) => x !== layer.id);

    reconcileInert();
    nextTick(reconcileInert);
  };

  onScopeDispose(close);

  return { id: layer.id, zIndex: layer.zIndex, isTopModal, open, close };
}
