import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  toValue,
  watch,
  type MaybeRefOrGetter,
  type Ref,
} from "vue";
import { hasPinnedAncestor, useOverlayLayer } from "./useOverlayLayer";

export type MtSide = "top" | "right" | "bottom" | "left";
export type MtAlign = "start" | "center" | "end";

interface UsePositionOptions {
  direction?: MaybeRefOrGetter<MtSide>;
  align?: MaybeRefOrGetter<MtAlign>;
  gap?: MaybeRefOrGetter<number>;
  matchMinWidth?: boolean;
  fitHeight?: boolean;
  open?: Ref<boolean>;
  trigger?: Readonly<Ref<HTMLElement | null | undefined>>;
}

const PADDING = 8;
const ARROW_SIZE = 8;
const ARROW_PADDING = 4;

const OPPOSITE_SIDE: Record<MtSide, MtSide> = {
  top: "bottom",
  right: "left",
  bottom: "top",
  left: "right",
};

const MIRRORED_ALIGN: Record<MtAlign, MtAlign> = {
  start: "end",
  center: "center",
  end: "start",
};

const isVertical = (side: MtSide) => side === "top" || side === "bottom";

const clamp = (value: number, min: number, max: number) =>
  Math.max(Math.min(value, max), min);

const alignTo = (align: MtAlign, start: number, end: number, size: number) => {
  if (align === "start") return start;
  if (align === "end") return end - size;

  return (start + end - size) / 2;
};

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

  const side = ref<MtSide>(toValue(direction));
  const isPositioned = ref(false);
  const position = ref<Record<string, string>>({ position: "absolute" });
  const arrowStyles = ref<Record<string, string>>({ position: "absolute" });

  const styles = computed<Record<string, string | number>>(() => ({
    ...position.value,
    zIndex: zIndex.value,
    ...(active.value && !target.value && { visibility: "hidden" }),
  }));

  const getSide = (
    width: number,
    height: number,
    space: Record<MtSide, number>,
  ): MtSide => {
    const preferred = toValue(direction);
    const candidates = [
      preferred,
      OPPOSITE_SIDE[preferred],
      "bottom",
      "top",
    ] as const;
    const fitting = candidates.find(
      (item) => (isVertical(item) ? height : width) <= space[item],
    );

    if (fitting) return fitting;
    if (fitHeight && space.top > space.bottom) return "top";

    return "bottom";
  };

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

    const offset = toValue(gap);
    const toSpace = (value: number) => Math.max(value - offset - PADDING, 0);
    const space: Record<MtSide, number> = {
      top: toSpace(rect.top),
      right: toSpace(viewportWidth - rect.right),
      bottom: toSpace(window.innerHeight - rect.bottom),
      left: toSpace(rect.left),
    };

    side.value = getSide(width, height, space);

    const vertical = isVertical(side.value);
    const availableWidth = vertical ? maxWidth : space[side.value];
    const availableHeight = vertical
      ? space[side.value]
      : window.innerHeight - PADDING * 2;
    const visibleHeight = fitHeight
      ? Math.min(height, availableHeight)
      : height;

    let top = 0;
    let left = 0;

    if (vertical) {
      const isRtl = getComputedStyle(target.value).direction === "rtl";
      const physicalAlign = isRtl
        ? MIRRORED_ALIGN[toValue(align)]
        : toValue(align);

      top =
        side.value === "top"
          ? rect.top - offset - visibleHeight
          : rect.bottom + offset;
      left = clamp(
        alignTo(physicalAlign, rect.left, rect.right, width),
        PADDING,
        viewportWidth - width - PADDING,
      );
    } else {
      left =
        side.value === "left"
          ? rect.left - offset - width
          : rect.right + offset;
      top = clamp(
        alignTo(toValue(align), rect.top, rect.bottom, visibleHeight),
        PADDING,
        window.innerHeight - visibleHeight - PADDING,
      );
    }

    position.value = {
      position: isPinned ? "fixed" : "absolute",
      ...(matchMinWidth && {
        width: "max-content",
        minWidth: `${width}px`,
        maxWidth: `${maxWidth}px`,
      }),
      top: `${top + scrollY}px`,
      left: `${left + scrollX}px`,
      "--matcha-available-width": `${availableWidth}px`,
      "--matcha-available-height": `${availableHeight}px`,
    };

    const arrowOffset = vertical
      ? (rect.left + rect.right) / 2 - left
      : (rect.top + rect.bottom) / 2 - top;
    const arrowLimit = (vertical ? width : visibleHeight) - ARROW_SIZE;

    arrowStyles.value = {
      position: "absolute",
      [vertical ? "left" : "top"]: `${clamp(
        arrowOffset - ARROW_SIZE / 2,
        ARROW_PADDING,
        arrowLimit - ARROW_PADDING,
      )}px`,
      [OPPOSITE_SIDE[side.value]]: `${-ARROW_SIZE / 2}px`,
    };

    isPositioned.value = true;
  };

  let resizeObserver: ResizeObserver | null = null;

  const onScroll = (event: Event) => {
    const isInsidePanel =
      event.target instanceof Node && refElement.value?.contains(event.target);

    if (!isInsidePanel) updatePosition();
  };

  const stopTracking = () => {
    resizeObserver?.disconnect();
    resizeObserver = null;
    window.removeEventListener("resize", updatePosition);
    window.removeEventListener("scroll", onScroll, true);
  };

  const startTracking = () => {
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(updatePosition);
      if (target.value) resizeObserver.observe(target.value);
      if (refElement.value) resizeObserver.observe(refElement.value);
    }

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", onScroll, true);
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

  watch(
    [() => toValue(direction), () => toValue(align), () => toValue(gap)],
    updatePosition,
    { flush: "post" },
  );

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
    arrowStyles,
    side,
    zIndex,
    isTop,
    isPositioned,
    refElement,
    handleOpen,
    handleLeave,
  };
}
