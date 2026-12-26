import styles from "~/utils/styles";

export const segmentedTrackStyles = styles(
  "relative isolate inline-flex items-center gap-1 rounded-1 bg-muted p-0.5",
  {
    fullWidth: {
      true: "flex w-full",
      false: "w-fit",
    },
  },
);

export const segmentStyles = styles(
  "focus-ring relative flex cursor-pointer items-center justify-center rounded-1 font-500 select-none transition-colors duration-150 ease-in-out disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
  {
    size: {
      sm: "h-6 px-2.5 text-xs",
      md: "h-7 px-3 text-sm",
      lg: "h-9 px-4 text-sm",
    },
    selected: {
      true: "text-foreground",
      false: "text-foreground/60 hover:text-foreground",
    },
    fullWidth: {
      true: "flex-1",
      false: "",
    },
  },
);

export const segmentPillStyles = styles(
  "absolute inset-0 rounded-1 bg-surface shadow-xs dark:bg-foreground/20",
);

export const segmentContentStyles = styles(
  "relative z-10 flex items-center gap-1.5",
);

export const segmentIconStyles = styles("shrink-0", {
  size: {
    sm: "h-3.5 w-3.5",
    md: "h-4 w-4",
    lg: "h-4 w-4",
  },
});
