import styles from "~/utils/styles";

export const selectRootStyles = styles("flex flex-col gap-1");

export const selectBoxStyles = styles("relative flex items-center", {
  size: {
    sm: "min-h-7 gap-1.5 py-0.5 pl-2 pr-1.5 text-xs",
    md: "min-h-8 gap-2 py-1 pl-3 pr-2 text-sm",
    lg: "min-h-10 gap-2 py-1.5 pl-3.5 pr-2.5 text-base",
  },
  disabled: {
    true: "cursor-not-allowed",
    false: "cursor-pointer",
  },
});

export const selectTriggerStyles = styles(
  "absolute inset-0 cursor-pointer rounded-1 outline-none disabled:cursor-not-allowed",
);

export const selectValueStyles = styles(
  "pointer-events-none relative min-w-0 flex-1 select-none truncate",
  {
    placeholder: {
      true: "text-muted-foreground",
      false: "",
    },
  },
);

export const selectChipListStyles = styles(
  "pointer-events-none relative flex min-w-0 flex-1 flex-wrap gap-1",
);

export const selectChipStyles = styles("min-w-0 max-w-full gap-px pr-1");

export const selectChipLabelStyles = styles("min-w-0 truncate");

export const selectChipRemoveStyles = styles(
  "focus-ring pointer-events-auto flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-1 text-muted-foreground transition-colors duration-150 ease-in-out hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none",
);

export const selectTrailingStyles = styles(
  "pointer-events-none relative ml-auto flex shrink-0 items-center gap-1.5",
);

export const selectCounterStyles = styles(
  "shrink-0 select-none tabular-nums transition-colors duration-150 ease-in-out",
  {
    full: {
      true: "text-foreground",
      false: "text-muted-foreground",
    },
    size: {
      sm: "text-[10px]",
      md: "text-xs",
      lg: "text-sm",
    },
  },
);

export const selectClearStyles = styles(
  "focus-ring pointer-events-auto flex shrink-0 cursor-pointer items-center justify-center rounded-1 text-muted-foreground transition-colors duration-150 ease-in-out hover:text-foreground",
  {
    size: {
      sm: "size-4",
      md: "size-5",
      lg: "size-5",
    },
  },
);

export const selectIconStyles = styles(
  "shrink-0 text-muted-foreground transition-transform duration-200 ease-in-out motion-reduce:transition-none",
  {
    open: {
      true: "rotate-180",
      false: "",
    },
    size: {
      sm: "size-3.5",
      md: "size-4",
      lg: "size-4",
    },
  },
);

export const selectContentStyles = styles(
  "flex max-h-[min(16rem,var(--matcha-available-height,16rem))] flex-col overflow-hidden rounded-1 border border-border bg-surface text-surface-foreground shadow-sm outline-none data-[side=bottom]:origin-top data-[side=top]:origin-bottom",
  {
    size: {
      sm: "text-xs",
      md: "text-sm",
      lg: "text-base",
    },
  },
);

export const selectContentTransition = {
  enterActiveClass: "transition duration-120 ease-out",
  enterFromClass: "scale-98 opacity-0",
  leaveActiveClass: "transition duration-100 ease-in",
  leaveToClass: "scale-98 opacity-0",
};

export const selectSearchStyles = styles("shrink-0 p-1 pb-0");

export const selectListStyles = styles(
  "scrollbar flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-1",
);

export const selectOptionStyles = styles(
  "relative flex cursor-pointer select-none items-center gap-1 rounded-1 transition-colors duration-100 ease-in-out data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:cursor-not-allowed data-[disabled]:text-muted-foreground",
  {
    size: {
      sm: "py-1.25 pl-2 pr-7",
      md: "py-1.5 pl-3 pr-9",
      lg: "py-1.75 pl-3.5 pr-10",
    },
    selected: {
      true: "font-500",
      false: "",
    },
    muted: {
      true: "text-muted-foreground",
      false: "",
    },
  },
);

export const selectOptionLabelStyles = styles("min-w-0 flex-1 truncate");

export const selectIndicatorStyles = styles(
  "absolute top-1/2 flex -translate-y-1/2 items-center justify-center",
  {
    size: {
      sm: "right-2 size-3.5",
      md: "right-2.5 size-4",
      lg: "right-3 size-5",
    },
  },
);

export const selectMixedIndicatorStyles = styles(
  "h-0.5 w-2.5 rounded-full bg-current",
);

export const selectTreeToggleStyles = styles(
  "flex size-5 shrink-0 items-center justify-center rounded-1 text-muted-foreground transition-colors duration-150 ease-in-out hover:bg-muted hover:text-foreground",
);

export const selectTreeChevronStyles = styles(
  "size-4 transition-transform duration-150 ease-in-out motion-reduce:transition-none",
  {
    expanded: {
      true: "rotate-90",
      false: "rtl:rotate-180",
    },
  },
);

export const selectMessageStyles = styles("text-center text-muted-foreground", {
  size: {
    sm: "px-2 py-1.25",
    md: "px-3 py-1.5",
    lg: "px-3.5 py-1.75",
  },
});
