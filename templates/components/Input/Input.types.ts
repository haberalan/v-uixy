import type { IconName } from "~/types/icons";
import type { MtFieldSize } from "~/types/field";

export interface MtInputProps {
  status?: "valid" | "error" | "default";
  icon?: IconName;
  iconPositon?: "left" | "right";
  type?: "text" | "number" | "password" | "email";
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  helperText?: string;
  errorText?: string;
  autoFocus?: boolean;
  size?: MtFieldSize;
}

export interface MtInputEmits {
  (event: "icon-click"): void;
}
