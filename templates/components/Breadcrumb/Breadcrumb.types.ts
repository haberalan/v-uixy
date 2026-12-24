import { type MtLinkProps } from "../Link";
import type { IconName } from "~/types/icons";

export interface MtBreadcrumbItem {
  label: string;
  link?: MtLinkProps;
  icon?: IconName;
  current?: boolean;
}

export interface MtBreadcrumbProps {
  items: MtBreadcrumbItem[];
  separator?: IconName;
  size?: "sm" | "md";
  maxItems?: number;
}

export interface ItemNode {
  kind: "item";
  item: MtBreadcrumbItem;
  current: boolean;
}

export interface EllipsisNode {
  kind: "ellipsis";
  item?: undefined;
  current?: undefined;
}

export type BreadcrumbNode = ItemNode | EllipsisNode;
