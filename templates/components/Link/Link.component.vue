<template>
  <a
    v-if="props.disabled"
    v-bind="attrs"
    :class="linkClass"
    :style="rootStyle"
    role="link"
    aria-disabled="true"
    data-disabled
  >
    <slot v-bind="EMPTY_SLOT_PROPS" />
  </a>
  <nuxt-link v-else v-bind="nuxtLinkBindings" v-slot="slotProps">
    <slot v-bind="toSlotProps(slotProps)" />
  </nuxt-link>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import type { MtLinkProps, MtLinkSlotProps, MtLinkSlots } from "./Link.types";
  import { linkStyles } from "./Link.styles";

  const props = withDefaults(defineProps<MtLinkProps>(), {
    custom: undefined,
    external: undefined,
    noPrefetch: undefined,
    noRel: undefined,
    prefetch: undefined,
    replace: undefined,
    viewTransition: undefined,
  });

  defineSlots<MtLinkSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const EMPTY_SLOT_PROPS: MtLinkSlotProps = {
    href: null,
    navigate: () => Promise.resolve(),
    isActive: false,
    isExactActive: false,
  };

  const linkClass = computed(() =>
    linkStyles({ raw: props.raw }, rootClass.value),
  );

  const nuxtLinkBindings = computed(() => {
    const { disabled: _disabled, raw: _raw, ...linkProps } = props;

    if (props.custom) return linkProps;

    return {
      ...attrs.value,
      ...linkProps,
      class: linkClass.value,
      style: rootStyle.value,
    };
  });

  function toSlotProps(
    slotProps: Partial<MtLinkSlotProps> | undefined,
  ): MtLinkSlotProps {
    return { ...EMPTY_SLOT_PROPS, ...slotProps };
  }
</script>
