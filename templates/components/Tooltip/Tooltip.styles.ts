import styles from "~/utils/styles";

export const tooltipStyles = styles(
  "relative w-max max-w-(--matcha-available-width) rounded-1 bg-primary px-2 py-1 text-xs text-primary-foreground shadow-sm",
);

export const tooltipArrowStyles = styles("size-2 rotate-45 bg-primary");

export const tooltipTransition = {
  duration: 0.15,
  ease: "easeInOut",
} as const;

export const tooltipFadeMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0, transition: { delay: 0 } },
};

export const tooltipScaleMotion = {
  initial: { y: 4, scale: 0.8 },
  animate: { y: 0, scale: 1 },
  exit: { opacity: 0, scale: 0.8, transition: { delay: 0 } },
};
