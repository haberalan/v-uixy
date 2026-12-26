import type { CalendarDate, DateValue } from "@internationalized/date";
import type { MtWeekday, MtWeekdayFormat } from "~/composables";

export interface MtCalendarBaseProps {
  locale?: string;
  weekStartsOn?: MtWeekday;
  weekdayFormat?: MtWeekdayFormat;
  numberOfMonths?: number;
  fixedWeeks?: boolean;
  minValue?: DateValue;
  maxValue?: DateValue;
  isDateDisabled?: (date: CalendarDate) => boolean;
  disabled?: boolean;
  timeZone?: string;
  previousMonthLabel?: string;
  nextMonthLabel?: string;
}

export interface MtCalendarProps extends MtCalendarBaseProps {
  defaultValue?: DateValue | null;
}

export interface MtCalendarExposed {
  focus: () => void;
  el: HTMLElement | null;
}
