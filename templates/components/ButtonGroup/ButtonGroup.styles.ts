import styles from "~/utils/styles";

export const buttonGroupStyles = styles(
  "inline-flex w-fit items-stretch [&>*]:focus-visible:relative [&>*]:focus-visible:z-10",
  {
    orientation: {
      horizontal:
        "[&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:border-l-0 [&>*:not(:last-child)]:rounded-r-none",
      vertical:
        "flex-col [&>*:not(:first-child)]:rounded-t-none [&>*:not(:first-child)]:border-t-0 [&>*:not(:last-child)]:rounded-b-none",
    },
  },
);

export const buttonGroupSeparatorStyles = styles(
  "shrink-0 self-stretch bg-background",
  {
    orientation: {
      horizontal: "h-px w-full",
      vertical: "w-px",
    },
  },
);
