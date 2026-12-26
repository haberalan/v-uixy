import styles from "~/utils/styles";

export const textareaRootStyles = styles("flex flex-col gap-1");

export const textareaStyles = styles(
  "block scrollbar placeholder:text-muted-foreground",
  {
    size: {
      sm: "px-2 py-1.25 text-xs",
      md: "px-3 py-1.5 text-sm",
      lg: "px-3.5 py-1.75 text-base",
    },
    resizable: {
      true: "resize-y",
      false: "resize-none",
    },
  },
);

export const footerStyles = styles(
  "flex items-start gap-2 [&:not(:has(p,span))]:hidden",
);

export const messageAlignStyles = styles("", {
  align: {
    left: "text-left",
    center: "text-center",
    right: "text-right",
  },
});

export const counterStyles = styles(
  "ml-auto shrink-0 tabular-nums text-muted-foreground",
  {
    size: {
      sm: "text-[11px] leading-3.5",
      md: "text-xs",
      lg: "text-sm",
    },
  },
);
