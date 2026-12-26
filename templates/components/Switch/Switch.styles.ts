import styles from "~/utils/styles";
import type { MtSize } from "~/types/field";

export const switchStyles = styles(
  "inline-flex items-center gap-2 text-foreground",
  {
    disabled: {
      true: "cursor-not-allowed opacity-50",
      false: "",
    },
  },
);

export const controlStyles = styles(
  "relative inline-flex shrink-0 items-center",
);

export const trackStyles = styles(
  "focus-ring box-content cursor-pointer appearance-none rounded-full border-2 border-input bg-input transition-colors duration-200 ease-in-out checked:border-foreground checked:bg-foreground disabled:pointer-events-none motion-reduce:transition-none",
  {
    size: {
      sm: "h-3 w-6",
      md: "h-4 w-8",
      lg: "h-5 w-10",
    },
    invalid: {
      true: "border-destructive checked:border-destructive",
      false: "",
    },
  },
);

export const thumbStyles = styles(
  "pointer-events-none absolute left-0.5 rounded-full shadow-xs transition-colors duration-200 ease-in-out motion-reduce:transition-none",
  {
    size: {
      sm: "size-3",
      md: "size-4",
      lg: "size-5",
    },
    checked: {
      true: "bg-background",
      false: "bg-background dark:bg-foreground",
    },
  },
);

export const thumbTravel: Record<MtSize, number> = {
  sm: 12,
  md: 16,
  lg: 20,
};

export const labelStyles = styles("", {
  size: {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-md",
  },
});
