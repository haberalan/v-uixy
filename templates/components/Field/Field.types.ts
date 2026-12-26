import type { MtFieldStatus, MtSize } from "~/types/field";

export interface MtFieldProps {
  id?: string;
  label?: string;
  description?: string;
  error?: string;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  size?: MtSize;
}

export interface MtFieldSlotProps {
  id: string;
  describedBy: string | undefined;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
}

export interface MtFieldSlots {
  default?: (props: MtFieldSlotProps) => unknown;
  label?: () => unknown;
  description?: () => unknown;
  error?: () => unknown;
}

export interface MtFieldMessageProps {
  id?: string;
  text?: string;
  status?: MtFieldStatus;
  size?: MtSize;
}

export interface MtFieldMessageSlots {
  default?: () => unknown;
}
