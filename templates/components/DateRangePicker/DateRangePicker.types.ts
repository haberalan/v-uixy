import type { CalendarDate, DateValue, Time } from "@internationalized/date";
import type { MtAlign, MtHourCycle, MtSide, MtWeekday } from "~/composables";
import type { IconName } from "~/types/icons";
import type { MtFieldStatus, MtSize } from "~/types/field";
import type { MtDatePickerTriggerSlotProps } from "../DatePicker";
import type { MtDateRange } from "../RangeCalendar";

export interface MtDateRangePickerProps {
  defaultValue?: MtDateRange;
  withTime?: boolean;
  withSeconds?: boolean;
  timeZone?: string;
  defaultStartTime?: Time;
  defaultEndTime?: Time;
  hourCycle?: MtHourCycle;
  minuteStep?: number;
  secondStep?: number;
  minValue?: DateValue;
  maxValue?: DateValue;
  minDays?: number;
  maxDays?: number;
  isDateDisabled?: (date: CalendarDate) => boolean;
  locale?: string;
  weekStartsOn?: MtWeekday;
  numberOfMonths?: number;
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
  startLabel?: string;
  endLabel?: string;
}

export interface MtDateRangePickerPresetsSlotProps {
  value: MtDateRange;
  setRange: (range: MtDateRange) => void;
}

export interface MtDateRangePickerSlots {
  trigger?: (
    props: MtDatePickerTriggerSlotProps & { value: MtDateRange },
  ) => unknown;
  presets?: (props: MtDateRangePickerPresetsSlotProps) => unknown;
}

export interface MtDateRangePickerExposed {
  focus: () => void;
  el: HTMLElement | undefined;
}
