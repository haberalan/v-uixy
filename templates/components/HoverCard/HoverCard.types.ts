import type { MtAlign, MtSide, MtTriggerRef } from "~/composables";

export interface MtHoverCardProps {
  side?: MtSide;
  align?: MtAlign;
  sideOffset?: number;
  openDelay?: number;
  closeDelay?: number;
  disabled?: boolean;
  defaultOpen?: boolean;
}

export interface MtHoverCardTriggerProps {
  ref: MtTriggerRef;
  "data-state": "open" | "closed";
  onPointerenter: (event: PointerEvent) => void;
  onPointerleave: (event: PointerEvent) => void;
  onFocus: (event: FocusEvent) => void;
  onBlur: (event: FocusEvent) => void;
}

export interface MtHoverCardTriggerSlotProps {
  props: MtHoverCardTriggerProps;
  open: boolean;
}

export interface MtHoverCardSlots {
  trigger?: (props: MtHoverCardTriggerSlotProps) => unknown;
  default?: () => unknown;
}
