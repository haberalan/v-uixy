import styles from "~/utils/styles";

export const labelStyles = styles(
  "inline-flex items-center gap-0.5 font-500 text-foreground transition-colors duration-150 ease-in-out",
  {
    size: {
      sm: "text-[11px] leading-3.5",
      md: "text-xs",
      lg: "text-sm",
    },
    disabled: {
      true: "cursor-not-allowed text-muted-foreground",
      false: "",
    },
  },
);

export const requiredIndicatorStyles = styles("text-destructive");
