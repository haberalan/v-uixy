import styles from "~/utils/styles";

export const paginationStyles = styles("flex");

export const paginationListStyles = styles("flex flex-wrap items-center gap-1");

export const paginationButtonStyles = styles(
  "inline-flex shrink-0 cursor-pointer select-none items-center justify-center rounded-1 font-500 tabular-nums transition-colors focus-ring motion-reduce:transition-none disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
  {
    size: {
      sm: "h-7 min-w-7 px-1.5 text-xs",
      md: "h-8 min-w-8 px-2 text-sm",
      lg: "h-10 min-w-10 px-3 text-base",
    },
    active: {
      true: "bg-primary text-primary-foreground hover:bg-primary/90",
      false: "text-foreground hover:bg-accent hover:text-accent-foreground",
    },
  },
);

export const paginationIconStyles = styles("", {
  size: {
    sm: "size-4",
    md: "size-4",
    lg: "size-5",
  },
});

export const paginationEllipsisStyles = styles(
  "inline-flex shrink-0 items-center justify-center text-muted-foreground",
  {
    size: {
      sm: "h-7 min-w-7",
      md: "h-8 min-w-8",
      lg: "h-10 min-w-10",
    },
  },
);
