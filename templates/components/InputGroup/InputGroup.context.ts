import { inject, type ComputedRef, type InjectionKey } from "vue";
import type { MtSize } from "~/types/field";

export interface MtInputGroupContext {
  size: ComputedRef<MtSize>;
  focusControl: () => void;
}

export const MATCHA_INPUT_GROUP_KEY: InjectionKey<MtInputGroupContext> =
  Symbol("MtInputGroup");

export function useInputGroupContext(): MtInputGroupContext | null {
  return inject(MATCHA_INPUT_GROUP_KEY, null);
}
