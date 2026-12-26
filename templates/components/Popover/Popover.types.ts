import type { MtAlign, MtSide, MtTriggerRef } from "~/composables";

export interface MtPopoverProps {
  side?: MtSide;
  align?: MtAlign;
  sideOffset?: number;
  label?: string;
  closeOnClick?: boolean;
  trapFocus?: boolean;
  group?: string;
  defaultOpen?: boolean;
}

export interface MtPopoverTriggerProps {
  ref: MtTriggerRef;
  id: string;
  "aria-haspopup": "dialog";
  "aria-expanded": boolean;
  "aria-controls": string | undefined;
  "data-state": "open" | "closed";
  onClick: (event: MouseEvent) => void;
}

export interface MtPopoverTriggerSlotProps {
  props: MtPopoverTriggerProps;
  open: boolean;
  close: () => void;
}

export interface MtPopoverSlots {
  trigger?: (props: MtPopoverTriggerSlotProps) => unknown;
  default?: (props: { close: () => void }) => unknown;
}
