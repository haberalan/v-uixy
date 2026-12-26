import styles from "~/utils/styles";

export const avatarStyles = styles(
  "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden bg-muted font-600 text-foreground",
  {
    size: {
      sm: "size-6 text-[10px]",
      md: "size-8 text-xs",
      lg: "size-12 text-base",
    },
    shape: {
      circle: "rounded-full",
      square: "rounded-2",
    },
  },
);

export const avatarImageStyles = styles(
  "absolute inset-0 size-full object-cover transition-opacity duration-150 motion-reduce:transition-none",
  {
    loaded: {
      true: "opacity-100",
      false: "opacity-0",
    },
  },
);

export const avatarFallbackStyles = styles("leading-none");
