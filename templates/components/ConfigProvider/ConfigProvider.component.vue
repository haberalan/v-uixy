<template>
  <motion-config :reduce-motion="config.reducedMotion.value">
    <slot />
  </motion-config>
</template>

<script setup lang="ts">
  import { MotionConfig } from "motion-v";
  import {
    DEFAULT_LOCALE,
    MATCHA_CONFIG_KEY,
    provideMtConfig,
    type MtConfig,
    type MtMessages,
  } from "~/composables";
  import type { MtConfigProviderProps } from "./ConfigProvider.types";

  const props = defineProps<MtConfigProviderProps>();

  defineSlots<{
    default?: () => unknown;
  }>();

  const parent = inject(MATCHA_CONFIG_KEY, null);

  const mergeMessages = (
    inherited: MtMessages = {},
    own: MtMessages = {},
  ): MtMessages => {
    const merged: MtMessages = { ...inherited };

    for (const [namespace, messages] of Object.entries(own)) {
      merged[namespace] = { ...inherited[namespace], ...messages };
    }

    return merged;
  };

  const config: MtConfig = {
    locale: computed(
      () => props.locale ?? parent?.locale.value ?? DEFAULT_LOCALE,
    ),
    dir: computed(() => props.dir ?? parent?.dir.value ?? "ltr"),
    messages: computed(() =>
      mergeMessages(parent?.messages.value, props.messages),
    ),
    reducedMotion: computed(
      () => props.reducedMotion ?? parent?.reducedMotion.value ?? "user",
    ),
  };

  provideMtConfig(config);
</script>
