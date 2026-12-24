import type { IconName } from "~/types/icons";

export interface MtToggleProps {
  variant: "primary" | "secondary";
  icon: IconName;
  label?: string;
  disabled?: boolean;
}
