import styles from "~/utils/styles";

export const fileUploadRootStyles = styles(
  "relative flex w-full flex-col gap-2",
);

export const dropzoneStyles = styles(
  "focus-ring relative flex w-full flex-col items-center justify-center gap-2 rounded-2 border border-dashed px-6 py-8 text-center transition-colors duration-150 ease-in-out",
  {
    state: {
      default: "cursor-pointer border-input bg-surface hover:bg-muted",
      dragging: "cursor-copy border-ring bg-muted",
      error: "cursor-pointer border-destructive bg-surface hover:bg-muted",
      disabled: "cursor-not-allowed border-input bg-muted",
    },
  },
);

export const dropzoneIconStyles = styles(
  "transition-colors duration-150 ease-in-out",
  {
    state: {
      default: "text-muted-foreground",
      dragging: "text-foreground",
      error: "text-destructive",
      disabled: "text-muted-foreground",
    },
  },
);

export const dropzoneLabelStyles = styles("text-sm font-500 text-foreground", {
  state: {
    default: "",
    dragging: "",
    error: "",
    disabled: "text-muted-foreground",
  },
});

export const dropzoneHintStyles = styles("text-xs text-muted-foreground");

export const fileListStyles = styles("flex flex-col gap-2");

export const fileRowStyles = styles(
  "flex items-center gap-3 rounded-1 border border-border bg-surface px-3 py-2",
);

export const fileIconStyles = styles("text-muted-foreground");

export const fileNameStyles = styles(
  "min-w-0 flex-1 truncate text-sm text-surface-foreground",
);

export const fileSizeStyles = styles("shrink-0 text-xs text-muted-foreground");
