import type { IconName } from "~/types/icons";
import type { MtFieldStatus, MtSize } from "~/types/field";
import type { MtButtonProps } from "../Button";

export type MtFileRejectionReason = "type" | "size" | "count" | "duplicate";

export interface MtFileRejection {
  file: File;
  reason: MtFileRejectionReason;
}

export interface MtFileUploadProps {
  variant?: "dropzone" | "button";
  buttonVariant?: MtButtonProps["variant"];
  buttonSize?: MtSize;
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  maxFiles?: number;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  icon?: IconName;
  label?: string;
  hint?: string;
  status?: MtFieldStatus;
  helperText?: string;
  errorText?: string;
  hideList?: boolean;
}

export interface MtFileUploadEmits {
  (event: "change", files: File[]): void;
  (event: "reject", rejections: MtFileRejection[]): void;
}

export interface MtFileUploadSlotProps {
  open: () => void;
  dragging: boolean;
}

export interface MtFileUploadFileSlotProps {
  file: File;
  index: number;
  remove: () => void;
}

export interface MtFileUploadSlots {
  default?: (props: MtFileUploadSlotProps) => unknown;
  file?: (props: MtFileUploadFileSlotProps) => unknown;
}

export interface MtFileUploadExposed {
  open: () => void;
  clear: () => void;
  focus: () => void;
  el: HTMLInputElement | undefined;
}
