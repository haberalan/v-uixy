import type { IconName } from "~/types/icons";
import type { MtSize } from "~/types/field";
import type { MtToggleGroupItemValue } from "../ToggleGroup";

export type MtToggleVariant = "default" | "outline";

export interface MtToggleProps {
  value?: MtToggleGroupItemValue;
  icon?: IconName;
  label?: string;
  variant?: MtToggleVariant;
  size?: MtSize;
  disabled?: boolean;
}

export interface MtToggleSlots {
  default?: () => unknown;
}
