import type { InputTypeHTMLAttribute } from "vue";
import type { IconName } from "~/types/icons";
import type { MtFieldStatus, MtSize } from "~/types/field";

export type MtInputGroupValue = string | number;

export type MtInputGroupAddonAlign =
  "inline-start" | "inline-end" | "block-start" | "block-end";

export interface MtInputGroupProps {
  size?: MtSize;
}

export interface MtInputGroupAddonProps {
  align?: MtInputGroupAddonAlign;
}

export interface MtInputGroupInputProps {
  type?: InputTypeHTMLAttribute;
  size?: MtSize;
  status?: MtFieldStatus;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  autoFocus?: boolean;
}

export interface MtInputGroupTextareaProps {
  size?: MtSize;
  status?: MtFieldStatus;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  disabled?: boolean;
  required?: boolean;
  autoFocus?: boolean;
}

export interface MtInputGroupButtonProps {
  icon?: IconName;
  label?: string;
  variant?: "ghost" | "secondary";
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}

export interface MtInputGroupSlots {
  default?: () => unknown;
}

export interface MtInputGroupControlExposed<T extends HTMLElement> {
  focus: () => void;
  el: T | undefined;
}
