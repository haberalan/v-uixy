import type { MtSize } from "~/types/field";

export interface MtLabelProps {
  for?: string;
  required?: boolean;
  disabled?: boolean;
  size?: MtSize;
}

export interface MtLabelSlots {
  default?: () => unknown;
}
