import type { MtLinkProps } from "../Link";

export interface MtCardProps {
  link?: MtLinkProps;
  as?: string;
}

export interface MtCardTitleProps {
  as?: string;
}

export interface MtCardSlots {
  default?: () => unknown;
}
