import type { MtSize } from "~/types/field";
import type { IconName } from "~/types/icons";
import type { MtLinkProps } from "../Link";

export interface MtItemProps {
  as?: string;
  link?: MtLinkProps;
  icon?: IconName;
  title?: string;
  description?: string;
  variant?: "default" | "outline" | "muted";
  size?: MtSize;
}

export interface MtItemSlots {
  media?: () => unknown;
  title?: () => unknown;
  description?: () => unknown;
  actions?: () => unknown;
  default?: () => unknown;
}
