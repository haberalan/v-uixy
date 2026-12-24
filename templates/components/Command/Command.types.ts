import type { IconName } from "~/types/icons";
import type { MtLinkProps } from "../Link";

export interface MtCommandItem {
  label: string;
  icon: IconName;
  link: MtLinkProps;
}

export interface MtCommandItems {
  label: string;
  items: MtCommandItem[];
}

export interface MtCommandProps {
  options: MtCommandItems[];
  placeholder?: string;
  emptyText?: string;
  persistent?: boolean;
}
