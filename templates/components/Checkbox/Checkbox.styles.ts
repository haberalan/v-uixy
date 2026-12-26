import styles from "~/utils/styles";

export const checkboxStyles = styles(
  "inline-flex items-center gap-2 text-foreground",
  {
    disabled: {
      true: "cursor-not-allowed opacity-50",
      false: "",
    },
  },
);

export const controlStyles = styles(
  "relative inline-flex shrink-0 items-center justify-center",
);

export const inputStyles = styles(
  "focus-ring cursor-pointer appearance-none rounded-1 border border-foreground bg-transparent transition-colors duration-150 ease-in-out hover:bg-accent checked:bg-foreground checked:hover:bg-primary indeterminate:bg-foreground indeterminate:hover:bg-primary disabled:pointer-events-none motion-reduce:transition-none",
  {
    size: {
      sm: "size-3.5",
      md: "size-4",
      lg: "size-5",
    },
    invalid: {
      true: "border-destructive",
      false: "",
    },
  },
);

export const indicatorStyles = styles(
  "pointer-events-none absolute inset-0 flex items-center justify-center",
);

export const iconStyles = styles("text-background", {
  size: {
    sm: "size-2.5",
    md: "size-3",
    lg: "size-4",
  },
});

export const labelStyles = styles("", {
  size: {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-md",
  },
});
