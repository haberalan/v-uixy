import type { MtSize } from "~/types/field";

export interface MtSwitchProps {
  id?: string;
  label?: string;
  name?: string;
  value?: string;
  size?: MtSize;
  required?: boolean;
  disabled?: boolean;
  invalid?: boolean;
}

export interface MtSwitchSlots {
  default?: () => unknown;
}
