import styles from "~/utils/styles";

export const colorPickerStyles = styles(
  "flex w-fit flex-col gap-4 rounded-2 border border-border bg-surface p-2 text-surface-foreground shadow-xs",
);

export const colorPickerAreaStyles = styles(
  "focus-ring relative h-48 min-w-64 touch-none overflow-hidden rounded-1 select-none",
  {
    disabled: {
      true: "cursor-not-allowed opacity-50",
      false: "cursor-crosshair",
    },
  },
);

export const colorPickerThumbStyles = styles(
  "pointer-events-none absolute -mt-2 -ml-2 size-4 rounded-full border-2 border-white shadow-sm ring-1 ring-black/20",
);

export const colorPickerSlidersStyles = styles("flex flex-col gap-4");

export const colorPickerSliderStyles = styles(
  "slider-color-picker focus-ring isolate h-2.5 w-full cursor-pointer appearance-none rounded-full border border-border disabled:cursor-not-allowed disabled:opacity-50",
);

export const colorPickerFooterStyles = styles("flex items-center gap-2");

export const colorPickerSwatchPreviewStyles = styles(
  "size-8 shrink-0 rounded-1 border border-border",
  {
    disabled: {
      true: "opacity-50",
      false: "",
    },
  },
);

export const colorPickerInputStyles = styles(
  "focus-ring h-8 flex-1 rounded-1 border border-input bg-surface px-2 font-mono text-xs disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground",
  {
    format: {
      hex: "min-w-0",
      rgb: "min-w-50",
      hsl: "min-w-50",
    },
  },
);

export const colorPickerSwatchesStyles = styles("flex flex-wrap gap-1.5");

export const colorPickerSwatchStyles = styles(
  "focus-ring size-6 cursor-pointer rounded-1 border border-border disabled:cursor-not-allowed disabled:opacity-50",
  {
    selected: {
      true: "ring-2 ring-foreground ring-offset-1 ring-offset-surface",
      false: "",
    },
  },
);

export const CHECKERBOARD_BACKGROUND =
  "repeating-conic-gradient(#d4d4d4 0% 25%, #ffffff 0% 50%) 50% / 8px 8px";
