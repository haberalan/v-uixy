import type { MtFieldStatus, MtSize } from "~/types/field";

export type MtTagsInputInvalidReason = "duplicate" | "max";

export interface MtTagsInputProps {
  max?: number;
  allowDuplicates?: boolean;
  addOnBlur?: boolean;
  size?: MtSize;
  status?: MtFieldStatus;
  label?: string;
  placeholder?: string;
  helperText?: string;
  errorText?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  autoFocus?: boolean;
}

export interface MtTagsInputEmits {
  (event: "add", tag: string): void;
  (event: "remove", tag: string): void;
  (event: "invalid", tag: string, reason: MtTagsInputInvalidReason): void;
}

export interface MtTagsInputExposed {
  focus: () => void;
  el: HTMLInputElement | undefined;
}
