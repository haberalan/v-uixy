import styles from "~/utils/styles";

export const cardStyles = styles(
  "rounded-2 border border-solid border-border bg-surface px-4 py-2",
  {
    interactive: {
      true: "block cursor-pointer text-left transition-colors duration-150 hover:border-muted-foreground focus-ring motion-reduce:transition-none",
      false: "",
    },
  },
);

export const cardHeaderStyles = styles(
  "grid auto-rows-min items-start gap-1 py-2 has-data-[slot=card-action]:grid-cols-[1fr_auto]",
);

export const cardTitleStyles = styles("text-base font-600 leading-snug");

export const cardDescriptionStyles = styles("text-sm text-muted-foreground");

export const cardActionStyles = styles(
  "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
);

export const cardContentStyles = styles("py-2");

export const cardFooterStyles = styles("flex items-center gap-2 py-2");
