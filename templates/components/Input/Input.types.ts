import type { InputTypeHTMLAttribute } from "vue";
import type { IconName } from "~/types/icons";
import type { MtFieldStatus, MtSize } from "~/types/field";

export type MtInputValue = string | number;

export interface MtInputProps {
  type?: InputTypeHTMLAttribute;
  size?: MtSize;
  status?: MtFieldStatus;
  label?: string;
  placeholder?: string;
  helperText?: string;
  errorText?: string;
  icon?: IconName;
  iconPosition?: "left" | "right";
  iconLabel?: string;
  disabled?: boolean;
  required?: boolean;
  autoFocus?: boolean;
}

export interface MtInputEmits {
  (event: "icon-click", mouseEvent: MouseEvent): void;
}

export interface MtInputSlots {
  leading?: () => unknown;
  trailing?: () => unknown;
}

export interface MtInputExposed {
  focus: () => void;
  el: HTMLInputElement | undefined;
}
