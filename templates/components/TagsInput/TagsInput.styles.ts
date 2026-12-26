import styles from "~/utils/styles";

export const tagsInputRootStyles = styles("flex flex-col gap-1");

export const tagsInputBoxStyles = styles("flex flex-wrap items-center", {
  size: {
    sm: "gap-1 px-1 py-0.5",
    md: "gap-1 px-1.5 py-0.75",
    lg: "gap-1.5 px-2 py-1.25",
  },
  disabled: {
    true: "cursor-not-allowed",
    false: "cursor-text",
  },
});

export const tagListStyles = styles("flex min-w-0 flex-wrap items-center", {
  size: {
    sm: "gap-1",
    md: "gap-1",
    lg: "gap-1.5",
  },
});

export const tagStyles = styles(
  "inline-flex min-w-0 max-w-full items-center gap-px rounded-1 bg-secondary text-secondary-foreground",
  {
    size: {
      sm: "h-5.5 pl-2 pr-1 text-xs",
      md: "h-6 pl-2 pr-1 text-xs",
      lg: "h-7 pl-2.5 pr-1.5 text-sm",
    },
  },
);

export const tagTextStyles = styles("truncate");

export const tagRemoveStyles = styles(
  "focus-ring relative flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-1 text-muted-foreground transition-colors duration-150 ease-in-out hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:hover:bg-transparent after:absolute after:-inset-0.5",
);

export const tagsInputFieldStyles = styles(
  "min-w-24 flex-1 bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
  {
    size: {
      sm: "h-5.5 px-1 text-xs",
      md: "h-6 px-1.5 text-sm",
      lg: "h-7 px-1.5 text-base",
    },
  },
);
