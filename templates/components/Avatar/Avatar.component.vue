<template>
  <span
    v-bind="attrs"
    :role="status === 'loaded' ? undefined : 'img'"
    :aria-label="status === 'loaded' ? undefined : props.alt"
    :data-status="status"
    :class="avatarStyles({ size: props.size, shape: props.shape }, rootClass)"
    :style="rootStyle"
  >
    <span
      v-if="status !== 'loaded'"
      aria-hidden="true"
      :class="avatarFallbackStyles()"
    >
      <slot name="fallback" :initials="initials" :status="status">
        {{ initials }}
      </slot>
    </span>
    <img
      v-if="props.src && status !== 'error'"
      ref="imageRef"
      :src="props.src"
      :alt="props.alt"
      :loading="props.loading"
      :class="avatarImageStyles({ loaded: status === 'loaded' })"
      @load="status = 'loaded'"
      @error="status = 'error'"
    />
  </span>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import {
    avatarFallbackStyles,
    avatarImageStyles,
    avatarStyles,
  } from "./Avatar.styles";
  import type {
    MtAvatarProps,
    MtAvatarSlots,
    MtAvatarStatus,
  } from "./Avatar.types";

  const props = withDefaults(defineProps<MtAvatarProps>(), {
    size: "md",
    shape: "circle",
  });

  defineSlots<MtAvatarSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const imageRef = ref<HTMLImageElement>();

  const status = ref<MtAvatarStatus>(props.src ? "loading" : "error");

  const initials = computed(() =>
    props.alt
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word.charAt(0))
      .slice(0, 2)
      .join("")
      .toUpperCase(),
  );

  const syncWithImage = () => {
    const image = imageRef.value;

    if (!image || !image.complete) return;

    status.value = image.naturalWidth > 0 ? "loaded" : "error";
  };

  watch(
    () => props.src,
    async (src) => {
      status.value = src ? "loading" : "error";

      await nextTick();
      syncWithImage();
    },
  );

  onMounted(syncWithImage);
</script>
