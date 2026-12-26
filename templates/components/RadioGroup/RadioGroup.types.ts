import type { MtRadioValue } from "../Radio";

export type MtRadioGroupOrientation = "horizontal" | "vertical";

export interface MtRadioGroupProps {
  id?: string;
  name?: string;
  defaultValue?: MtRadioValue;
  orientation?: MtRadioGroupOrientation;
  required?: boolean;
  disabled?: boolean;
  invalid?: boolean;
}

export interface MtRadioGroupSlots {
  default?: () => unknown;
}
