import { twMerge } from "~/utils/twMerge";

type ConditionsType<T> = {
  [K in keyof T]?: keyof T[K] extends "true" | "false"
    ? keyof T[K] | boolean
    : keyof T[K];
};

const joinBase = (base: string | string[]): string =>
  Array.isArray(base) ? base.join(" ") : base;

const merge = (classes: string, additional?: string): string =>
  twMerge(additional ? `${classes} ${additional}` : classes);

function styles(base: string | string[]): (additional?: string) => string;

function styles<T extends Record<string, Record<string, string>>>(
  base: string | string[],
  styleObj: T,
): (conditions?: ConditionsType<T>, additional?: string) => string;

/** Keys in `combinations` join conditions with "+", e.g. "variant.primary+size.sm". */
function styles<T extends Record<string, Record<string, string>>>(
  base: string | string[],
  styleObj: T,
  combinations: Record<string, string>,
): (conditions?: ConditionsType<T>, additional?: string) => string;

function styles<T extends Record<string, Record<string, string>>>(
  base: string | string[],
  styleObj?: T,
  combinations?: Record<string, string>,
):
  | ((conditions?: ConditionsType<T>, additional?: string) => string)
  | ((additional?: string) => string) {
  const baseClasses = joinBase(base);

  if (styleObj === undefined) {
    return (additional?: string) => merge(baseClasses, additional);
  }

  return (conditions?: ConditionsType<T>, additional?: string) => {
    const classes: string[] = [baseClasses];

    for (const [key, value] of Object.entries(conditions ?? {})) {
      const variants = styleObj[key as keyof T];

      if (variants && value !== undefined) {
        const variantClasses = variants[String(value)];

        if (variantClasses) classes.push(variantClasses);
      }
    }

    if (combinations && conditions) {
      const activeConditions = conditions as Record<string, unknown>;

      for (const [combinationKey, combinationValue] of Object.entries(
        combinations,
      )) {
        const isCombinationSatisfied = combinationKey
          .split("+")
          .every((condition) => {
            const [conditionKey = "", conditionValue] = condition.split(".");

            return String(activeConditions[conditionKey]) === conditionValue;
          });

        if (isCombinationSatisfied) classes.push(combinationValue);
      }
    }

    return merge(classes.join(" ").trim(), additional);
  };
}

export default styles;
