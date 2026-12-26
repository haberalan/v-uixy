import styles from "~/utils/styles";

export const nativeSelectRootStyles = styles("flex flex-col gap-1");

export const nativeSelectWrapperStyles = styles("relative flex items-center");

export const nativeSelectStyles = styles(
  "cursor-pointer appearance-none dark:scheme-dark disabled:cursor-not-allowed",
  {
    size: {
      sm: "py-1.25 pl-2 pr-7 text-xs",
      md: "py-1.5 pl-3 pr-9 text-sm",
      lg: "py-1.75 pl-3.5 pr-10 text-base",
    },
    placeholder: {
      true: "text-muted-foreground",
      false: "",
    },
  },
);

export const nativeSelectIconStyles = styles(
  "pointer-events-none absolute text-muted-foreground",
  {
    size: {
      sm: "right-2",
      md: "right-2.5",
      lg: "right-3",
    },
  },
);

export const nativeSelectOptionStyles = styles(
  "bg-surface text-surface-foreground",
);
