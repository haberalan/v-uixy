import styles from "~/utils/styles";

export const badgeStyles = styles(
  "inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap border border-transparent transition-colors duration-200 ease-in-out motion-reduce:transition-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
  {
    variant: {
      default: "bg-primary text-primary-foreground",
      secondary: "bg-secondary text-secondary-foreground",
      outline: "border-border bg-transparent text-foreground",
      destructive: "bg-destructive text-destructive-foreground",
      success: "bg-success text-success-foreground",
      warning: "bg-warning text-warning-foreground",
    },
    size: {
      xs: "px-2 text-xs",
      sm: "px-2 py-0.5 text-xs",
      md: "px-3 py-1 text-sm",
      lg: "px-4 py-1 text-md",
    },
    rounded: {
      true: "rounded-full",
      false: "rounded-1",
    },
    interactive: {
      true: "cursor-pointer focus-ring",
      false: "cursor-default",
    },
  },
  {
    "variant.default+interactive.true": "hover:bg-primary/90",
    "variant.secondary+interactive.true":
      "hover:bg-accent hover:text-accent-foreground",
    "variant.outline+interactive.true":
      "hover:bg-accent hover:text-accent-foreground",
    "variant.destructive+interactive.true": "hover:bg-destructive/90",
    "variant.success+interactive.true": "hover:bg-success/90",
    "variant.warning+interactive.true": "hover:bg-warning/90",
  },
);

export const iconStyles = styles("", {
  size: {
    xs: "size-3",
    sm: "size-3",
    md: "size-4",
    lg: "size-5",
  },
  position: {
    left: "",
    right: "order-1",
  },
});
