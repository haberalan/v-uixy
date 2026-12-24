import type { IconName } from "~/types/icons";
import { type MtLinkProps } from "../Link";

export interface MtIconButtonProps {
  icon: IconName;
  variant?: "primary" | "secondary" | "tertiary" | "quaternary";
  size?: "sm" | "md" | "lg";
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  loading?: boolean;
  link?: MtLinkProps;
}
