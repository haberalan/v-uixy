import styles from "~/utils/styles";

export const timePickerRootStyles = styles("flex w-full flex-col gap-1");

export const timePickerControlStyles = styles("flex items-center gap-2", {
  size: {
    sm: "min-h-7 px-2 text-xs",
    md: "min-h-8 px-3 text-sm",
    lg: "min-h-10 px-3.5 text-base",
  },
});

export const timePickerIconStyles = styles("shrink-0 text-muted-foreground");

export const timePickerSegmentsStyles = styles(
  "flex items-center tabular-nums",
);

export const timePickerSeparatorStyles = styles(
  "px-0.5 text-muted-foreground select-none",
);

export const timePickerSegmentStyles = styles(
  "focus-ring rounded-1 px-0.5 text-center font-500 caret-transparent outline-none select-none focus:bg-accent focus:text-accent-foreground",
  {
    placeholder: {
      true: "text-muted-foreground",
      false: "",
    },
    dayPeriod: {
      true: "ml-1 min-w-[2.5ch]",
      false: "min-w-[2.5ch]",
    },
  },
);
