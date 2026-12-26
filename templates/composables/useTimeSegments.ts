import {
  computed,
  shallowRef,
  toValue,
  watch,
  type ComputedRef,
  type MaybeRefOrGetter,
  type Ref,
} from "vue";
import { DateFormatter, Time } from "@internationalized/date";
import { useLocale } from "./useLocale";

export type MtHourCycle = 12 | 24;

export type MtTimeSegmentType = "hour" | "minute" | "second" | "dayPeriod";

export interface MtTimeSegment {
  type: MtTimeSegmentType;
  value: number | null;
  min: number;
  max: number;
  options: number[];
  text: string;
  valueText: string;
  label: string;
  isPlaceholder: boolean;
}

export interface MtTimeSegmentLabels {
  hour: string;
  minute: string;
  second: string;
  dayPeriod: string;
  empty: string;
}

export interface UseTimeSegmentsOptions {
  modelValue: Ref<Time | null | undefined>;
  labels: () => MtTimeSegmentLabels;
  locale?: MaybeRefOrGetter<string | undefined>;
  hourCycle?: MaybeRefOrGetter<MtHourCycle | undefined>;
  withSeconds?: MaybeRefOrGetter<boolean | undefined>;
  minuteStep?: MaybeRefOrGetter<number | undefined>;
  secondStep?: MaybeRefOrGetter<number | undefined>;
  disabled?: MaybeRefOrGetter<boolean | undefined>;
  readonly?: MaybeRefOrGetter<boolean | undefined>;
  clearable?: boolean;
  onSegmentComplete?: (type: MtTimeSegmentType) => void;
}

export interface UseTimeSegmentsReturn {
  segments: ComputedRef<MtTimeSegment[]>;
  hourCycle: ComputedRef<MtHourCycle>;
  setSegment: (type: MtTimeSegmentType, value: number | null) => void;
  onKeydown: (type: MtTimeSegmentType, event: KeyboardEvent) => void;
  onBeforeInput: (type: MtTimeSegmentType, event: InputEvent) => void;
  resetTyping: () => void;
}

type TimeParts = Record<MtTimeSegmentType, number | null>;

interface TypingState {
  type: MtTimeSegmentType;
  digits: string;
}

const PAGE_STEP: Record<MtTimeSegmentType, number> = {
  hour: 2,
  minute: 15,
  second: 15,
  dayPeriod: 1,
};

const EMPTY_PARTS: TimeParts = {
  hour: null,
  minute: null,
  second: null,
  dayPeriod: null,
};

export const padTimeValue = (value: number) => String(value).padStart(2, "0");

export function getLocaleHourCycle(locale: string): MtHourCycle {
  const { hourCycle } = new DateFormatter(locale, {
    hour: "numeric",
  }).resolvedOptions();

  return hourCycle === "h11" || hourCycle === "h12" ? 12 : 24;
}

export function getDayPeriodLabels(locale: string): [string, string] {
  const formatter = new DateFormatter(locale, {
    hour: "numeric",
    hour12: true,
    timeZone: "UTC",
  });

  const labelAt = (hour: number) =>
    formatter
      .formatToParts(new Date(Date.UTC(2000, 0, 1, hour)))
      .find((part) => part.type === "dayPeriod")?.value ??
    (hour < 12 ? "AM" : "PM");

  return [labelAt(1), labelAt(13)];
}

const normalizeStep = (step: number | undefined) => {
  if (!step || !Number.isInteger(step) || step < 1 || step > 59) return 1;

  return step;
};

const range = (min: number, max: number, step = 1) =>
  Array.from(
    { length: Math.floor((max - min) / step) + 1 },
    (_, index) => min + index * step,
  );

const snapToOption = (options: number[], value: number, direction: number) => {
  if (options.includes(value)) return value;

  if (direction > 0)
    return options.find((option) => option > value) ?? options[0]!;

  const below = options.filter((option) => option < value);

  return below.at(-1) ?? options.at(-1)!;
};

