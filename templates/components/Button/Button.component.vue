<template>
  <component
    :is="props.link ? MtLink : 'button'"
    ref="rootRef"
    v-bind="rootBindings"
    :class="
      buttonStyles(
        { variant, size: props.size, rounded: props.rounded },
        rootClass,
      )
    "
    :style="rootStyle"
    :aria-busy="props.loading || undefined"
    :aria-disabled="props.loading || attrs['aria-disabled']"
    :data-disabled="props.disabled || undefined"
    :data-loading="props.loading || undefined"
    @click="handleClick"
  >
    <animate-presence :initial="false">
      <motion.span
        v-if="props.loading"
        :class="spinnerStyles()"
        :initial="{ opacity: 0 }"
        :animate="{ opacity: 1 }"
        :exit="{ opacity: 0 }"
        :transition="{ ease: 'easeInOut', duration: 0.15 }"
      >
        <mt-loader size="sm" decorative />
      </motion.span>
    </animate-presence>

    <motion.span
      :class="contentStyles()"
      :initial="false"
      :animate="{ opacity: props.loading ? 0 : 1 }"
      :transition="{ ease: 'easeInOut', duration: 0.15 }"
    >
      <slot name="leading">
        <mt-icon
          v-if="props.icon && props.iconPosition === 'left'"
          :name="props.icon"
          :class="iconStyles({ size: props.size, position: 'left' })"
        />
      </slot>
      <slot />
      <slot name="trailing">
        <mt-icon
          v-if="props.icon && props.iconPosition === 'right'"
          :name="props.icon"
          :class="iconStyles({ size: props.size, position: 'right' })"
        />
      </slot>
    </motion.span>

    <span v-if="props.loading" class="sr-only">{{ t.loading }}</span>
  </component>
</template>

<script setup lang="ts">
  import type { ComponentPublicInstance } from "vue";
  import { AnimatePresence, motion } from "motion-v";
  import { useForwardedAttrs, useMessages } from "~/composables";
  import { MtLink } from "../Link";
  import { MtLoader } from "../Loader";
  import { MtIcon } from "../Icon";
  import type {
    MtButtonEmits,
    MtButtonLegacyVariant,
    MtButtonProps,
    MtButtonSlots,
    MtButtonVariant,
  } from "./Button.types";
  import { BUTTON_MESSAGES } from "./Button.messages";
  import {
    buttonStyles,
    contentStyles,
    iconStyles,
    spinnerStyles,
  } from "./Button.styles";

  const BUTTON_VARIANTS: Record<
    MtButtonVariant | MtButtonLegacyVariant,
    MtButtonVariant
  > = {
    default: "default",
    secondary: "secondary",
    outline: "outline",
    ghost: "ghost",
    link: "link",
    destructive: "destructive",
    primary: "default",
    tertiary: "outline",
    quaternary: "ghost",
  };

  const props = withDefaults(defineProps<MtButtonProps>(), {
    variant: "default",
    size: "md",
    iconPosition: "left",
    type: "button",
  });

  const emit = defineEmits<MtButtonEmits>();

  defineSlots<MtButtonSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("button", BUTTON_MESSAGES, () => ({
    loading: props.loadingLabel,
  }));

  const rootRef = ref<ComponentPublicInstance | HTMLElement | null>(null);

  const el = computed<HTMLElement | null>(() => {
    const root = rootRef.value;

    if (root && "$el" in root) return root.$el as HTMLElement;

    return root;
  });

  const variant = computed(() => BUTTON_VARIANTS[props.variant]);

  const rootBindings = computed(() => {
    if (props.link) {
      return {
        ...attrs.value,
        ...props.link,
        raw: true,
        disabled: props.disabled || props.loading,
      };
    }

    return {
      ...attrs.value,
      type: props.type,
      disabled: props.disabled,
    };
  });

  function handleClick(event: MouseEvent) {
    if (props.disabled || props.loading) {
      event.preventDefault();
      return;
    }

    emit("click", event);
  }

  function focus(options?: FocusOptions) {
    el.value?.focus(options);
  }

  defineExpose({ el, focus });
</script>
