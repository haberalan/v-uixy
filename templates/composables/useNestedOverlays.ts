import { NOTIFICATION_Z, OVERLAY_ATTR } from "./useOverlayLayer";

type MaybeElement = HTMLElement | null | undefined;

const zIndexOf = (el: Element): number => {
  const parsed = Number.parseInt(window.getComputedStyle(el).zIndex, 10);

  return Number.isFinite(parsed) ? parsed : 0;
};

const isRelated = (a: Element, b: MaybeElement): boolean =>
  Boolean(b && (a === b || a.contains(b) || b.contains(a)));

export const getOverlaysAbove = (
  zIndex: number,
  own?: MaybeElement,
): HTMLElement[] => {
  if (typeof document === "undefined") return [];

  return Array.from(
    document.querySelectorAll<HTMLElement>(`[${OVERLAY_ATTR}]`),
  ).filter((el) => !isRelated(el, own) && zIndexOf(el) > zIndex);
};

export const hasOpenOverlayAbove = (
  zIndex: number,
  own?: MaybeElement,
): boolean =>
  getOverlaysAbove(zIndex, own).some(
    (el) => el.dataset.state !== "closed" && zIndexOf(el) < NOTIFICATION_Z,
  );
