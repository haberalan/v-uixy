import styles from "~/utils/styles";

export const toggleGroupStyles = styles("inline-flex gap-1", {
  orientation: {
    horizontal: "flex-row items-center",
    vertical: "flex-col items-stretch [&>button]:w-auto",
  },
});
