import type { MtSize } from "~/types/field";

export interface MtKbdProps {
  size?: MtSize;
}

export interface MtKbdSlots {
  default?: () => unknown;
}
