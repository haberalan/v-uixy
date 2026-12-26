import type { IconName } from "~/types/icons";
import type { MtSize } from "~/types/field";

export interface MtIconProps {
  name: IconName;
  size?: MtSize;
  label?: string;
}
