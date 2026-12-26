import styles from "~/utils/styles";

export const calendarStyles = styles(
  "w-fit rounded-2 border border-border bg-background p-3 text-foreground shadow-xs",
);

export const calendarMonthsStyles = styles("flex flex-col gap-4 sm:flex-row");

export const calendarMonthStyles = styles("flex flex-col gap-2");

export const calendarHeaderStyles = styles(
  "flex h-7 items-center justify-between gap-2",
);

export const calendarHeadingStyles = styles(
  "flex-1 text-center text-sm font-500",
);

export const calendarNavPlaceholderStyles = styles("size-7 shrink-0");

export const calendarGridStyles = styles(
  "border-separate border-spacing-x-0 border-spacing-y-1 text-sm",
);

export const calendarWeekdayStyles = styles(
  "h-7 w-8 p-0 text-center text-xs font-400 text-muted-foreground",
);

export const calendarCellStyles = styles("p-0 text-center", {
  inRange: {
    true: "bg-accent",
    false: "",
  },
  rangeStart: {
    true: "rounded-l-1",
    false: "",
  },
  rangeEnd: {
    true: "rounded-r-1",
    false: "",
  },
});

export const calendarDayStyles = styles(
  "focus-ring mx-auto flex size-8 items-center justify-center rounded-1 tabular-nums transition-colors duration-150 ease-in-out",
  {
    selected: {
      true: "bg-foreground text-background",
      false: "",
    },
    inRange: {
      true: "text-accent-foreground",
      false: "",
    },
    outside: {
      true: "text-muted-foreground opacity-35",
      false: "cursor-pointer disabled:cursor-not-allowed disabled:opacity-35",
    },
    today: {
      true: "ring-1 ring-muted-foreground/40 ring-inset",
      false: "",
    },
  },
  {
    "selected.false+outside.false+inRange.false":
      "hover:bg-accent hover:text-accent-foreground disabled:hover:bg-transparent",
  },
);
