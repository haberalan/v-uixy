import type { CalendarDate, DateValue, Time } from "@internationalized/date";
import type {
  MtAlign,
  MtHourCycle,
  MtSide,
  MtTriggerRef,
  MtWeekday,
} from "~/composables";
import type { IconName } from "~/types/icons";
import type { MtFieldStatus, MtSize } from "~/types/field";

export interface MtDatePickerProps {
  defaultValue?: DateValue | null;
  withTime?: boolean;
  withSeconds?: boolean;
  timeZone?: string;
  defaultTime?: Time;
  hourCycle?: MtHourCycle;
  minuteStep?: number;
  secondStep?: number;
  minValue?: DateValue;
  maxValue?: DateValue;
  isDateDisabled?: (date: CalendarDate) => boolean;
  locale?: string;
  weekStartsOn?: MtWeekday;
  formatOptions?: Intl.DateTimeFormatOptions;
  placeholder?: string;
  label?: string;
  helperText?: string;
  errorText?: string;
  status?: MtFieldStatus;
  size?: MtSize;
  icon?: IconName;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  side?: MtSide;
  align?: MtAlign;
  closeOnSelect?: boolean;
  clearLabel?: string;
  doneLabel?: string;
  dialogLabel?: string;
}

export interface MtDatePickerTriggerProps {
  ref: MtTriggerRef;
  id: string;
  type: "button";
  disabled: boolean;
  "aria-haspopup": "dialog";
  "aria-expanded": boolean;
  "aria-controls": string | undefined;
  "aria-describedby": string | undefined;
  "data-state": "open" | "closed";
  onClick: (event: MouseEvent) => void;
  onKeydown: (event: KeyboardEvent) => void;
}

export interface MtDatePickerTriggerSlotProps {
  props: MtDatePickerTriggerProps;
  open: boolean;
  displayValue: string;
}

export interface MtDatePickerSlots {
  trigger?: (
    props: MtDatePickerTriggerSlotProps & { value: DateValue | null },
  ) => unknown;
}

export interface MtDatePickerExposed {
  focus: () => void;
  el: HTMLElement | undefined;
}

export interface MtDatePickerHiddenInput {
  name: string;
  value: string;
}

export interface MtDatePickerShellProps {
  displayValue: string;
  hasValue: boolean;
  dialogLabel: string;
  clearLabel: string;
  clearValueLabel: string;
  doneLabel: string;
  label?: string;
  helperText?: string;
  errorText?: string;
  status?: MtFieldStatus;
  size?: MtSize;
  icon?: IconName;
  disabled?: boolean;
  required?: boolean;
  side?: MtSide;
  align?: MtAlign;
  hiddenInputs?: MtDatePickerHiddenInput[];
}

export interface MtDatePickerShellSlots {
  trigger?: (props: MtDatePickerTriggerSlotProps) => unknown;
  default?: () => unknown;
}

export interface MtTimeWheelProps {
  hourCycle?: MtHourCycle;
  withSeconds?: boolean;
  minuteStep?: number;
  secondStep?: number;
  locale?: string;
  disabled?: boolean;
}
