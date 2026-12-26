import {
  computed,
  inject,
  nextTick,
  onMounted,
  provide,
  shallowRef,
  toValue,
  watch,
  type ComputedRef,
  type InjectionKey,
  type MaybeRefOrGetter,
  type Ref,
  type ShallowRef,
} from "vue";
import {
  CalendarDate,
  DateFormatter,
  endOfMonth,
  getDayOfWeek,
  getLocalTimeZone,
  parseDate,
  startOfMonth,
  today as todayIn,
  toCalendarDate,
  type DateValue,
  type DayOfWeek,
} from "@internationalized/date";
import { useLocale } from "./useLocale";

export type MtWeekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type MtWeekdayFormat = "narrow" | "short" | "long";

export interface MtCalendarCell {
  date: CalendarDate;
  key: string;
  day: number;
  label: string;
  outside: boolean;
  disabled: boolean;
  today: boolean;
  tabbable: boolean;
}

export interface MtCalendarMonth {
  key: string;
  heading: string;
  weeks: MtCalendarCell[][];
}

export interface MtCalendarWeekdayLabel {
  key: string;
  short: string;
  long: string;
}

export interface MtCalendarSelection {
  isSelected: (date: CalendarDate) => boolean;
  isRangeStart?: (date: CalendarDate) => boolean;
  isRangeEnd?: (date: CalendarDate) => boolean;
  isInRange?: (date: CalendarDate) => boolean;
  select: (date: CalendarDate) => void;
  highlight?: (date: CalendarDate | null) => void;
  multiple?: boolean;
}

export interface MtCalendarLabels {
  previous: string;
  next: string;
}

export interface UseCalendarOptions {
  placeholder: Ref<DateValue | undefined>;
  fallbackDate: () => DateValue | null | undefined;
  selection: MtCalendarSelection;
  labels: () => MtCalendarLabels;
  locale?: MaybeRefOrGetter<string | undefined>;
  weekStartsOn?: MaybeRefOrGetter<MtWeekday | undefined>;
  weekdayFormat?: MaybeRefOrGetter<MtWeekdayFormat | undefined>;
  numberOfMonths?: MaybeRefOrGetter<number | undefined>;
  fixedWeeks?: MaybeRefOrGetter<boolean | undefined>;
  minValue?: MaybeRefOrGetter<DateValue | null | undefined>;
  maxValue?: MaybeRefOrGetter<DateValue | null | undefined>;
  isDateDisabled?: MaybeRefOrGetter<
    ((date: CalendarDate) => boolean) | undefined
  >;
  disabled?: MaybeRefOrGetter<boolean | undefined>;
  timeZone?: MaybeRefOrGetter<string | undefined>;
}

export interface MtCalendarContext {
  root: ShallowRef<HTMLElement | null>;
  months: ComputedRef<MtCalendarMonth[]>;
  weekdays: ComputedRef<MtCalendarWeekdayLabel[]>;
  liveHeading: ComputedRef<string>;
  labels: ComputedRef<MtCalendarLabels>;
  disabled: ComputedRef<boolean>;
  canGoPrevious: ComputedRef<boolean>;
  canGoNext: ComputedRef<boolean>;
  selection: MtCalendarSelection;
  goPrevious: () => void;
  goNext: () => void;
  onKeydown: (event: KeyboardEvent) => void;
  onCellFocus: (date: CalendarDate) => void;
  refreshToday: () => void;
}

export interface UseCalendarReturn extends MtCalendarContext {
  focusedDate: ComputedRef<CalendarDate>;
  isDateUnavailable: (date: CalendarDate) => boolean;
  isVisible: (date: DateValue) => boolean;
  focus: () => void;
}

const WEEKDAY_IDS: DayOfWeek[] = [
  "sun",
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
];

const REFERENCE_SUNDAY = new CalendarDate(2023, 1, 1);

const MAX_SEARCH_DAYS = 400;

export const MATCHA_CALENDAR_KEY: InjectionKey<MtCalendarContext> =
  Symbol("MtCalendar");

export function getLocaleWeekStart(locale: string): MtWeekday {
  const sundayIndex = getDayOfWeek(REFERENCE_SUNDAY, locale);

  return ((7 - sundayIndex) % 7) as MtWeekday;
}

export function useCalendarContext(): MtCalendarContext {
  const context = inject(MATCHA_CALENDAR_KEY, null);

  if (!context) throw new Error("Calendar parts must be used in a calendar");

  return context;
}

