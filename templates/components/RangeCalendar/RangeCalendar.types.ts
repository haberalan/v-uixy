import type { DateValue } from "@internationalized/date";
import type { MtCalendarBaseProps } from "../Calendar";

export interface MtDateRange {
  start: DateValue | null;
  end: DateValue | null;
}

export interface MtRangeCalendarProps extends MtCalendarBaseProps {
  defaultValue?: MtDateRange;
  minDays?: number;
  maxDays?: number;
}

export interface MtRangeCalendarExposed {
  focus: () => void;
  el: HTMLElement | null;
}
