import styles from "~/utils/styles";

export const progressStyles = styles(
  "relative w-full overflow-hidden rounded-full bg-muted",
  {
    size: {
      sm: "h-1",
      md: "h-2",
      lg: "h-3",
    },
  },
);

export const progressIndicatorStyles = styles(
  "h-full w-full rounded-full bg-primary transition-transform duration-300 ease-out motion-reduce:transition-none",
);

export const progressIndeterminateStyles = styles(
  "absolute inset-y-0 left-0 w-2/5 animate-[matcha-progress-indeterminate_1.4s_ease-in-out_infinite] rounded-full bg-primary motion-reduce:animate-none",
);

export const progressStaticIndeterminateStyles = styles(
  "h-full w-full rounded-full bg-primary/40",
);
