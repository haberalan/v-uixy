import styles from "~/utils/styles";

export const linkStyles = styles("", {
  raw: {
    true: "",
    false:
      "rounded-1 underline underline-offset-4 transition-colors duration-150 ease-in-out hover:text-muted-foreground focus-ring data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  },
});
