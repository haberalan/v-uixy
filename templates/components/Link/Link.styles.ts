import styles from "~/utils/styles";

export const linkStyles = styles("", {
  raw: {
    true: "",
    false:
      "rounded-1 focus-ring data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  },
});
