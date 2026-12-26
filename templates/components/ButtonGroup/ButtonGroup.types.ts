export type MtButtonGroupOrientation = "horizontal" | "vertical";

export interface MtButtonGroupProps {
  orientation?: MtButtonGroupOrientation;
}

export interface MtButtonGroupSlots {
  default?: () => unknown;
}

export interface MtButtonGroupSeparatorProps {
  orientation?: MtButtonGroupOrientation;
}
