import styles from "~/utils/styles";

export const inputRootStyles = styles("flex flex-col gap-1");

export const inputBoxStyles = styles("flex items-center", {
  disabled: {
    true: "cursor-not-allowed",
    false: "cursor-text",
  },
});

export const inputStyles = styles("", {
  leading: {
    true: "pl-2",
    false: "",
  },
  trailing: {
    true: "pr-2",
    false: "",
  },
});

export const adornmentStyles = styles(
  "flex shrink-0 items-center text-muted-foreground transition-colors duration-150 ease-in-out",
  {
    side: {
      left: "",
      right: "",
    },
    size: {
      sm: "",
      md: "",
      lg: "",
    },
    status: {
      default: "",
      valid: "",
      error: "text-destructive",
    },
  },
  {
    "side.left+size.sm": "pl-2",
    "side.left+size.md": "pl-2.5",
    "side.left+size.lg": "pl-3",
    "side.right+size.sm": "pr-2",
    "side.right+size.md": "pr-2.5",
    "side.right+size.lg": "pr-3",
  },
);

export const iconButtonStyles = styles(
  "focus-ring -m-1 flex cursor-pointer items-center justify-center rounded-1 p-1 transition-colors duration-150 ease-in-out hover:text-foreground disabled:cursor-not-allowed disabled:hover:text-muted-foreground",
);
