import styles from "~/utils/styles";

export const comboboxControlStyles = styles(
  "relative flex items-center",
  {
    size: {
      sm: "min-h-7 gap-1.5 py-0.5 pl-2 pr-1.5 text-xs",
      md: "min-h-8 gap-2 py-1 pl-3 pr-2 text-sm",
      lg: "min-h-10 gap-2 py-1.5 pl-3.5 pr-2.5 text-base",
    },
    disabled: {
      true: "cursor-not-allowed",
      false: "cursor-text",
    },
  },
);

export const comboboxValueStyles = styles(
  "flex min-w-0 flex-1 flex-wrap items-center gap-1",
);

export const comboboxInputStyles = styles(
  "flex-1 bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
  {
    disabled: {
      true: "min-w-0",
      false: "min-w-16",
    },
  },
);

export const comboboxTrailingStyles = styles(
  "ml-auto flex shrink-0 items-center gap-1.5",
);

export const comboboxToggleStyles = styles(
  "flex shrink-0 cursor-pointer items-center justify-center rounded-1 disabled:cursor-not-allowed",
);
