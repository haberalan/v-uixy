import type { IconName } from "~/types/icons";

export interface MtEmptyProps {
  icon?: IconName;
  title?: string;
  description?: string;
  variant?: "default" | "outline";
}

export interface MtEmptySlots {
  media?: () => unknown;
  title?: () => unknown;
  description?: () => unknown;
  actions?: () => unknown;
  default?: () => unknown;
}
