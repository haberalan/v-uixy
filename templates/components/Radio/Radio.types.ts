import type { ComputedRef, InjectionKey } from "vue";

export type MtRadioValue = string | number | boolean;

export interface MtRadioProps {
  value: MtRadioValue;
  id?: string;
  label?: string;
  disabled?: boolean;
}

export interface MtRadioSlots {
  default?: () => unknown;
}

export interface MtRadioGroupContext {
  name: ComputedRef<string>;
  required: ComputedRef<boolean>;
  disabled: ComputedRef<boolean>;
  invalid: ComputedRef<boolean>;
  isChecked: (value: MtRadioValue) => boolean;
  select: (value: MtRadioValue) => void;
}

export const MATCHA_RADIO_GROUP_KEY: InjectionKey<MtRadioGroupContext> =
  Symbol("MtRadioGroup");
