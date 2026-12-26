export type MtColorFormat = "hex" | "rgb" | "hsl";

export interface MtColorPickerProps {
  defaultValue?: string;
  format?: MtColorFormat;
  withAlpha?: boolean;
  withEyeDropper?: boolean;
  swatches?: string[];
  label?: string;
  name?: string;
  disabled?: boolean;
}

export interface MtColorPickerExposed {
  focus: () => void;
  el: HTMLElement | null;
}
