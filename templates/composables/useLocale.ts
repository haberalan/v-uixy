import type { ComputedRef } from "vue";
import { useMtConfig, type MtDirection } from "./useConfig";

export interface UseLocaleReturn {
  locale: ComputedRef<string>;
  dir: ComputedRef<MtDirection>;
}

export function useLocale(): UseLocaleReturn {
  const { locale, dir } = useMtConfig();

  return { locale, dir };
}
