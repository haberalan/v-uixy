import styles from "~/utils/styles";

export const loaderStyles = styles(
  "inline-block shrink-0 animate-spin rounded-full border-solid border-current border-b-transparent motion-reduce:animate-[spin_1.5s_linear_infinite]",
  {
    size: {
      sm: "size-4 border-2",
      md: "size-8 border-4",
      lg: "size-12 border-8",
    },
  },
);
