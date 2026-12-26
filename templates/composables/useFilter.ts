import { useLocale } from "./useLocale";

const LETTERS_WITHOUT_DECOMPOSITION: Record<string, string> = {
  ł: "l",
  đ: "d",
  ø: "o",
  ß: "ss",
  æ: "ae",
  œ: "oe",
};

export const normalizeForSearch = (text: string, locale?: string): string =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase(locale)
    .replace(
      /[łđøßæœ]/g,
      (letter) => LETTERS_WITHOUT_DECOMPOSITION[letter] ?? letter,
    );

export interface UseFilterReturn {
  normalize: (text: string) => string;
  contains: (text: string, query: string) => boolean;
  startsWith: (text: string, query: string) => boolean;
}

export function useFilter(): UseFilterReturn {
  const { locale } = useLocale();

  const normalize = (text: string) => normalizeForSearch(text, locale.value);

  const contains = (text: string, query: string) =>
    normalize(text).includes(normalize(query.trim()));

  const startsWith = (text: string, query: string) =>
    normalize(text).startsWith(normalize(query.trim()));

  return { normalize, contains, startsWith };
}
