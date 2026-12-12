<template>
  <component v-if="iconComponent" :is="iconComponent" />
</template>

<script lang="ts">
  import { defineAsyncComponent, h, type Component } from "vue";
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

  const IconPlaceholder: Component = (_props, { attrs }) =>
    h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", ...attrs });

  const asyncIconCache = new Map<string, Component>();

  function getIconComponent(fileName: string): Component | null {
    const cachedIcon = asyncIconCache.get(fileName);
    if (cachedIcon) return cachedIcon;

    const loader = loadersByFileName.get(fileName);
    if (!loader) return null;

    const asyncIcon = defineAsyncComponent({
      loader,
      loadingComponent: IconPlaceholder,
      delay: 0,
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
  import { computed } from "vue";
  import type { UixyIconProps } from "./Icon.types";

  const props = defineProps<UixyIconProps>();

  const iconComponent = computed(() => getIconComponent(ICONS[props.name]));
</script>
