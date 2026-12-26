import type { MtSize } from "~/types/field";

export interface MtPaginationProps {
  total: number;
  itemsPerPage?: number;
  siblingCount?: number;
  showEdges?: boolean;
  showFirstLast?: boolean;
  size?: MtSize;
  disabled?: boolean;
  label?: string;
}

export type MtPaginationItem =
  | { type: "page"; value: number }
  | { type: "ellipsis"; position: "start" | "end" };
