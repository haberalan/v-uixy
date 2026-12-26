import {
  DateFormatter,
  Time,
  toCalendarDate,
  toCalendarDateTime,
  toZoned,
  type CalendarDate,
  type DateValue,
} from "@internationalized/date";
import type { MtHourCycle } from "~/composables";

export interface MtDateValueOptions {
  withTime?: boolean;
  timeZone?: string;
}

export interface MtDateFormatOptions {
  withTime?: boolean;
  withSeconds?: boolean;
  hourCycle: MtHourCycle;
}

export const getTimeOf = (value: DateValue | null | undefined): Time | null =>
  value && "hour" in value
    ? new Time(value.hour, value.minute, value.second)
    : null;

export function buildDateValue(
  date: CalendarDate,
  time: Time,
  options: MtDateValueOptions,
): DateValue {
  if (!options.withTime) return date;

  const dateTime = toCalendarDateTime(date, time);

  return options.timeZone ? toZoned(dateTime, options.timeZone) : dateTime;
}

export const toOptionTimeZone = (
  value: DateValue,
  { withTime, timeZone }: MtDateValueOptions,
): DateValue | null =>
  withTime && timeZone && "timeZone" in value ? toZoned(value, timeZone) : null;

const compareToBound = (value: DateValue, bound: DateValue) =>
  "hour" in bound ? value.compare(bound) : toCalendarDate(value).compare(bound);

export function clampDateValue(
  value: DateValue,
  minValue: DateValue | undefined,
  maxValue: DateValue | undefined,
  options: MtDateValueOptions,
): DateValue {
  const rebuild = (bound: DateValue) =>
    toOptionTimeZone(bound, options) ??
    buildDateValue(
      toCalendarDate(bound),
      getTimeOf(bound) ?? getTimeOf(value) ?? new Time(),
      options,
    );

  if (minValue && compareToBound(value, minValue) < 0) return rebuild(minValue);
  if (maxValue && compareToBound(value, maxValue) > 0) return rebuild(maxValue);

  return value;
}

export function getDefaultFormatOptions(
  options: MtDateFormatOptions,
): Intl.DateTimeFormatOptions {
  if (!options.withTime) return { dateStyle: "medium" };

  return {
    dateStyle: "medium",
    timeStyle: options.withSeconds ? "medium" : "short",
    hourCycle: options.hourCycle === 12 ? "h12" : "h23",
  };
}

const normalizeSpaces = (text: string) => text.replace(/[\u2009\u202f]/g, " ");

const getFormatTimeZone = (value: DateValue) =>
  "timeZone" in value ? value.timeZone : "UTC";

const toNativeDate = (value: DateValue) =>
  "timeZone" in value ? value.toDate() : value.toDate("UTC");

export function formatDateValue(
  value: DateValue,
  locale: string,
  formatOptions: Intl.DateTimeFormatOptions,
): string {
  const formatter = new DateFormatter(locale, {
    ...formatOptions,
    timeZone: getFormatTimeZone(value),
  });

  return normalizeSpaces(formatter.format(toNativeDate(value)));
}

export function formatDateRange(
  start: DateValue,
  end: DateValue,
  locale: string,
  formatOptions: Intl.DateTimeFormatOptions,
): string {
  if (getFormatTimeZone(start) !== getFormatTimeZone(end)) {
    return [start, end]
      .map((value) => formatDateValue(value, locale, formatOptions))
      .join(" – ");
  }

  const formatter = new DateFormatter(locale, {
    ...formatOptions,
    timeZone: getFormatTimeZone(start),
  });

  const text = formatter.formatRange(toNativeDate(start), toNativeDate(end));

  return normalizeSpaces(text).replace(/\s*–\s*/, " – ");
}

export const toIsoString = (value: DateValue): string =>
  "timeZone" in value ? value.toAbsoluteString() : value.toString();
