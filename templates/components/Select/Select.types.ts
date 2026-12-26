import type { MtFieldStatus, MtSize } from "~/types/field";

export interface MtSelectOptionType {
  label: string;
  value?: string;
  disabled?: boolean;
  children?: MtSelectOptionType[];
}

export type MtSelectMaxBehavior = "block" | "replace";

export type MtSelectValue<Multiple extends boolean = false> =
  Multiple extends true ? string[] : string;

export interface MtSelectBaseProps {
  options: MtSelectOptionType[];
  id?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  status?: MtFieldStatus;
  size?: MtSize;
  label?: string;
  placeholder?: string;
  helperText?: string;
  errorText?: string;
  autoFocus?: boolean;
  defaultOpen?: boolean;
  search?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  createText?: string;
  allowCustom?: boolean;
  clearSearchOnSelect?: boolean;
  deselectable?: boolean;
  min?: number;
  max?: number;
  maxBehavior?: MtSelectMaxBehavior;
  tree?: boolean;
  leafOnly?: boolean;
}

export type MtSelectProps<Multiple extends boolean = false> =
  MtSelectBaseProps & {
    multiple?: Multiple & boolean;
    defaultValue?: MtSelectValue<Multiple>;
  };

export interface MtSelectEmits<Multiple extends boolean = false> {
  change: [value: MtSelectValue<Multiple>];
}

export interface MtSelectOptionSlotProps {
  option: MtSelectOptionType;
  selected: boolean;
  active: boolean;
}

export interface MtSelectSlots {
  option?: (props: MtSelectOptionSlotProps) => unknown;
  value?: (props: { selected: MtSelectOptionType[] }) => unknown;
  empty?: (props: { search: string }) => unknown;
}

export interface MtSelectExposed {
  focus: () => void;
  open: () => void;
  close: () => void;
  el: HTMLButtonElement | undefined;
}

export interface MtSelectRow {
  key: string;
  value: string;
  label: string;
  option: MtSelectOptionType;
  depth: number;
  parent?: string;
  hasChildren: boolean;
  expanded: boolean;
  disabled: boolean;
  setSize: number;
  posInSet: number;
  create?: boolean;
}

export type MtSelectRowState = "checked" | "unchecked" | "mixed";
