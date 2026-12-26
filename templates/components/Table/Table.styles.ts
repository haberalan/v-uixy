import styles from "~/utils/styles";

export const tableRootStyles = styles("flex w-full flex-col text-foreground", {
  variant: {
    card: "gap-1 rounded-2 border border-border bg-background p-1",
    plain: "gap-2",
  },
});

export const toolbarStyles = styles("flex flex-wrap items-center gap-2", {
  variant: {
    card: "p-1",
    plain: "",
  },
});

export const toolbarContentStyles = styles(
  "flex min-w-0 flex-1 flex-wrap items-center gap-2",
);

export const columnToggleListStyles = styles("flex min-w-40 flex-col gap-2");

export const frameStyles = styles(
  "isolate w-full overflow-clip rounded-2 border border-border bg-surface",
);

export const scrollAreaStyles = styles(
  "scrollbar w-full focus-ring-inset rounded-2",
  {
    scrollX: {
      true: "overflow-x-auto",
      false: "overflow-x-clip",
    },
    scrollY: {
      true: "overflow-y-auto",
      false: "",
    },
  },
);

export const tableStyles = styles(
  "w-full caption-bottom border-separate border-spacing-0 text-xs",
);

export const captionStyles = styles(
  "px-4 py-3 text-left text-xs text-muted-foreground",
);

export const thStyles = styles(
  "whitespace-nowrap border-b border-border bg-surface align-middle text-xs font-500 text-muted-foreground",
  {
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
    },
    density: {
      compact: "h-9 px-3",
      comfortable: "h-10 px-4",
    },
    sticky: {
      true: "sticky top-[var(--matcha-table-sticky-top,0px)] z-10",
      false: "",
    },
  },
);

export const thContentStyles = styles("flex w-full items-center gap-2");

export const thLabelStyles = styles("flex min-w-0 flex-1 items-center gap-1", {
  align: {
    left: "justify-start",
    center: "justify-center",
    right: "justify-end",
  },
});

export const sortButtonStyles = styles(
  "-mx-1 inline-flex cursor-pointer select-none items-center gap-1 rounded-1 px-1 py-0.5 font-500 transition-colors focus-ring hover:text-foreground motion-reduce:transition-none",
);

export const sortIconStyles = styles("size-3.5 shrink-0", {
  active: {
    true: "text-foreground",
    false: "text-muted-foreground",
  },
});

export const filterTriggerStyles = styles(
  "relative flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-1 transition-colors focus-ring hover:bg-accent hover:text-accent-foreground motion-reduce:transition-none",
  {
    active: {
      true: "text-foreground",
      false: "text-muted-foreground",
    },
  },
);

export const filterIndicatorStyles = styles(
  "absolute top-0.5 right-0.5 size-1.5 rounded-full bg-foreground",
);

export const filterPanelStyles = styles("flex w-56 flex-col gap-2 p-2");

export const filterActionsStyles = styles("grid grid-cols-2 gap-2");

export const tbodyStyles = styles("", {
  refreshing: {
    true: "opacity-50 transition-opacity motion-reduce:transition-none",
    false: "",
  },
});

export const rowStyles = styles(
  "transition-colors motion-reduce:transition-none",
  {
    selected: {
      true: "bg-muted",
      false: "hover:bg-muted/60",
    },
  },
);

export const tdStyles = styles(
  "border-b border-border align-middle text-foreground",
  {
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
    },
    density: {
      compact: "px-3 py-2",
      comfortable: "px-4 py-3",
    },
    rowHeader: {
      true: "font-500",
      false: "font-400",
    },
    last: {
      true: "border-b-0",
      false: "",
    },
  },
);

export const selectionCellStyles = styles("w-11");

export const footerCellStyles = styles(
  "border-t border-border bg-muted align-middle font-500 text-foreground",
  {
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
    },
    density: {
      compact: "px-3 py-2",
      comfortable: "px-4 py-3",
    },
  },
);

export const emptyStyles = styles(
  "flex flex-col items-center justify-center gap-2 py-16 text-xs text-muted-foreground",
);

export const footerStyles = styles(
  "flex flex-wrap items-center justify-between gap-3 text-xs",
  {
    variant: {
      card: "px-2 pb-0.5",
      plain: "",
    },
  },
);

export const footerInfoStyles = styles(
  "flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground",
);

export const footerControlsStyles = styles(
  "flex flex-wrap items-center gap-x-4 gap-y-2",
);

export const pageSizeStyles = styles(
  "flex items-center gap-2 text-muted-foreground",
);
