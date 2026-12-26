<template>
  <component
    :is="iconComponent"
    v-bind="attrs"
    :class="iconStyles({ size: props.size }, rootClass)"
    :style="rootStyle"
    :role="props.label ? 'img' : undefined"
    :aria-label="props.label"
    :aria-hidden="props.label ? undefined : 'true'"
    focusable="false"
  />
</template>

<script lang="ts">
  import {
    defineAsyncComponent,
    h,
    type Component,
    type FunctionalComponent,
  } from "vue";
  import { ICONS, type IconName } from "~/types/icons";

  type IconLoader = () => Promise<Component>;

  const loadersByPath = import.meta.glob<Component>("~/assets/icons/**/*.svg", {
    import: "default",
  });

  function getFileName(path: string): string {
    const fileName = path.split("/").pop() ?? "";
    return fileName.replace(/\.svg$/, "");
  }

  const loadersByFileName = new Map<string, IconLoader>(
    Object.entries(loadersByPath).map(([path, loader]) => [
      getFileName(path),
      loader,
    ]),
  );

  const IconPlaceholder: FunctionalComponent = (_props, { attrs }) =>
    h("svg", { viewBox: "0 0 24 24", ...attrs });

  IconPlaceholder.props = ["error"];

  const asyncIconCache = new Map<string, Component>();

  function getIconComponent(name: IconName): Component {
    const fileName = ICONS[name];
    const cachedIcon = asyncIconCache.get(fileName);
    if (cachedIcon) return cachedIcon;

    const loader = loadersByFileName.get(fileName);

    if (!loader) {
      if (import.meta.dev) console.warn(`[MtIcon] unknown icon "${name}"`);
      return IconPlaceholder;
    }

    const asyncIcon = defineAsyncComponent({
      loader,
      loadingComponent: IconPlaceholder,
      errorComponent: IconPlaceholder,
      delay: 0,
      onError(_error, retry, fail, attempts) {
        if (attempts <= 1) {
          retry();
        } else {
          fail();
        }
      },
    });

    asyncIconCache.set(fileName, asyncIcon);
    return asyncIcon;
  }

  export function preloadIcons(...iconNames: IconName[]) {
    const downloads = iconNames.map((iconName) => {
      const loader = loadersByFileName.get(ICONS[iconName]);
      return loader?.();
    });

    return Promise.all(downloads);
  }
</script>

<script lang="ts" setup>
  import { useForwardedAttrs } from "~/composables";
  import type { MtIconProps } from "./Icon.types";
  import { iconStyles } from "./Icon.styles";

  const props = withDefaults(defineProps<MtIconProps>(), {
    size: "md",
  });

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const iconComponent = computed(() => getIconComponent(props.name));
</script>
