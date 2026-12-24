import { twMerge } from "~/utils/twMerge";

type ConditionsType<T> = {
  [K in keyof T]?: keyof T[K] extends "true" | "false"
    ? keyof T[K] | boolean
    : keyof T[K];
};

function styles(base: string | string[]): (additional?: string) => string;

function styles<T extends Record<string, Record<string, string>>>(
  base: string | string[],
  styleObj: T
): (conditions?: ConditionsType<T>, additional?: string) => string;

/** Keys in `combinations` join conditions with "+", e.g. "variant.primary+size.sm". */
function styles<T extends Record<string, Record<string, string>>>(
  base: string | string[],
  styleObj: T,
  combinations: Record<string, string>
): (conditions?: ConditionsType<T>, additional?: string) => string;

function styles<T extends Record<string, Record<string, string>>>(
  base: string | string[],
  styleObj?: T,
  combinations?: Record<string, string>
):
  | ((conditions?: ConditionsType<T>, additional?: string) => string)
  | ((additional?: string) => string) {
  if (styleObj === undefined) {
    return (additional?: string) =>
      twMerge(
        Array.isArray(base)
          ? base.join(" ")
          : base + (additional ? ` ${additional}` : "")
      );
  }

  return (conditions?: ConditionsType<T>, additional?: string) => {
    let result = Array.isArray(base) ? base.join(" ") : base;
    const combinationClasses: string[] = [];

    for (const [key, value] of Object.entries(conditions ?? {})) {
      if (styleObj[key as keyof T] && value !== undefined) {
        const formattedVal = value.toString();
        result += ` ${
          styleObj[key as keyof T][formattedVal as keyof T[keyof T]]
        }`;
      }
    }

    if (combinations && conditions) {
      for (const [combinationKey, combinationValue] of Object.entries(
        combinations
      )) {
        const conditionPairs = combinationKey.split("+").map((condition) => {
          const [conditionKey, conditionValue] = condition.split(".");
          return { conditionKey, conditionValue };
        });

        const isCombinationSatisfied = conditionPairs.every(
          ({ conditionKey, conditionValue }) =>
            conditions[conditionKey] &&
            conditions[conditionKey]?.toString() === conditionValue
        );

        if (isCombinationSatisfied) {
          combinationClasses.push(combinationValue);
        }
      }

      if (combinationClasses.length > 0) {
        result += ` ${combinationClasses.join(" ")}`;
      }
    }

    result = result.trim();

    return twMerge((result += additional ? ` ${additional}` : "").trim());
  };
}

export default styles;
