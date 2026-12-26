import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
  type Ref,
} from "vue";
import { hasPinnedAncestor, useOverlayLayer } from "./useOverlayLayer";

type Direction = "top" | "bottom";
type Align = "center" | "start";

interface UsePositionOptions {
  direction?: Direction;
  align?: Align;
  gap?: number;
  matchMinWidth?: boolean;
  fitHeight?: boolean;
  open?: Ref<boolean>;
  trigger?: Readonly<Ref<HTMLElement | null | undefined>>;
}

const PADDING = 8;

export function usePosition({
  direction = "bottom",
  align = "center",
  gap = 6,
  matchMinWidth = false,
  fitHeight = false,
  open,
  trigger,
}: UsePositionOptions) {
  const refElement = ref<HTMLElement>();

  const active = open ?? ref(false);
  const eventTarget = shallowRef<HTMLElement | null>(null);
  const target = computed(() => trigger?.value ?? eventTarget.value);

  const { zIndex, isTop, acquire, release } = useOverlayLayer();

  const side = ref<Direction>(direction);
  const isPositioned = ref(false);
  const position = ref<Record<string, string>>({
    position: "absolute",
    width: "max-content",
  });

  const styles = computed<Record<string, string | number>>(() => ({
    ...position.value,
    zIndex: zIndex.value,
  }));

  const getSide = (height: number, above: number, below: number): Direction => {
    const fitsAbove = height <= above;
    const fitsBelow = height <= below;

    if (fitsAbove && fitsBelow) return direction;
    if (fitsAbove) return "top";
    if (fitsBelow) return "bottom";
    if (fitHeight) return above > below ? "top" : "bottom";

    return "bottom";
  };

  // Keeps the panel from shrinking while it is open, e.g. when a search hides the widest option.
  let widestWidth = 0;

  const updatePosition = () => {
    if (!active.value || !target.value || !refElement.value) return;

    const rect = target.value.getBoundingClientRect();
    const isPinned = hasPinnedAncestor(target.value);
    const scrollX = isPinned ? 0 : window.scrollX;
    const scrollY = isPinned ? 0 : window.scrollY;

    const height = refElement.value.offsetHeight;
    const viewportWidth = document.documentElement.clientWidth;
    const maxWidth = viewportWidth - PADDING * 2;

    if (matchMinWidth) {
      widestWidth = Math.max(
        widestWidth,
        rect.width,
        refElement.value.offsetWidth,
      );
    }

    const width = matchMinWidth
      ? Math.min(widestWidth, maxWidth)
      : refElement.value.offsetWidth;

    const above = Math.max(rect.top - gap - PADDING, 0);
    const below = Math.max(window.innerHeight - rect.bottom - gap - PADDING, 0);

    side.value = getSide(height, above, below);

    const available = side.value === "top" ? above : below;
    const visibleHeight = fitHeight ? Math.min(height, available) : height;
    const top =
      side.value === "top"
        ? rect.top - gap - visibleHeight
        : rect.bottom + gap;

    const left =
      align === "start" ? rect.left : rect.left + rect.width / 2 - width / 2;
    const maxLeft = viewportWidth - width - PADDING;

    position.value = {
      position: isPinned ? "fixed" : "absolute",
      width: "max-content",
      ...(matchMinWidth && {
        minWidth: `${width}px`,
        maxWidth: `${maxWidth}px`,
      }),
      top: `${top + scrollY}px`,
      left: `${Math.max(Math.min(left, maxLeft), PADDING) + scrollX}px`,
      "--matcha-available-height": `${available}px`,
    };
    isPositioned.value = true;
  };

  let resizeObserver: ResizeObserver | null = null;

  const stopTracking = () => {
    resizeObserver?.disconnect();
    resizeObserver = null;
    window.removeEventListener("resize", updatePosition);
    window.removeEventListener("scroll", updatePosition, true);
  };

  const startTracking = () => {
    resizeObserver = new ResizeObserver(updatePosition);
    if (target.value) resizeObserver.observe(target.value);
    if (refElement.value) resizeObserver.observe(refElement.value);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
  };

  const sync = () => {
    stopTracking();

    if (!active.value) {
      isPositioned.value = false;
      widestWidth = 0;
      release();
      return;
    }

    acquire(target.value);

    if (!refElement.value) return;

    updatePosition();
    startTracking();
  };

  onMounted(sync);

  watch([active, target, refElement], sync, { flush: "post" });

  onBeforeUnmount(stopTracking);

  function handleOpen(e: MouseEvent) {
    eventTarget.value = e.currentTarget as HTMLElement;
    active.value = !active.value;
  }

  function handleLeave() {
    active.value = false;
  }

  return {
    active,
    styles,
    side,
    isTop,
    isPositioned,
    refElement,
    handleOpen,
    handleLeave,
  };
}
