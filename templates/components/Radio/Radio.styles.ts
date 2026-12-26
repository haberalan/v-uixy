import styles from "~/utils/styles";

export const radioStyles = styles(
  "inline-flex items-center gap-2 text-foreground",
  {
    disabled: {
      true: "cursor-not-allowed opacity-50",
      false: "",
    },
  },
);

export const radioInputStyles = styles(
  "focus-ring relative size-4 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-foreground bg-transparent transition-colors duration-150 ease-in-out after:absolute after:top-0.5 after:left-0.5 after:size-2 after:rounded-full after:bg-foreground after:content-none hover:bg-accent checked:after:content-[''] disabled:pointer-events-none motion-reduce:transition-none",
  {
    invalid: {
      true: "border-destructive",
      false: "",
    },
  },
);

export const radioLabelStyles = styles("text-sm");
