import type { MtSize } from "~/types/field";
import type { IconName } from "~/types/icons";
import type { MtLinkProps } from "../Link";

export interface MtBreadcrumbItem {
  label: string;
  link?: MtLinkProps;
  icon?: IconName;
  current?: boolean;
}

export interface MtBreadcrumbProps {
  items: MtBreadcrumbItem[];
  separator?: IconName;
  size?: MtSize;
  maxItems?: number;
  ariaLabel?: string;
  ellipsisLabel?: string;
}

export interface MtBreadcrumbItemSlotProps {
  item: MtBreadcrumbItem;
  index: number;
  current: boolean;
}

export interface MtBreadcrumbSlots {
  item?: (props: MtBreadcrumbItemSlotProps) => unknown;
  separator?: () => unknown;
}

export interface BreadcrumbItemNode {
  kind: "item";
  key: string;
  index: number;
  item: MtBreadcrumbItem;
  current: boolean;
}

export interface BreadcrumbEllipsisNode {
  kind: "ellipsis";
  key: "ellipsis";
}

export type BreadcrumbNode = BreadcrumbItemNode | BreadcrumbEllipsisNode;
