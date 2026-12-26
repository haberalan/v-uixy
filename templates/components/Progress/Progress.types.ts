import type { MtSize } from "~/types/field";

export interface MtProgressProps {
  value?: number | null;
  max?: number;
  size?: MtSize;
  label?: string;
  valueText?: string;
}
