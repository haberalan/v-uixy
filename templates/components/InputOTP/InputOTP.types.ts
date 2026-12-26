import type { MtFieldStatus } from "~/types/field";

export type MtInputOTPType = "numeric" | "alphanumeric";

export interface MtInputOTPProps {
  length?: number;
  groups?: number[];
  type?: MtInputOTPType;
  label?: string;
  placeholder?: string;
  name?: string;
  status?: MtFieldStatus;
  helperText?: string;
  errorText?: string;
  disabled?: boolean;
  required?: boolean;
  autoFocus?: boolean;
  verify?: (code: string) => Promise<boolean> | boolean;
}

export interface MtInputOTPEmits {
  (event: "complete", code: string): void;
  (event: "verifyError", error: unknown): void;
}

export interface MtInputOTPSlots {
  separator?: () => unknown;
}

export interface MtInputOTPExposed {
  focus: () => void;
  clear: () => void;
  el: HTMLDivElement | undefined;
}
