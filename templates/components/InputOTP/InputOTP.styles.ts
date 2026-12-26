import styles from "~/utils/styles";

export const inputOTPRootStyles = styles("flex flex-col gap-1");

export const inputOTPGroupStyles = styles("flex items-center gap-1");

export const inputOTPCellStyles = styles(
  "relative h-12 w-10 p-0 text-center text-lg font-500 shadow-sm placeholder:text-muted-foreground focus-visible:z-10",
  {
    busy: {
      true: "text-muted-foreground",
      false: "",
    },
    start: {
      outer: "rounded-l-3",
      inner: "rounded-l-1",
      none: "rounded-l-none border-l-0",
    },
    end: {
      outer: "rounded-r-3",
      inner: "rounded-r-1",
      none: "rounded-r-none border-r-input",
    },
  },
);

export const inputOTPSeparatorStyles = styles(
  "flex items-center text-foreground",
);

export const inputOTPSeparatorLineStyles = styles(
  "h-0.5 w-1 rounded-1 bg-foreground",
);
