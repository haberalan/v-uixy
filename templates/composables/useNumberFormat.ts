import {
  computed,
  toValue,
  type ComputedRef,
  type MaybeRefOrGetter,
} from "vue";

export interface UseNumberFormatReturn {
  formatter: ComputedRef<Intl.NumberFormat>;
  format: (value: number | null | undefined) => string;
  parse: (text: string) => number | null;
}

interface NumberSymbols {
  group: string;
  decimal: string;
  minus: string;
  digits: string[];
}

const readSymbols = (
  locale: string,
  numberingSystem: string | undefined,
): NumberSymbols => {
  const parts = new Intl.NumberFormat(locale, {
    numberingSystem,
  }).formatToParts(-12345.6);
  const findPart = (type: Intl.NumberFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  const digits = new Intl.NumberFormat(locale, {
    numberingSystem,
    useGrouping: false,
  })
    .format(9876543210)
    .split("")
    .reverse();

  return {
    group: findPart("group"),
    decimal: findPart("decimal") || ".",
    minus: findPart("minusSign") || "-",
    digits,
  };
};

export function useNumberFormat(
  locale: MaybeRefOrGetter<string>,
  options?: MaybeRefOrGetter<Intl.NumberFormatOptions | undefined>,
): UseNumberFormatReturn {
  const formatter = computed(
    () => new Intl.NumberFormat(toValue(locale), toValue(options)),
  );

  const symbols = computed(() =>
    readSymbols(toValue(locale), toValue(options)?.numberingSystem),
  );

  const format = (value: number | null | undefined) =>
    value === null || value === undefined ? "" : formatter.value.format(value);

  const parse = (text: string): number | null => {
    const { group, decimal, minus, digits } = symbols.value;
    let normalized = text.trim();

    if (!normalized) return null;

    digits.forEach((digit, index) => {
      normalized = normalized.replaceAll(digit, String(index));
    });

    if (group) normalized = normalized.replaceAll(group, "");

    normalized = normalized
      .replace(/\s/g, "")
      .replaceAll(decimal, ".")
      .replaceAll(minus, "-")
      .replaceAll("−", "-")
      .replace(/[^\d.-]/g, "");

    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(normalized)) return NaN;

    const value = Number(normalized);

    return toValue(options)?.style === "percent" ? value / 100 : value;
  };

  return { formatter, format, parse };
}
