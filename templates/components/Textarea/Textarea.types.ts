import type { MtFieldSize } from "~/types/field";

export interface MtTextareaProps {
  status?: "valid" | "error" | "default";
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  helperText?: string;
  errorText?: string;
  alignText?: "left" | "center" | "right";
  autoFocus?: boolean;
  noResize?: boolean;
  rows?: number;
  maxLength?: number;
  size?: MtFieldSize;
}
