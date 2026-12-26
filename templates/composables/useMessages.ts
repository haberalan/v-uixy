import { computed, type ComputedRef } from "vue";
import { useMtConfig } from "./useConfig";

export type MtMessageParams = Record<string, string | number>;

export function formatMessage(
  template: string,
  params: MtMessageParams = {},
): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    Object.hasOwn(params, name) ? String(params[name]) : placeholder,
  );
}

export function useMessages<T extends Record<string, string>>(
  namespace: string,
  defaults: T,
  overrides?: () => Partial<T> | undefined,
): ComputedRef<T> {
  const { messages } = useMtConfig();

  return computed(() => {
    const provided: Partial<Record<string, string>> =
      messages.value[namespace] ?? {};
    const local: Partial<T> = overrides?.() ?? {};
    const result: T = { ...defaults };

    for (const key of Object.keys(defaults) as (keyof T & string)[]) {
      const value = local[key] ?? provided[key];

      if (value !== undefined) result[key] = value as T[typeof key];
    }

    return result;
  });
}
