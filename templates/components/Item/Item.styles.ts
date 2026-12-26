import styles from "~/utils/styles";

export const itemStyles = styles(
  "flex items-center rounded-2 border border-solid border-transparent text-sm transition-colors duration-150 motion-reduce:transition-none",
  {
    variant: {
      default: "bg-transparent",
      outline: "border-border",
      muted: "bg-muted/50",
    },
    size: {
      sm: "gap-2.5 px-3 py-2",
      md: "gap-4 p-4",
      lg: "gap-4 px-5 py-5",
    },
    interactive: {
      true: "w-full cursor-pointer text-left hover:bg-accent/50 focus-ring",
      false: "",
    },
  },
);

export const itemMediaStyles = styles(
  "flex shrink-0 items-center justify-center",
  {
    icon: {
      true: "size-8 rounded-1 border border-solid border-border bg-muted",
      false: "",
    },
  },
);

export const itemContentStyles = styles("flex min-w-0 flex-1 flex-col gap-1");

export const itemTitleStyles = styles(
  "flex w-fit items-center gap-2 font-500 leading-snug",
);

export const itemDescriptionStyles = styles(
  "line-clamp-2 text-sm leading-normal text-muted-foreground",
);

export const itemActionsStyles = styles("flex shrink-0 items-center gap-2");
