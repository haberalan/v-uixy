import styles from "~/utils/styles";

export const kbdStyles = styles(
  "inline-flex w-fit shrink-0 select-none items-center justify-center gap-1 rounded-1 border border-border bg-muted font-sans font-500 text-foreground",
  {
    size: {
      sm: "h-5 min-w-5 px-1 text-xs [&_svg]:size-3",
      md: "h-6 min-w-6 px-1.5 text-xs [&_svg]:size-3.5",
      lg: "h-7 min-w-7 px-2 text-sm [&_svg]:size-4",
    },
  },
);

export const kbdGroupStyles = styles("inline-flex items-center gap-1");
