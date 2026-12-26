import styles from "~/utils/styles";

export const numberFieldRootStyles = styles("flex flex-col gap-1");

export const numberFieldBoxStyles = styles(
  "flex items-stretch overflow-hidden",
);

export const numberFieldInputStyles = styles("text-center tabular-nums");

export const numberFieldButtonStyles = styles(
  "flex shrink-0 cursor-pointer items-center justify-center text-muted-foreground transition-colors duration-150 ease-in-out hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-muted-foreground",
  {
    size: {
      sm: "w-7",
      md: "w-8",
      lg: "w-10",
    },
  },
);
