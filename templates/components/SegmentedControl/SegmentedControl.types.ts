import type { IconName } from "~/types/icons";
import type { MtSize } from "~/types/field";

export type MtSegmentedValue = string | number;

export interface MtSegmentedOption {
  label?: string;
  value: MtSegmentedValue;
  icon?: IconName;
  disabled?: boolean;
  ariaLabel?: string;
}

export interface MtSegmentedControlProps {
  options: MtSegmentedOption[];
  label?: string;
  defaultValue?: MtSegmentedValue;
  id?: string;
  name?: string;
  size?: MtSize;
  disabled?: boolean;
  fullWidth?: boolean;
}

export interface MtSegmentedControlItemProps {
  option: MtSegmentedOption;
  size: MtSize;
  fullWidth: boolean;
  pillLayoutId: string;
}
