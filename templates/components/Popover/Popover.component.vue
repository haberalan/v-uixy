<template>
  <slot name="trigger" :props="triggerProps" :open="isOpen" :close="close" />
  <teleport to="body">
    <transition
      v-bind="popoverTransition"
      :css="!shouldReduceMotion"
      @before-leave="markClosed"
    >
      <div
        v-if="isOpen"
        :id="contentId"
        ref="contentRef"
        role="dialog"
        tabindex="-1"
        data-matcha-overlay
        data-state="open"
        :data-side="side"
        :data-align="props.align"
        :aria-label="props.label"
        :aria-labelledby="props.label ? undefined : triggerElement?.id"
        :class="popoverStyles(rootClass)"
        :style="[rootStyle, positionStyles]"
        v-bind="attrs"
        @keydown="onContentKeydown"
        @click="onContentClick"
      >
        <slot :close="close" />
      </div>
    </transition>
  </teleport>
</template>

<script setup lang="ts">
  import {
    getOverlaysAbove,
    getTabbables,
    useDismissableLayer,
    useFocusScope,
    useForwardedAttrs,
    usePosition,
    useShouldReduceMotion,
    useTriggerElement,
  } from "~/composables";
  import type {
    MtPopoverProps,
    MtPopoverSlots,
    MtPopoverTriggerProps,
  } from "./Popover.types";
  import { popoverStyles, popoverTransition } from "./Popover.styles";

  const props = withDefaults(defineProps<MtPopoverProps>(), {
    side: "bottom",
    align: "center",
    sideOffset: 6,
  });

  defineSlots<MtPopoverSlots>();

  const open = defineModel<boolean>("open", { default: false });

  defineOptions({
    inheritAttrs: false,
  });

  const GROUP_EVENT = "matcha:popover-group-open";

  interface GroupEventDetail {
    id: string;
    group: string;
  }

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const shouldReduceMotion = useShouldReduceMotion();

  const instanceId = useId();
  const triggerId = useId();
  const ownContentId = useId();
  const contentId = computed(
    () => (attrs.value.id as string | undefined) ?? ownContentId,
  );

  const { element: triggerElement, setElement: setTriggerElement } =
    useTriggerElement();

  const isOpen = computed(() => open.value);

  let restoreFocusOnClose = true;

  const {
    styles: positionStyles,
    refElement: contentRef,
    side,
    zIndex,
    isTop,
    isPositioned,
  } = usePosition({
    trigger: triggerElement,
    open: isOpen,
    direction: () => props.side,
    align: () => props.align,
    gap: () => props.sideOffset,
  });

  useFocusScope(contentRef, {
    enabled: () => isOpen.value && isPositioned.value,
    trap: () => props.trapFocus,
    restoreFocus: () => restoreFocusOnClose,
  });

  const setOpen = (value: boolean, restoreFocus = true) => {
    restoreFocusOnClose = restoreFocus;
    open.value = value;
  };

  const close = () => setOpen(false);

  const toggle = (event: MouseEvent) => {
    if (!triggerElement.value && event.currentTarget instanceof HTMLElement) {
      triggerElement.value = event.currentTarget;
    }

    setOpen(!open.value);
  };

  useDismissableLayer({
    enabled: isOpen,
    isTop,
    elements: () => [
      triggerElement.value,
      contentRef.value,
      ...getOverlaysAbove(zIndex.value, contentRef.value),
    ],
    onEscape: close,
    onPointerDownOutside: () => setOpen(false, false),
  });

  const focusAfterTrigger = () => {
    const trigger = triggerElement.value;
    const content = contentRef.value;

    if (!trigger) return;

    const next = getTabbables(document.body).find((el) => {
      const position = trigger.compareDocumentPosition(el);

      return (
        Boolean(position & Node.DOCUMENT_POSITION_FOLLOWING) &&
        !trigger.contains(el) &&
        !content?.contains(el)
      );
    });

    (next ?? trigger).focus();
  };

  const onContentKeydown = (event: KeyboardEvent) => {
    const content = contentRef.value;

    if (event.key !== "Tab" || props.trapFocus || !content) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const tabbables = getTabbables(content);
    const active = document.activeElement;

    const isLeavingForward =
      !event.shiftKey &&
      (tabbables.length === 0 || active === tabbables.at(-1));

    const isLeavingBackward =
      event.shiftKey &&
      (tabbables.length === 0 || active === tabbables[0] || active === content);

    if (isLeavingForward) {
      event.preventDefault();
      setOpen(false, false);
      focusAfterTrigger();
    } else if (isLeavingBackward) {
      event.preventDefault();
      close();
    }
  };

  const onContentClick = () => {
    if (props.closeOnClick) close();
  };

  const markClosed = (el: Element) => {
    (el as HTMLElement).dataset.state = "closed";
  };

  const triggerProps = computed<MtPopoverTriggerProps>(() => ({
    ref: setTriggerElement,
    id: triggerId,
    "aria-haspopup": "dialog",
    "aria-expanded": isOpen.value,
    "aria-controls": isOpen.value ? contentId.value : undefined,
    "data-state": isOpen.value ? "open" : "closed",
    onClick: toggle,
  }));

  watch(isOpen, (value) => {
    if (!value) return;

    restoreFocusOnClose = true;

    if (!props.group) return;

    const detail: GroupEventDetail = { id: instanceId, group: props.group };

    window.dispatchEvent(new CustomEvent(GROUP_EVENT, { detail }));
  });

  const onGroupOpen = (event: Event) => {
    const { id, group } = (event as CustomEvent<GroupEventDetail>).detail;

    if (props.group && group === props.group && id !== instanceId) {
      setOpen(false, false);
    }
  };

  onMounted(() => {
    window.addEventListener(GROUP_EVENT, onGroupOpen);

    if (props.defaultOpen) open.value = true;
  });

  onBeforeUnmount(() => {
    window.removeEventListener(GROUP_EVENT, onGroupOpen);
  });
</script>
