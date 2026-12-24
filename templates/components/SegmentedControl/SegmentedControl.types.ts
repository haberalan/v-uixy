import type { IconName } from "~/types/icons";

export interface MtSegmentedOption {
  label?: string;
  value: string | number;
  icon?: IconName;
  disabled?: boolean;
  ariaLabel?: string;
}

export interface MtSegmentedControlProps {
  options: MtSegmentedOption[];
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  fullWidth?: boolean;
}
