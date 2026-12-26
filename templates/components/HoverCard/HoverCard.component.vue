<template>
  <slot name="trigger" :props="triggerProps" :open="isOpen" />
  <teleport to="body">
    <transition
      v-bind="hoverCardTransition"
      :css="!shouldReduceMotion"
      @before-leave="markClosed"
    >
      <div
        v-if="isOpen"
        ref="contentRef"
        data-matcha-overlay
        data-state="open"
        :data-side="side"
        :class="hoverCardStyles(rootClass)"
        :style="[rootStyle, positionStyles]"
        v-bind="attrs"
        @pointerenter="cancel"
        @pointerleave="onPointerleave"
        @focusin="cancel"
        @focusout="onFocusLeave"
      >
        <slot />
      </div>
    </transition>
  </teleport>
</template>

<script setup lang="ts">
  import {
    useDelayedOpen,
    useDismissableLayer,
    useForwardedAttrs,
    usePosition,
    useShouldReduceMotion,
    useTriggerElement,
  } from "~/composables";
  import type {
    MtHoverCardProps,
    MtHoverCardSlots,
    MtHoverCardTriggerProps,
  } from "./HoverCard.types";
  import { hoverCardStyles, hoverCardTransition } from "./HoverCard.styles";

  const props = withDefaults(defineProps<MtHoverCardProps>(), {
    side: "bottom",
    align: "center",
    sideOffset: 6,
    openDelay: 500,
    closeDelay: 300,
  });

  defineSlots<MtHoverCardSlots>();

  const open = defineModel<boolean>("open", { default: false });

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const shouldReduceMotion = useShouldReduceMotion();

  const { element: triggerElement, setElement: setTriggerElement } =
    useTriggerElement();

  const isOpen = computed(() => open.value && !props.disabled);

  const {
    styles: positionStyles,
    refElement: contentRef,
    side,
    isTop,
  } = usePosition({
    trigger: triggerElement,
    open: isOpen,
    direction: () => props.side,
    align: () => props.align,
    gap: () => props.sideOffset,
  });

  const { hide, scheduleShow, scheduleHide, cancel } = useDelayedOpen({
    open,
    openDelay: () => props.openDelay,
    closeDelay: () => props.closeDelay,
  });

  useDismissableLayer({
    enabled: isOpen,
    isTop,
    elements: () => [triggerElement.value, contentRef.value],
    onEscape: hide,
    onPointerDownOutside: hide,
  });

  const rememberTrigger = (event: Event) => {
    if (!triggerElement.value && event.currentTarget instanceof HTMLElement) {
      triggerElement.value = event.currentTarget;
    }
  };

  const isInsideCard = (target: EventTarget | null) =>
    target instanceof Node &&
    Boolean(
      contentRef.value?.contains(target) ||
      triggerElement.value?.contains(target),
    );

  const onPointerenter = (event: PointerEvent) => {
    if (event.pointerType === "touch" || props.disabled) return;

    rememberTrigger(event);
    scheduleShow();
  };

  const onPointerleave = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;

    scheduleHide();
  };

  const onFocus = (event: FocusEvent) => {
    const target = event.target;

    if (props.disabled || !(target instanceof HTMLElement)) return;
    if (!target.matches(":focus-visible")) return;

    rememberTrigger(event);
    scheduleShow();
  };

  const isPointerInside = () =>
    Boolean(
      contentRef.value?.matches(":hover") ||
      triggerElement.value?.matches(":hover"),
    );

  const onFocusLeave = (event: FocusEvent) => {
    if (isInsideCard(event.relatedTarget)) return;
    if (!event.relatedTarget && isPointerInside()) return;

    scheduleHide();
  };

  const markClosed = (el: Element) => {
    (el as HTMLElement).dataset.state = "closed";
  };

  const triggerProps = computed<MtHoverCardTriggerProps>(() => ({
    ref: setTriggerElement,
    "data-state": isOpen.value ? "open" : "closed",
    onPointerenter,
    onPointerleave,
    onFocus,
    onBlur: onFocusLeave,
  }));

  watch(
    () => props.disabled,
    (isDisabled) => {
      if (isDisabled) hide();
    },
  );

  onMounted(() => {
    if (props.defaultOpen) open.value = true;
  });
</script>
