import type { IconName } from "~/types/icons";
import type { MtSize } from "~/types/field";
import type { MtLinkProps } from "../Link";

export type MtBadgeVariant =
  "default" | "secondary" | "outline" | "destructive" | "success" | "warning";

/** @deprecated use "default" or "outline" */
export type MtBadgeLegacyVariant = "primary" | "tertiary";

/** @deprecated use "sm" */
export type MtBadgeLegacySize = "xs";

export interface MtBadgeProps {
  variant?: MtBadgeVariant | MtBadgeLegacyVariant;
  size?: MtSize | MtBadgeLegacySize;
  rounded?: boolean;
  /** @deprecated use `rounded`: "rounded" maps to true, "pill" to false */
  shape?: "rounded" | "pill";
  disabled?: boolean;
  icon?: IconName;
  iconPosition?: "left" | "right";
  link?: MtLinkProps;
}

export interface MtBadgeSlots {
  default?: () => unknown;
}
