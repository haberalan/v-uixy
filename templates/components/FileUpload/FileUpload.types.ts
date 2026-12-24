import type { IconName } from "~/types/icons";

export type MtFileRejectionReason = "type" | "size" | "count";

export interface MtFileRejection {
  file: File;
  reason: MtFileRejectionReason;
}

export interface MtFileUploadProps {
  variant?: "dropzone" | "button";
  buttonVariant?: "primary" | "secondary" | "tertiary" | "quaternary";
  buttonSize?: "sm" | "md" | "lg";
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  maxFiles?: number;
  disabled?: boolean;
  icon?: IconName;
  label?: string;
  hint?: string;
  status?: "default" | "error";
  helperText?: string;
  errorText?: string;
  hideList?: boolean;
}

export interface MtFileUploadEmits {
  (event: "change", files: File[]): void;
  (event: "reject", rejections: MtFileRejection[]): void;
}
