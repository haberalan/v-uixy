import styles from "~/utils/styles";

export const buttonStyles = styles(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap border border-transparent font-500 transition-all duration-200 ease-in-out focus-ring motion-reduce:transition-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[loading]:pointer-events-none",
  {
    variant: {
      default:
        "bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-xs",
      secondary:
        "bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground hover:shadow-xs",
      outline:
        "border-border bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground",
      ghost:
        "bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground",
      link: "bg-transparent text-foreground underline-offset-4 hover:underline",
      destructive:
        "bg-destructive text-destructive-foreground hover:bg-destructive/90 hover:shadow-xs",
    },
    size: {
      sm: "h-7 px-4 text-button-sm",
      md: "h-8 px-6 text-button-md",
      lg: "h-10 px-8 text-button-lg",
    },
    rounded: {
      true: "rounded-full",
      false: "rounded-1",
    },
  },
);

export const contentStyles = styles(
  "inline-flex items-center justify-center gap-2",
);

export const spinnerStyles = styles(
  "absolute inset-0 flex items-center justify-center",
);

export const iconStyles = styles("", {
  size: {
    sm: "size-4",
    md: "size-5",
    lg: "size-5",
  },
  position: {
    left: "-ml-2",
    right: "-mr-2",
  },
});
