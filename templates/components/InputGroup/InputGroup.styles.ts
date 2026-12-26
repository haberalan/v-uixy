import styles from "~/utils/styles";

export const inputGroupStyles = styles([
  "group/input-group flex min-w-0 items-center",
  "has-[[data-slot=control][data-status=valid]:enabled:not([aria-invalid=true])]:border-success",
  "has-[[data-slot=control][aria-invalid=true]:enabled]:border-destructive",
  "has-[[data-slot=control]:disabled]:cursor-not-allowed has-[[data-slot=control]:disabled]:bg-muted has-[[data-slot=control]:disabled]:text-muted-foreground",
  "has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-start]]:items-stretch",
  "has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-end]]:items-stretch",
]);

export const inputGroupAddonStyles = styles(
  "flex cursor-text select-none items-center gap-2 text-muted-foreground",
  {
    align: {
      "inline-start": "order-first",
      "inline-end": "order-last",
      "block-start": "order-first justify-start",
      "block-end": "order-last justify-start",
    },
    size: {
      sm: "text-xs",
      md: "text-sm",
      lg: "text-base",
    },
  },
  {
    "align.inline-start+size.sm": "pl-2",
    "align.inline-start+size.md": "pl-2.5",
    "align.inline-start+size.lg": "pl-3",
    "align.inline-end+size.sm": "pr-2",
    "align.inline-end+size.md": "pr-2.5",
    "align.inline-end+size.lg": "pr-3",
    "align.block-start+size.sm": "px-2 pt-1.25",
    "align.block-start+size.md": "px-3 pt-1.5",
    "align.block-start+size.lg": "px-3.5 pt-1.75",
    "align.block-end+size.sm": "px-2 pb-1.25",
    "align.block-end+size.md": "px-3 pb-1.5",
    "align.block-end+size.lg": "px-3.5 pb-1.75",
  },
);

export const inputGroupControlStyles = styles([
  "group-has-[>[data-align=inline-start]]/input-group:pl-2",
  "group-has-[>[data-align=inline-end]]/input-group:pr-2",
]);

export const inputGroupTextareaStyles = styles(
  "block w-full resize-none scrollbar",
);

export const inputGroupTextStyles = styles(
  "flex items-center gap-2 text-muted-foreground",
);

export const inputGroupButtonStyles = styles(
  "focus-ring inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 rounded-1 font-500 transition-colors duration-150 ease-in-out disabled:cursor-not-allowed disabled:opacity-50",
  {
    variant: {
      ghost:
        "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
      secondary:
        "bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground",
    },
    size: {
      sm: "h-5 px-1.5 text-xs",
      md: "h-6 px-2 text-xs",
      lg: "h-7 px-2.5 text-sm",
    },
    iconOnly: {
      true: "px-0",
      false: "",
    },
  },
  {
    "size.sm+iconOnly.true": "w-5",
    "size.md+iconOnly.true": "w-6",
    "size.lg+iconOnly.true": "w-7",
  },
);
