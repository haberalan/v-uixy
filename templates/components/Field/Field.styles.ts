import styles from "~/utils/styles";

export const fieldStyles = styles("flex flex-col gap-1");

export const fieldMessageStyles = styles(
  "transition-colors duration-150 ease-in-out",
  {
    status: {
      default: "text-muted-foreground",
      valid: "text-success",
      error: "text-destructive",
    },
    size: {
      sm: "text-[11px] leading-3.5",
      md: "text-xs",
      lg: "text-sm",
    },
  },
);

export const fieldControlStyles = styles(
  "w-full rounded-1 border bg-surface text-surface-foreground transition-colors duration-150 ease-in-out",
  {
    status: {
      default: "border-input",
      valid: "border-success",
      error: "border-destructive",
    },
    disabled: {
      true: "cursor-not-allowed bg-muted text-muted-foreground",
      false: "",
    },
    focus: {
      self: "focus-ring",
      within:
        "has-[[data-slot=control]:focus-visible]:outline-2 has-[[data-slot=control]:focus-visible]:outline-offset-1 has-[[data-slot=control]:focus-visible]:outline-ring",
    },
  },
);

export const fieldInputStyles = styles(
  "min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
  {
    size: {
      sm: "px-2 py-1.25 text-xs",
      md: "px-3 py-1.5 text-sm",
      lg: "px-3.5 py-1.75 text-base",
    },
  },
);
