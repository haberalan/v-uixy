import type { ComputedRef, InjectionKey } from "vue";
import type { MtSize } from "~/types/field";
import type { MtToggleVariant } from "../Toggle";

export type MtToggleGroupType = "single" | "multiple";

export type MtToggleGroupItemValue = string | number;

export type MtToggleGroupValue =
  MtToggleGroupItemValue | MtToggleGroupItemValue[];

export type MtToggleGroupOrientation = "horizontal" | "vertical";

export interface MtToggleGroupProps {
  id?: string;
  type?: MtToggleGroupType;
  defaultValue?: MtToggleGroupValue;
  name?: string;
  orientation?: MtToggleGroupOrientation;
  size?: MtSize;
  variant?: MtToggleVariant;
  disabled?: boolean;
}

export interface MtToggleGroupSlots {
  default?: () => unknown;
}

export interface MtToggleGroupContext {
  type: ComputedRef<MtToggleGroupType>;
  size: ComputedRef<MtSize | undefined>;
  variant: ComputedRef<MtToggleVariant | undefined>;
  disabled: ComputedRef<boolean>;
  isPressed: (value: MtToggleGroupItemValue) => boolean;
  toggle: (value: MtToggleGroupItemValue) => void;
}

export const MATCHA_TOGGLE_GROUP_KEY: InjectionKey<MtToggleGroupContext> =
  Symbol("MtToggleGroup");
