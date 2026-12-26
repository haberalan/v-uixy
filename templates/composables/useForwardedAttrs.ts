import {
  computed,
  normalizeClass,
  normalizeStyle,
  useAttrs,
  type ComputedRef,
  type StyleValue,
} from "vue";

export interface UseForwardedAttrsReturn {
  rootClass: ComputedRef<string>;
  rootStyle: ComputedRef<StyleValue>;
  attrs: ComputedRef<Record<string, unknown>>;
}

export function useForwardedAttrs(): UseForwardedAttrsReturn {
  const rawAttrs = useAttrs();

  const rootClass = computed(() => normalizeClass(rawAttrs.class));

  const rootStyle = computed(
    () => normalizeStyle(rawAttrs.style) as StyleValue,
  );

  const attrs = computed(() => {
    const { class: _class, style: _style, ...rest } = rawAttrs;

    return rest;
  });

  return { rootClass, rootStyle, attrs };
}
