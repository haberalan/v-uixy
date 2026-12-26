import styles from "~/utils/styles";

export const SLIDER_THUMB_SIZE = 20;

export const sliderStyles = styles(
  [
    "slider isolate my-1.5 block h-2 w-full cursor-pointer appearance-none rounded-full bg-input [--matcha-slider-range:var(--foreground)] disabled:cursor-default disabled:[--matcha-slider-range:var(--muted-foreground)]",
    "focus-visible:outline-none [&:focus-visible::-webkit-slider-thumb]:outline-2 [&:focus-visible::-webkit-slider-thumb]:outline-offset-2 [&:focus-visible::-webkit-slider-thumb]:outline-ring [&:focus-visible::-moz-range-thumb]:outline-2 [&:focus-visible::-moz-range-thumb]:outline-offset-2 [&:focus-visible::-moz-range-thumb]:outline-ring",
  ],
  {
    invalid: {
      true: "[--matcha-slider-range:var(--destructive)]",
      false: "",
    },
  },
);
