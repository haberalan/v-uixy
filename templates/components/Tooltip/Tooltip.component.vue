<template>
  <slot name="trigger" :props="triggerProps" :open="isOpen" />
  <teleport to="body">
    <animate-presence>
      <motion.div
        v-if="isOpen"
        data-matcha-overlay
        data-state="open"
        :data-side="side"
        class="w-max"
        :style="positionStyles"
        v-bind="tooltipFadeMotion"
        :transition="transition"
        @pointerenter="cancel"
        @pointerleave="scheduleHide"
      >
        <div ref="contentRef">
          <motion.div
            :id="contentId"
            role="tooltip"
            :class="tooltipStyles(rootClass)"
            :style="contentStyle"
            v-bind="{ ...attrs, ...tooltipScaleMotion }"
            :transition="transition"
          >
            <slot>{{ props.content }}</slot>
            <span
              v-if="props.arrow"
              aria-hidden="true"
              :class="tooltipArrowStyles()"
              :style="arrowStyles"
            />
          </motion.div>
        </div>
      </motion.div>
    </animate-presence>
  </teleport>
</template>

<script lang="ts">
  const SKIP_DELAY_MS = 300;

  let lastTooltipClosedAt = 0;
</script>

<script setup lang="ts">
  import { AnimatePresence, motion } from "motion-v";
  import { normalizeStyle } from "vue";
  import {
    useDelayedOpen,
    useDismissableLayer,
    useForwardedAttrs,
    usePosition,
    useShouldReduceMotion,
    useTriggerElement,
  } from "~/composables";
  import type {
    MtTooltipProps,
    MtTooltipSlots,
    MtTooltipTriggerProps,
  } from "./Tooltip.types";
  import {
    tooltipArrowStyles,
    tooltipFadeMotion,
    tooltipScaleMotion,
    tooltipStyles,
    tooltipTransition,
  } from "./Tooltip.styles";

  const props = withDefaults(defineProps<MtTooltipProps>(), {
    side: "top",
    align: "center",
    sideOffset: 6,
    openDelay: 300,
    closeDelay: 100,
  });

  defineSlots<MtTooltipSlots>();

  const open = defineModel<boolean>("open", { default: false });

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const contentStyle = computed(
    () => normalizeStyle([rootStyle.value]) as Record<string, string | number>,
  );

  const shouldReduceMotion = useShouldReduceMotion();

  const transition = computed(() =>
    shouldReduceMotion.value ? { duration: 0 } : tooltipTransition,
  );

  const ownContentId = useId();
  const contentId = computed(
    () => (attrs.value.id as string | undefined) ?? ownContentId,
  );

  const { element: triggerElement, setElement: setTriggerElement } =
    useTriggerElement();

  const isOpen = computed(() => open.value && !props.disabled);

  const {
    styles: positionStyles,
    arrowStyles,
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

  const { show, hide, scheduleShow, scheduleHide, cancel } = useDelayedOpen({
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

  const onPointerenter = (event: PointerEvent) => {
    if (event.pointerType === "touch" || props.disabled) return;

    rememberTrigger(event);

    const skipDelay = Date.now() - lastTooltipClosedAt < SKIP_DELAY_MS;

    scheduleShow(skipDelay ? 0 : props.openDelay);
  };

  const onPointerleave = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;

    scheduleHide();
  };

  const onFocus = (event: FocusEvent) => {
    const target = event.currentTarget;

    if (props.disabled || !(target instanceof HTMLElement)) return;
    if (!target.matches(":focus-visible")) return;

    rememberTrigger(event);
    show();
  };

  const triggerProps = computed<MtTooltipTriggerProps>(() => ({
    ref: setTriggerElement,
    "aria-describedby": isOpen.value ? contentId.value : undefined,
    "data-state": isOpen.value ? "open" : "closed",
    onPointerenter,
    onPointerleave,
    onPointerdown: hide,
    onFocus,
    onBlur: hide,
  }));

  watch(
    () => props.disabled,
    (isDisabled) => {
      if (isDisabled) hide();
    },
  );

  watch(isOpen, (value) => {
    if (value) return;

    lastTooltipClosedAt = Date.now();
    contentRef.value?.parentElement?.setAttribute("data-state", "closed");
  });

  onMounted(() => {
    if (props.defaultOpen) open.value = true;
  });
</script>
