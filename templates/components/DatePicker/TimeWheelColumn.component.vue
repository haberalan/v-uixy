<template>
  <div class="relative">
    <div
      ref="container"
      role="spinbutton"
      :tabindex="props.disabled ? -1 : 0"
      :aria-label="props.segment.label"
      :aria-valuenow="props.segment.value ?? undefined"
      :aria-valuemin="props.segment.min"
      :aria-valuemax="props.segment.max"
      :aria-valuetext="props.segment.valueText"
      :aria-disabled="props.disabled || undefined"
      :data-disabled="props.disabled || undefined"
      :class="timeWheelColumnStyles({ disabled: props.disabled })"
      :style="{
        height: `${props.itemHeight * props.visibleCount}px`,
        scrollSnapType: 'y mandatory',
      }"
      @scroll="onScroll"
      @keydown="emit('keydown', $event)"
    >
      <div :style="{ height: `${spacer}px` }" />
      <div
        v-for="(option, index) in props.segment.options"
        :key="option"
        aria-hidden="true"
        :class="timeWheelItemStyles()"
        :style="itemStyle(index)"
        @click="selectIndex(index)"
      >
        {{ props.format(option) }}
      </div>
      <div :style="{ height: `${spacer}px` }" />
    </div>
    <div
      aria-hidden="true"
      :class="timeWheelFocusStyles()"
      :style="{ height: `${props.itemHeight}px` }"
    />
  </div>
</template>

<script setup lang="ts">
  import { useShouldReduceMotion, type MtTimeSegment } from "~/composables";
  import {
    timeWheelColumnStyles,
    timeWheelFocusStyles,
    timeWheelItemStyles,
  } from "./DatePicker.styles";

  const props = withDefaults(
    defineProps<{
      segment: MtTimeSegment;
      format: (value: number) => string;
      disabled?: boolean;
      itemHeight?: number;
      visibleCount?: number;
    }>(),
    {
      itemHeight: 34,
      visibleCount: 5,
    },
  );

  const emit = defineEmits<{
    select: [value: number];
    keydown: [event: KeyboardEvent];
  }>();

  const containerRef = useTemplateRef<HTMLElement>("container");

  const shouldReduceMotion = useShouldReduceMotion();

  const scrollTop = ref(0);

  const spacer = computed(
    () => (props.itemHeight * (props.visibleCount - 1)) / 2,
  );

  const currentIndex = computed(() => {
    const { options, value } = props.segment;

    if (value === null) return 0;

    const exact = options.indexOf(value);

    if (exact !== -1) return exact;

    const nextIndex = options.findIndex((option) => option > value);

    return nextIndex === -1 ? options.length - 1 : nextIndex;
  });

  const itemStyle = (index: number) => {
    const distance =
      Math.abs(index * props.itemHeight - scrollTop.value) / props.itemHeight;

    return {
      height: `${props.itemHeight}px`,
      lineHeight: `${props.itemHeight}px`,
      scrollSnapAlign: "center",
      opacity: Math.max(0.25, 1 - distance * 0.32),
      transform: `scale(${Math.max(0.78, 1 - distance * 0.12)})`,
    };
  };

  let settleTimer: ReturnType<typeof setTimeout> | undefined;
  let frameId = 0;

  const indexAtScrollPosition = (el: HTMLElement) =>
    Math.max(
      0,
      Math.min(
        props.segment.options.length - 1,
        Math.round(el.scrollTop / props.itemHeight),
      ),
    );

  const commitIndex = (index: number) => {
    const value = props.segment.options[index];

    if (value !== undefined && value !== props.segment.value) {
      emit("select", value);
    }

    nextTick(() => scrollToIndex(currentIndex.value, true));
  };

  const settle = () => {
    const el = containerRef.value;

    if (!el || props.disabled) return;

    const index = indexAtScrollPosition(el);

    if (index === currentIndex.value) return;

    commitIndex(index);
  };

  const onScroll = () => {
    const el = containerRef.value;

    if (!el) return;

    if (!frameId) {
      frameId = requestAnimationFrame(() => {
        scrollTop.value = el.scrollTop;
        frameId = 0;
      });
    }

    clearTimeout(settleTimer);
    settleTimer = setTimeout(settle, 110);
  };

  const scrollToIndex = (index: number, smooth: boolean) => {
    const el = containerRef.value;

    if (!el) return;

    const top = index * props.itemHeight;

    if (Math.abs(el.scrollTop - top) < 1) return;

    el.scrollTo({
      top,
      behavior: smooth && !shouldReduceMotion.value ? "smooth" : "auto",
    });
  };

  const selectIndex = (index: number) => {
    if (!props.disabled) commitIndex(index);
  };

  onMounted(() => {
    const el = containerRef.value;

    if (!el) return;

    el.scrollTop = currentIndex.value * props.itemHeight;
    scrollTop.value = el.scrollTop;
  });

  watch(currentIndex, (index) => scrollToIndex(index, true));

  onBeforeUnmount(() => {
    clearTimeout(settleTimer);
    cancelAnimationFrame(frameId);
  });
</script>
