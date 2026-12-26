<template>
  <animate-presence :initial="false">
    <motion.div
      v-if="props.text || $slots.default"
      class="overflow-hidden"
      :initial="{ height: 0, opacity: 0 }"
      :animate="{ height: 'auto', opacity: 1 }"
      :exit="{ height: 0, opacity: 0 }"
      :transition="getTransition(0.15)"
    >
      <animate-presence mode="wait" :initial="false">
        <motion.div
          :key="`${status}:${props.text ?? ''}`"
          :initial="{ opacity: 0, y: -4 }"
          :animate="{ opacity: 1, y: 0 }"
          :exit="{ opacity: 0, y: 4 }"
          :transition="getTransition(0.12)"
        >
          <p
            v-bind="attrs"
            :id="props.id"
            :role="status === 'error' ? 'alert' : undefined"
            :class="fieldMessageStyles({ status, size }, rootClass)"
            :style="rootStyle"
          >
            <slot>{{ props.text }}</slot>
          </p>
        </motion.div>
      </animate-presence>
    </motion.div>
  </animate-presence>
</template>

<script setup lang="ts">
  import { AnimatePresence, motion } from "motion-v";
  import { useForwardedAttrs, useShouldReduceMotion } from "~/composables";
  import type {
    MtFieldMessageProps,
    MtFieldMessageSlots,
  } from "./Field.types";
  import { fieldMessageStyles } from "./Field.styles";

  const props = defineProps<MtFieldMessageProps>();

  defineSlots<MtFieldMessageSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const shouldReduceMotion = useShouldReduceMotion();

  const getTransition = (duration: number) => ({
    duration: shouldReduceMotion.value ? 0 : duration,
    ease: "easeInOut" as const,
  });

  const status = computed(() => props.status ?? "default");

  const size = computed(() => props.size ?? "md");
</script>
