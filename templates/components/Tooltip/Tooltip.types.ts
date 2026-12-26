import type { MtAlign, MtSide, MtTriggerRef } from "~/composables";

export interface MtTooltipProps {
  content?: string;
  side?: MtSide;
  align?: MtAlign;
  sideOffset?: number;
  openDelay?: number;
  closeDelay?: number;
  arrow?: boolean;
  disabled?: boolean;
  defaultOpen?: boolean;
}

export interface MtTooltipTriggerProps {
  ref: MtTriggerRef;
  "aria-describedby": string | undefined;
  "data-state": "open" | "closed";
  onPointerenter: (event: PointerEvent) => void;
  onPointerleave: (event: PointerEvent) => void;
  onPointerdown: (event: PointerEvent) => void;
  onFocus: (event: FocusEvent) => void;
  onBlur: (event: FocusEvent) => void;
}

export interface MtTooltipTriggerSlotProps {
  props: MtTooltipTriggerProps;
  open: boolean;
}

export interface MtTooltipSlots {
  trigger?: (props: MtTooltipTriggerSlotProps) => unknown;
  default?: () => unknown;
}
