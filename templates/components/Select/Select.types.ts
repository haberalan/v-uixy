import type { MtFieldSize } from "~/types/field";

export interface MtSelectOptionType {
  label: string;
  value?: string;
  disabled?: boolean;
  children?: MtSelectOptionType[];
}

export interface MtMultipleSelectProps {
  multiple: true;
}

export interface MtSingleSelectProps {
  multiple?: false;
}

export interface MtSelectEmits {
  (event: "change", v: string): void;
  (event: "openChange", isOpen: boolean): void;
}

export type MtSelectMaxBehavior = "block" | "replace";

export type MtSelectProps = {
  options: MtSelectOptionType[];
  status: "valid" | "error" | "default";
  search?: boolean;
  multiple?: boolean;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  helperText?: string;
  errorText?: string;
  autoFocus?: boolean;
  min?: number;
  max?: number;
  maxBehavior?: MtSelectMaxBehavior;
  tree?: boolean;
  leafOnly?: boolean;
  autoOpen?: boolean;
  delay?: number;
  deselectable?: boolean;
  allowCustom?: boolean;
  clearSearchOnSelect?: boolean;
  followOnScroll?: boolean;
  size?: MtFieldSize;
} & (MtMultipleSelectProps | MtSingleSelectProps);
