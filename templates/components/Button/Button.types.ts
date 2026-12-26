import type { IconName } from "~/types/icons";
import type { MtSize } from "~/types/field";
import type { MtLinkProps } from "../Link";

export type MtButtonVariant =
  "default" | "secondary" | "outline" | "ghost" | "link" | "destructive";

/** @deprecated use "default", "outline" or "ghost" */
export type MtButtonLegacyVariant = "primary" | "tertiary" | "quaternary";

export interface MtButtonProps {
  variant?: MtButtonVariant | MtButtonLegacyVariant;
  size?: MtSize;
  icon?: IconName;
  iconPosition?: "left" | "right";
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  rounded?: boolean;
  link?: MtLinkProps;
}

export interface MtButtonEmits {
  click: [event: MouseEvent];
}

export interface MtButtonSlots {
  default?: () => unknown;
  leading?: () => unknown;
  trailing?: () => unknown;
}
