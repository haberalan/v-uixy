import type { MtSize } from "~/types/field";

export type MtCheckboxValue = boolean | "indeterminate";

export interface MtCheckboxProps {
  id?: string;
  label?: string;
  name?: string;
  value?: string;
  required?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  size?: MtSize;
}

export interface MtCheckboxSlots {
  default?: () => unknown;
}
