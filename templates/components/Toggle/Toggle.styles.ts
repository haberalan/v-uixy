import styles from "~/utils/styles";

export const toggleStyles = styles(
  "focus-ring inline-flex w-fit shrink-0 cursor-pointer items-center justify-center gap-1 rounded-1 border transition-colors duration-150 ease-in-out disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
  {
    variant: {
      default: "border-transparent",
      outline: "border-border",
    },
    size: {
      sm: "h-7 min-w-7 px-1 text-xs",
      md: "h-8 min-w-8 px-1 text-sm",
      lg: "h-10 min-w-10 px-2 text-sm",
    },
    pressed: {
      true: "bg-muted text-foreground",
      false: "text-muted-foreground hover:bg-muted hover:text-foreground",
    },
  },
);

export const toggleLabelStyles = styles("px-1");

export const toggleIconStyles = styles("shrink-0", {
  size: {
    sm: "size-4",
    md: "size-6",
    lg: "size-6",
  },
});
