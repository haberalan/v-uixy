<template>
  <mt-link
    v-if="props.link"
    data-badge
    :class="
      linkStyles({
        shape: props.shape,
        disabled: !!props.disabled,
      })
    "
    :tabindex="props.disabled ? -1 : 0"
    v-bind="{ ...props.link, ...filteredAttrs }"
  >
    <div
      :class="
        badgeStyles(
          {
            variant: props.variant,
            size: props.size,
            shape: props.shape,
            clickable: !!props.link,
          },
          $attrs.class as string
        )
      "
    >
      <mt-icon
        v-if="props.icon"
        :name="props.icon"
        :class="
          iconStyles({
            size: props.size,
            position: props.iconPosition ?? 'left',
          })
        "
      />
      <slot />
    </div>
  </mt-link>
  <template v-else>
    <div
      :tabindex="props.disabled || !$attrs.onClick ? -1 : 0"
      :class="
        badgeStyles(
          {
            variant: props.variant,
            size: props.size,
            shape: props.shape,
            clickable: !!$attrs.onClick,
          },
          $attrs.class as string
        )
      "
      data-badge
      v-bind="filteredAttrs"
    >
      <mt-icon
        v-if="props.icon"
        :name="props.icon"
        :class="
          iconStyles({
            size: props.size,
            position: props.iconPosition ?? 'left',
          })
        "
      />
      <slot />
    </div>
  </template>
</template>

<script setup lang="ts">
  import { MtLink } from "../Link";
  import { MtIcon } from "../Icon";
  import type { MtBadgeProps } from "./Badge.types";
  import { badgeStyles, linkStyles, iconStyles } from "./Badge.styles";

  const props = defineProps<MtBadgeProps>();

  defineOptions({
    inheritAttrs: false,
  });

  const attrs = useAttrs();

  const filteredAttrs = computed(() => {
    const { class: _, ...rest } = attrs;

    return rest;
  });
</script>
