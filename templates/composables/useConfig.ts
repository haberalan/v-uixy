import {
  computed,
  inject,
  onMounted,
  onScopeDispose,
  provide,
  ref,
  type ComputedRef,
  type InjectionKey,
} from "vue";

export type MtDirection = "ltr" | "rtl";

export type MtReducedMotion = "user" | "always" | "never";

export type MtMessages = Record<string, Record<string, string> | undefined>;

export interface MtConfig {
  locale: ComputedRef<string>;
  dir: ComputedRef<MtDirection>;
  messages: ComputedRef<MtMessages>;
  reducedMotion: ComputedRef<MtReducedMotion>;
}

export const DEFAULT_LOCALE = "en-US";

export const MATCHA_CONFIG_KEY: InjectionKey<MtConfig> = Symbol("MtConfig");

export function provideMtConfig(config: MtConfig) {
  provide(MATCHA_CONFIG_KEY, config);
}

export function useMtConfig(): MtConfig {
  const config = inject(MATCHA_CONFIG_KEY, null);

  if (config) return config;

  return {
    locale: computed(() => DEFAULT_LOCALE),
    dir: computed(() => "ltr"),
    messages: computed(() => ({})),
    reducedMotion: computed(() => "user"),
  };
}

export function useShouldReduceMotion(): ComputedRef<boolean> {
  const { reducedMotion } = useMtConfig();
  const prefersReducedMotion = ref(false);

  let query: MediaQueryList | null = null;

  const update = () => {
    prefersReducedMotion.value = query?.matches ?? false;
  };

  onMounted(() => {
    query = window.matchMedia("(prefers-reduced-motion: reduce)");
    query.addEventListener("change", update);
    update();
  });

  onScopeDispose(() => query?.removeEventListener("change", update));

  return computed(() => {
    if (reducedMotion.value === "always") return true;
    if (reducedMotion.value === "never") return false;

    return prefersReducedMotion.value;
  });
}
