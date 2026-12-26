import type { MtFieldStatus, MtSize } from "~/types/field";

export interface MtTextareaProps {
  size?: MtSize;
  status?: MtFieldStatus;
  label?: string;
  placeholder?: string;
  helperText?: string;
  errorText?: string;
  alignText?: "left" | "center" | "right";
  rows?: number;
  maxLength?: number;
  showCount?: boolean;
  autoresize?: boolean;
  maxRows?: number;
  noResize?: boolean;
  disabled?: boolean;
  required?: boolean;
  autoFocus?: boolean;
}

export interface MtTextareaExposed {
  focus: () => void;
  el: HTMLTextAreaElement | undefined;
}
