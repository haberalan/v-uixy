import styles from "~/utils/styles";

export const emptyStyles = styles(
  "flex min-w-0 flex-col items-center justify-center gap-6 rounded-2 p-6 text-center text-balance md:p-12",
  {
    variant: {
      default: "",
      outline: "border border-dashed border-border",
    },
  },
);

export const emptyHeaderStyles = styles(
  "flex max-w-sm flex-col items-center gap-2",
);

export const emptyMediaStyles = styles(
  "mb-2 flex shrink-0 items-center justify-center",
  {
    icon: {
      true: "size-10 rounded-2 bg-muted text-foreground",
      false: "",
    },
  },
);

export const emptyTitleStyles = styles("text-lg font-500 tracking-tight");

export const emptyDescriptionStyles = styles("text-sm text-muted-foreground");

export const emptyActionsStyles = styles(
  "flex w-full max-w-sm flex-wrap items-center justify-center gap-2",
);
