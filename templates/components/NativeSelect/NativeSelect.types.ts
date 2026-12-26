import type { MtFieldStatus, MtSize } from "~/types/field";

export type MtNativeSelectValue = string | number;

export interface MtNativeSelectOption {
  label: string;
  value: MtNativeSelectValue;
  disabled?: boolean;
}

export interface MtNativeSelectOptionGroup {
  label: string;
  options: MtNativeSelectOption[];
  disabled?: boolean;
}

export interface MtNativeSelectProps {
  options?: (MtNativeSelectOption | MtNativeSelectOptionGroup)[];
  placeholder?: string;
  size?: MtSize;
  status?: MtFieldStatus;
  label?: string;
  helperText?: string;
  errorText?: string;
  disabled?: boolean;
  required?: boolean;
  autoFocus?: boolean;
}

export interface MtNativeSelectSlots {
  default?: () => unknown;
}

export interface MtNativeSelectExposed {
  focus: () => void;
  el: HTMLSelectElement | undefined;
}