export function useTimeSegments(
  options: UseTimeSegmentsOptions,
): UseTimeSegmentsReturn {
  const { locale: configLocale } = useLocale();

  const locale = computed(() => toValue(options.locale) ?? configLocale.value);

  const hourCycle = computed<MtHourCycle>(
    () => toValue(options.hourCycle) ?? getLocaleHourCycle(locale.value),
  );

  const dayPeriodLabels = computed(() => getDayPeriodLabels(locale.value));

  const parts = shallowRef<TimeParts>({ ...EMPTY_PARTS });

  const typing = shallowRef<TypingState | null>(null);

  const clearable = options.clearable ?? true;

  const isEditable = () =>
    !toValue(options.disabled) && !toValue(options.readonly);

  const toParts = (time: Time): TimeParts => {
    const is12 = hourCycle.value === 12;

    return {
      hour: is12 ? time.hour % 12 || 12 : time.hour,
      minute: time.minute,
      second: time.second,
      dayPeriod: time.hour >= 12 ? 1 : 0,
    };
  };

  const isComplete = (value: TimeParts) =>
    value.hour !== null &&
    value.minute !== null &&
    (!toValue(options.withSeconds) || value.second !== null);

  const toTime = (value: TimeParts) => {
    const hour =
      hourCycle.value === 12
        ? ((value.hour ?? 0) % 12) + (value.dayPeriod === 1 ? 12 : 0)
        : (value.hour ?? 0);

    return new Time(
      hour,
      value.minute ?? 0,
      toValue(options.withSeconds) ? (value.second ?? 0) : 0,
    );
  };

  watch(
    () => [options.modelValue.value?.toString(), hourCycle.value],
    () => {
      const time = options.modelValue.value;

      if (time) {
        parts.value = toParts(time);
      } else if (isComplete(parts.value)) {
        parts.value = { ...EMPTY_PARTS };
      }
    },
    { immediate: true },
  );

  const commit = (next: TimeParts) => {
    parts.value = next;

    const time = isComplete(next) ? toTime(next) : null;

    if (time?.toString() !== options.modelValue.value?.toString()) {
      options.modelValue.value = time;
    }
  };

  const segmentBounds = (type: MtTimeSegmentType) => {
    switch (type) {
      case "hour":
        return hourCycle.value === 12
          ? { min: 1, max: 12, step: 1 }
          : { min: 0, max: 23, step: 1 };
      case "minute":
        return {
          min: 0,
          max: 59,
          step: normalizeStep(toValue(options.minuteStep)),
        };
      case "second":
        return {
          min: 0,
          max: 59,
          step: normalizeStep(toValue(options.secondStep)),
        };
      case "dayPeriod":
        return { min: 0, max: 1, step: 1 };
    }
  };

  const segmentTypes = computed(() => {
    const types: MtTimeSegmentType[] = ["hour", "minute"];

    if (toValue(options.withSeconds)) types.push("second");
    if (hourCycle.value === 12) types.push("dayPeriod");

    return types;
  });

  const segments = computed<MtTimeSegment[]>(() => {
    const labels = options.labels();

    return segmentTypes.value.map((type) => {
      const { min, max, step } = segmentBounds(type);
      const value = parts.value[type];
      const typedDigits =
        typing.value?.type === type ? typing.value.digits : null;

      let text = "––";

      if (type === "dayPeriod") {
        text = dayPeriodLabels.value[value ?? 0] ?? "";
      } else if (typedDigits !== null) {
        text = typedDigits;
      } else if (value !== null) {
        text = padTimeValue(value);
      }

      return {
        type,
        value,
        min,
        max,
        options: range(min, max, step),
        text,
        valueText: value === null ? labels.empty : text,
        label: labels[type],
        isPlaceholder: value === null && typedDigits === null,
      };
    });
  });

  const getSegment = (type: MtTimeSegmentType) =>
    segments.value.find((segment) => segment.type === type);

  const setSegment = (type: MtTimeSegmentType, value: number | null) => {
    commit({ ...parts.value, [type]: value });
  };

  const resetTyping = () => {
    typing.value = null;
  };

  const increment = (
    type: MtTimeSegmentType,
    direction: 1 | -1,
    amount: number,
  ) => {
    const segment = getSegment(type);

    if (!segment) return;

    typing.value = null;

    if (segment.value === null) {
      setSegment(
        type,
        direction > 0 ? segment.min : (segment.options.at(-1) ?? segment.max),
      );
      return;
    }

    if (!segment.options.includes(segment.value)) {
      setSegment(type, snapToOption(segment.options, segment.value, direction));
      return;
    }

    const span = segment.max - segment.min + 1;
    const shifted = segment.value - segment.min + direction * amount;
    const wrapped = (((shifted % span) + span) % span) + segment.min;

    setSegment(type, snapToOption(segment.options, wrapped, direction));
  };

  const typeDigit = (type: MtTimeSegmentType, digit: string) => {
    const segment = getSegment(type);

    if (!segment) return;

    const previous = typing.value?.type === type ? typing.value.digits : "";
    let digits = previous + digit;

    if (Number(digits) > segment.max) digits = digit;

    const value = Number(digits);
    const isFinished = digits.length >= 2 || value * 10 > segment.max;

    typing.value = isFinished ? null : { type, digits };

    if (value >= segment.min) {
      setSegment(type, value);
    } else if (clearable) {
      setSegment(type, null);
    }

    if (isFinished) options.onSegmentComplete?.(type);
  };

  const clearSegment = (type: MtTimeSegmentType) => {
    if (type === "dayPeriod" && parts.value.hour !== null) return;

    typing.value = null;
    setSegment(type, null);
  };

  const deleteBackward = (type: MtTimeSegmentType) => {
    const segment = getSegment(type);

    if (!segment) return;

    if (type === "dayPeriod") {
      clearSegment(type);
      return;
    }

    const current =
      typing.value?.type === type
        ? typing.value.digits
        : segment.value === null
          ? ""
          : String(segment.value);
    const digits = current.slice(0, -1);

    typing.value = digits ? { type, digits } : null;

    const value = digits ? Number(digits) : null;

    setSegment(type, value !== null && value >= segment.min ? value : null);
  };

  const setDayPeriodFromLetter = (letter: string) => {
    const typed = letter.toLocaleLowerCase(locale.value);
    const matches = [0, 1].filter((period) =>
      dayPeriodLabels.value[period]
        ?.toLocaleLowerCase(locale.value)
        .startsWith(typed),
    );
    const [first] = matches;

    if (first === undefined) return false;

    const other = matches.find((period) => period !== parts.value.dayPeriod);

    setSegment("dayPeriod", other ?? first);

    options.onSegmentComplete?.("dayPeriod");

    return true;
  };

  const handleCharacter = (type: MtTimeSegmentType, character: string) => {
    if (type === "dayPeriod") return setDayPeriodFromLetter(character);

    if (!/^\d$/.test(character)) return false;

    typeDigit(type, character);

    return true;
  };

  const onKeydown = (type: MtTimeSegmentType, event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (!isEditable()) return;

    const segment = getSegment(type);

    if (!segment) return;

    switch (event.key) {
      case "ArrowUp":
        increment(type, 1, segmentBounds(type).step);
        break;
      case "ArrowDown":
        increment(type, -1, segmentBounds(type).step);
        break;
      case "PageUp":
        increment(type, 1, PAGE_STEP[type]);
        break;
      case "PageDown":
        increment(type, -1, PAGE_STEP[type]);
        break;
      case "Home":
        typing.value = null;
        setSegment(type, segment.min);
        break;
      case "End":
        typing.value = null;
        setSegment(type, segment.options.at(-1) ?? segment.max);
        break;
      case "Backspace":
        if (!clearable) return;
        deleteBackward(type);
        break;
      case "Delete":
        if (!clearable) return;
        clearSegment(type);
        break;
      default:
        if (event.key.length !== 1 || !handleCharacter(type, event.key)) {
          return;
        }
    }

    event.preventDefault();
  };

  const onBeforeInput = (type: MtTimeSegmentType, event: InputEvent) => {
    event.preventDefault();

    if (!isEditable()) return;

    if (event.inputType.startsWith("delete") && !clearable) return;

    if (event.inputType === "deleteContentBackward") {
      deleteBackward(type);
    } else if (event.inputType.startsWith("delete")) {
      clearSegment(type);
    } else if (event.data) {
      for (const character of event.data) handleCharacter(type, character);
    }
  };

  return {
    segments,
    hourCycle,
    setSegment,
    onKeydown,
    onBeforeInput,
    resetTyping,
  };
}