export function useCalendar(options: UseCalendarOptions): UseCalendarReturn {
  const { locale: configLocale, dir } = useLocale();

  const root = shallowRef<HTMLElement | null>(null);

  const locale = computed(() => toValue(options.locale) ?? configLocale.value);

  const timeZone = computed(
    () => toValue(options.timeZone) ?? getLocalTimeZone(),
  );

  const weekStartsOn = computed(
    () => toValue(options.weekStartsOn) ?? getLocaleWeekStart(locale.value),
  );

  const monthCount = computed(() =>
    Math.max(1, toValue(options.numberOfMonths) ?? 1),
  );

  const disabled = computed(() => Boolean(toValue(options.disabled)));

  const minDate = computed(() => {
    const value = toValue(options.minValue);

    return value ? toCalendarDate(value) : null;
  });

  const maxDate = computed(() => {
    const value = toValue(options.maxValue);

    return value ? toCalendarDate(value) : null;
  });

  const serverToday = useState<string>("matcha-calendar-today", () =>
    todayIn(getLocalTimeZone()).toString(),
  );

  const clientToday = shallowRef<CalendarDate | null>(null);

  const refreshToday = () => {
    const today = todayIn(timeZone.value);

    if (clientToday.value?.compare(today) !== 0) clientToday.value = today;
  };

  onMounted(refreshToday);

  const focusedDate = computed(() => {
    const value =
      options.placeholder.value ??
      options.fallbackDate() ??
      clientToday.value ??
      parseDate(serverToday.value);

    return toCalendarDate(value);
  });

  const setFocusedDate = (date: CalendarDate) => {
    const current = options.placeholder.value;

    options.placeholder.value = current
      ? current.set({ year: date.year, month: date.month, day: date.day })
      : date;
  };

  const viewStart = shallowRef(startOfMonth(focusedDate.value));

  const viewEnd = computed(() =>
    endOfMonth(viewStart.value.add({ months: monthCount.value - 1 })),
  );

  const isVisible = (date: DateValue) => {
    const day = toCalendarDate(date);

    return day.compare(viewStart.value) >= 0 && day.compare(viewEnd.value) <= 0;
  };

  const keepInView = () => {
    const date = focusedDate.value;

    if (date.compare(viewStart.value) < 0) {
      viewStart.value = startOfMonth(date);
    } else if (date.compare(viewEnd.value) > 0) {
      viewStart.value = startOfMonth(date).subtract({
        months: monthCount.value - 1,
      });
    }
  };

  watch(() => focusedDate.value.toString(), keepInView);
  watch(monthCount, keepInView);

  watch(
    () => options.fallbackDate()?.toString(),
    () => {
      const value = options.fallbackDate();

      if (value && !isVisible(value)) setFocusedDate(toCalendarDate(value));
    },
  );

  const isOutOfBounds = (date: CalendarDate) =>
    (minDate.value !== null && date.compare(minDate.value) < 0) ||
    (maxDate.value !== null && date.compare(maxDate.value) > 0);

  const isDateUnavailable = (date: CalendarDate) =>
    disabled.value ||
    isOutOfBounds(date) ||
    Boolean(toValue(options.isDateDisabled)?.(date));

  const formatters = computed(() => {
    const create = (formatOptions: Intl.DateTimeFormatOptions) =>
      new DateFormatter(locale.value, { ...formatOptions, timeZone: "UTC" });

    return {
      cell: create({ dateStyle: "full" }),
      heading: create({ month: "long", year: "numeric" }),
      weekdayShort: create({
        weekday: toValue(options.weekdayFormat) ?? "short",
      }),
      weekdayLong: create({ weekday: "long" }),
    };
  });

  const formatDay = (formatter: DateFormatter, date: CalendarDate) =>
    formatter.format(date.toDate("UTC"));

  const weekdays = computed<MtCalendarWeekdayLabel[]>(() =>
    Array.from({ length: 7 }, (_, index) => {
      const date = REFERENCE_SUNDAY.add({
        days: (weekStartsOn.value + index) % 7,
      });

      return {
        key: date.toString(),
        short: formatDay(formatters.value.weekdayShort, date),
        long: formatDay(formatters.value.weekdayLong, date),
      };
    }),
  );

  const tabStopDate = computed(() => {
    const focused = focusedDate.value;

    if (isVisible(focused) && !isDateUnavailable(focused)) return focused;

    let candidate = viewStart.value;

    while (candidate.compare(viewEnd.value) <= 0) {
      if (!isDateUnavailable(candidate)) return candidate;

      candidate = candidate.add({ days: 1 });
    }

    return null;
  });

  const buildMonth = (firstDay: CalendarDate): MtCalendarMonth => {
    const firstDayOfWeek = WEEKDAY_IDS[weekStartsOn.value];
    const leadingDays = getDayOfWeek(firstDay, locale.value, firstDayOfWeek);
    const daysInMonth = endOfMonth(firstDay).day;
    const weekCount = toValue(options.fixedWeeks)
      ? 6
      : Math.ceil((leadingDays + daysInMonth) / 7);
    const gridStart = firstDay.subtract({ days: leadingDays });
    const tabStop = tabStopDate.value?.toString();
    const today = clientToday.value?.toString();

    const createCell = (date: CalendarDate): MtCalendarCell => {
      const key = date.toString();
      const outside = date.month !== firstDay.month;

      return {
        date,
        key,
        day: date.day,
        label: formatDay(formatters.value.cell, date),
        outside,
        disabled: !outside && isDateUnavailable(date),
        today: key === today,
        tabbable: !outside && key === tabStop,
      };
    };

    const weeks = Array.from({ length: weekCount }, (_, week) =>
      Array.from({ length: 7 }, (_, day) =>
        createCell(gridStart.add({ days: week * 7 + day })),
      ),
    );

    return {
      key: firstDay.toString(),
      heading: formatDay(formatters.value.heading, firstDay),
      weeks,
    };
  };

  const months = computed(() =>
    Array.from({ length: monthCount.value }, (_, index) =>
      buildMonth(viewStart.value.add({ months: index })),
    ),
  );

  const liveHeading = computed(() => {
    const first = viewStart.value.toDate("UTC");
    const last = startOfMonth(viewEnd.value).toDate("UTC");

    if (monthCount.value === 1) return formatters.value.heading.format(first);

    return formatters.value.heading
      .formatRange(first, last)
      .replace(/[\u2009\u202f]/g, " ");
  });

  const canGoPrevious = computed(
    () =>
      !disabled.value &&
      (minDate.value === null ||
        viewStart.value.subtract({ days: 1 }).compare(minDate.value) >= 0),
  );

  const canGoNext = computed(
    () =>
      !disabled.value &&
      (maxDate.value === null ||
        viewEnd.value.add({ days: 1 }).compare(maxDate.value) <= 0),
  );

  const shiftView = (months: number) => {
    viewStart.value = viewStart.value.add({ months });
    setFocusedDate(focusedDate.value.add({ months }));
  };

  const goPrevious = () => {
    if (canGoPrevious.value) shiftView(-1);
  };

  const goNext = () => {
    if (canGoNext.value) shiftView(1);
  };

  const findAvailable = (start: CalendarDate, step: number) => {
    let candidate = start;

    for (let index = 0; index < MAX_SEARCH_DAYS; index++) {
      if (isOutOfBounds(candidate)) return null;
      if (!isDateUnavailable(candidate)) return candidate;

      candidate = candidate.add({ days: step });
    }

    return null;
  };

  const clampToBounds = (date: CalendarDate) => {
    if (minDate.value && date.compare(minDate.value) < 0) return minDate.value;
    if (maxDate.value && date.compare(maxDate.value) > 0) return maxDate.value;

    return date;
  };

  const nearestAvailable = (target: CalendarDate, preferredStep: number) => {
    const clamped = clampToBounds(target);

    return (
      findAvailable(clamped, preferredStep) ??
      findAvailable(clamped, -preferredStep)
    );
  };

  const focusCell = (date: CalendarDate) => {
    nextTick(() => {
      root.value
        ?.querySelector<HTMLElement>(`[data-value="${date.toString()}"]`)
        ?.focus();
    });
  };

  const getKeyboardTarget = (event: KeyboardEvent): CalendarDate | null => {
    const current = focusedDate.value;
    const forward = dir.value === "rtl" ? -1 : 1;
    const firstDayOfWeek = WEEKDAY_IDS[weekStartsOn.value];
    const dayInWeek = getDayOfWeek(current, locale.value, firstDayOfWeek);

    switch (event.key) {
      case "ArrowLeft":
        return findAvailable(current.add({ days: -forward }), -forward);
      case "ArrowRight":
        return findAvailable(current.add({ days: forward }), forward);
      case "ArrowUp":
        return findAvailable(current.subtract({ weeks: 1 }), -7);
      case "ArrowDown":
        return findAvailable(current.add({ weeks: 1 }), 7);
      case "Home":
        return nearestAvailable(current.subtract({ days: dayInWeek }), 1);
      case "End":
        return nearestAvailable(current.add({ days: 6 - dayInWeek }), -1);
      case "PageUp":
        return nearestAvailable(
          current.subtract(event.shiftKey ? { years: 1 } : { months: 1 }),
          -1,
        );
      case "PageDown":
        return nearestAvailable(
          current.add(event.shiftKey ? { years: 1 } : { months: 1 }),
          1,
        );
      default:
        return null;
    }
  };

  const NAVIGATION_KEYS = [
    "ArrowLeft",
    "ArrowRight",
    "ArrowUp",
    "ArrowDown",
    "Home",
    "End",
    "PageUp",
    "PageDown",
  ];

  const onKeydown = (event: KeyboardEvent) => {
    if (!NAVIGATION_KEYS.includes(event.key)) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    event.preventDefault();

    if (disabled.value) return;

    const target = getKeyboardTarget(event);

    if (!target) return;

    setFocusedDate(target);
    focusCell(target);
  };

  const onCellFocus = (date: CalendarDate) => {
    if (date.compare(focusedDate.value) !== 0) setFocusedDate(date);

    options.selection.highlight?.(date);
  };

  const focus = () => {
    const date = tabStopDate.value;

    if (date) focusCell(date);
  };

  const context: MtCalendarContext = {
    root,
    months,
    weekdays,
    liveHeading,
    labels: computed(() => options.labels()),
    disabled,
    canGoPrevious,
    canGoNext,
    selection: options.selection,
    goPrevious,
    goNext,
    onKeydown,
    onCellFocus,
    refreshToday,
  };

  provide(MATCHA_CALENDAR_KEY, context);

  return {
    ...context,
    focusedDate,
    isDateUnavailable,
    isVisible,
    focus,
  };
}
