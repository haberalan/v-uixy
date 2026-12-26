import styles from "~/utils/styles";

export const breadcrumbListStyles = styles("flex flex-wrap items-center", {
  size: {
    sm: "gap-1 text-xs",
    md: "gap-1.5 text-sm",
    lg: "gap-2 text-base",
  },
});

export const breadcrumbItemStyles = styles("inline-flex items-center");

export const breadcrumbLinkStyles = styles(
  "inline-flex items-center gap-1.5 rounded-1 text-muted-foreground transition-colors duration-150 ease-in-out hover:text-foreground focus-ring motion-reduce:transition-none",
);

export const breadcrumbTextStyles = styles(
  "inline-flex items-center gap-1.5 text-muted-foreground",
);

export const breadcrumbCurrentStyles = styles(
  "inline-flex items-center gap-1.5 font-500 text-foreground",
);

export const breadcrumbSeparatorStyles = styles(
  "inline-flex items-center text-muted-foreground/70 select-none",
);

export const breadcrumbEllipsisStyles = styles(
  "inline-flex cursor-pointer items-center justify-center rounded-1 p-0.5 text-muted-foreground transition-colors duration-150 ease-in-out hover:text-foreground focus-ring motion-reduce:transition-none",
);

export const breadcrumbIconStyles = styles("shrink-0", {
  size: {
    sm: "h-3.5 w-3.5",
    md: "h-4 w-4",
    lg: "h-5 w-5",
  },
});

export const breadcrumbSeparatorIconStyles = styles("shrink-0", {
  size: {
    sm: "h-3 w-3",
    md: "h-3.5 w-3.5",
    lg: "h-4 w-4",
  },
});
