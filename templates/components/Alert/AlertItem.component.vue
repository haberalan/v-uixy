<template>
  <mt-card
    class="relative flex w-full items-center justify-between gap-8 overflow-hidden bg-gray-200 py-4 shadow-xs dark:bg-black"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <div class="flex gap-4">
      <mt-icon v-if="props.icon" :name="props.icon" class="size-6 shrink-0" />
      <div class="flex flex-col gap-1">
        <p class="text-lg font-500">{{ props.label }}</p>
        <div
          v-if="props.content"
          class="text-sm text-gray-700 dark:text-gray-300"
        >
          {{ props.content }}
        </div>
      </div>
    </div>
    <div v-if="props.action">
      <mt-button v-bind="props.action" />
    </div>
    <div v-if="props.showClose" class="absolute right-2 top-1">
      <mt-icon-button
        icon="close"
        variant="quaternary"
        size="sm"
        @click="emit('close-alert')"
      />
    </div>
    <motion.div
      v-if="props.timer"
      class="absolute bottom-0 left-0 h-[2px] bg-black dark:bg-gray-100"
      :style="{ width }"
    />
  </mt-card>
</template>

<script setup lang="ts">
  import {
    motion,
    useMotionValue,
    animate,
    type AnimationPlaybackControls,
  } from "motion-v";
  import { MtButton, MtIconButton, MtIcon, MtCard } from "..";
  import type { MtAlertItemProps, MtAlertItemEmits } from "./Alert.types";

  const props = defineProps<MtAlertItemProps>();

  const emit = defineEmits<MtAlertItemEmits>();

  const width = useMotionValue("100%");

  let controls: AnimationPlaybackControls | undefined;

  onMounted(() => {
    controls = animate(width, "0%", {
      duration: 8,
      ease: "linear",
    });
  });

  const handleMouseEnter = () => {
    controls?.pause();
    emit("pause-timer");
  };

  const handleMouseLeave = () => {
    controls?.play();
    emit("resume-timer");
  };
</script>
