import type { MtFieldStatus, MtSize } from "~/types/field";

export interface MtNumberFieldProps {
  min?: number;
  max?: number;
  step?: number;
  largeStep?: number;
  formatOptions?: Intl.NumberFormatOptions;
  locale?: string;
  size?: MtSize;
  status?: MtFieldStatus;
  label?: string;
  placeholder?: string;
  helperText?: string;
  errorText?: string;
  name?: string;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  autoFocus?: boolean;
  incrementLabel?: string;
  decrementLabel?: string;
}

export interface MtNumberFieldExposed {
  focus: () => void;
  el: HTMLInputElement | undefined;
}
