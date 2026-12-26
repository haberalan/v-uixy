import styles from "~/utils/styles";

export const popoverStyles = styles(
  "w-max max-w-(--matcha-available-width) rounded-2 border border-border bg-surface p-4 text-sm text-foreground shadow-md outline-none data-[side=bottom]:origin-top data-[side=left]:origin-right data-[side=right]:origin-left data-[side=top]:origin-bottom",
);

export const popoverTransition = {
  enterActiveClass: "transition duration-150 ease-out",
  enterFromClass: "scale-95 opacity-0",
  leaveActiveClass: "transition duration-100 ease-in",
  leaveToClass: "scale-95 opacity-0",
};
