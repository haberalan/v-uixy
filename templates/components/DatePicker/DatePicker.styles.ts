import styles from "~/utils/styles";

export const datePickerRootStyles = styles("flex flex-col gap-1", {
  customTrigger: {
    true: "w-fit",
    false: "w-full",
  },
});

export const datePickerBoxStyles = styles("flex items-center", {
  open: {
    true: "border-ring",
    false: "",
  },
  disabled: {
    true: "",
    false: "hover:border-muted-foreground",
  },
});

export const datePickerTriggerStyles = styles(
  "flex cursor-pointer items-center gap-2 text-start select-none disabled:cursor-not-allowed",
);

export const datePickerValueStyles = styles("flex-1 truncate", {
  placeholder: {
    true: "text-muted-foreground",
    false: "",
  },
});

export const datePickerIconStyles = styles("shrink-0 text-muted-foreground");

export const datePickerClearStyles = styles(
  "focus-ring me-2 flex shrink-0 cursor-pointer items-center justify-center rounded-1 p-1 text-muted-foreground transition-colors duration-150 ease-in-out hover:text-foreground",
);

export const datePickerPanelStyles = styles(
  "flex max-h-(--matcha-available-height) max-w-(--matcha-available-width) flex-col overflow-hidden rounded-2 border border-border bg-background text-foreground shadow-lg",
);

export const datePickerPanelBodyStyles = styles(
  "scrollbar flex min-h-0 flex-col overflow-auto sm:flex-row",
);

export const datePickerCalendarStyles = styles(
  "mx-auto shrink-0 rounded-none border-0 bg-transparent shadow-none",
);

export const datePickerTimeStyles = styles(
  "flex shrink-0 flex-col items-center justify-center gap-2 border-t border-border p-3 sm:border-t-0 sm:border-s",
);

export const datePickerSectionLabelStyles = styles(
  "text-xs font-500 text-muted-foreground",
);

export const datePickerFooterStyles = styles(
  "flex shrink-0 items-center justify-between gap-2 border-t border-border p-3",
);

export const datePickerTransition = {
  duration: 0.15,
  ease: "easeInOut",
} as const;

export const datePickerFadeMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

export const datePickerScaleMotion = {
  initial: { y: 4, scale: 0.96, opacity: 0 },
  animate: { y: 0, scale: 1, opacity: 1 },
  exit: { opacity: 0, scale: 0.96 },
};

export const timeWheelStyles = styles(
  "relative mx-auto flex w-fit gap-1 text-sm",
);

export const timeWheelColumnStyles = styles(
  "peer relative overflow-y-scroll outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  {
    disabled: {
      true: "pointer-events-none opacity-40",
      false: "cursor-pointer",
    },
  },
);

export const timeWheelFocusStyles = styles(
  "pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-1 ring-2 ring-ring opacity-0 ring-inset peer-focus-visible:opacity-100",
);

export const timeWheelItemStyles = styles(
  "flex w-full items-center justify-center font-500 tabular-nums transition-colors select-none",
);
