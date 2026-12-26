import type { MtFieldStatus, MtSize } from "~/types/field";
import type { MtSelectOptionType } from "../Select";

export type MtComboboxOption = Omit<MtSelectOptionType, "children">;

export type MtComboboxValue<Multiple extends boolean = false> =
  Multiple extends true ? string[] : string;

export type MtComboboxFilter = (
  option: MtComboboxOption,
  query: string,
) => boolean;

export interface MtComboboxBaseProps {
  options: MtComboboxOption[];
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
  openOnFocus?: boolean;
  creatable?: boolean;
  loading?: boolean;
  filter?: boolean | MtComboboxFilter;
  deselectable?: boolean;
  max?: number;
  emptyText?: string;
  createText?: string;
  loadingText?: string;
}

export type MtComboboxProps<Multiple extends boolean = false> =
  MtComboboxBaseProps & {
    multiple?: Multiple & boolean;
    defaultValue?: MtComboboxValue<Multiple>;
  };

export interface MtComboboxEmits<Multiple extends boolean = false> {
  change: [value: MtComboboxValue<Multiple>];
  create: [value: string];
}

export interface MtComboboxOptionSlotProps {
  option: MtComboboxOption;
  selected: boolean;
  active: boolean;
}

export interface MtComboboxSlots {
  option?: (props: MtComboboxOptionSlotProps) => unknown;
  empty?: (props: { search: string }) => unknown;
}

export interface MtComboboxExposed {
  focus: () => void;
  open: () => void;
  close: () => void;
  el: HTMLInputElement | undefined;
}

export interface MtComboboxRow {
  key: string;
  value: string;
  label: string;
  option: MtComboboxOption;
  disabled: boolean;
  create?: boolean;
}
