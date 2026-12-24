import { type IconName } from "~/types/icons";
import type { MtButtonProps } from "../Button";

export interface MtAlertProps {}

export interface MtAlertItemProps {
  id: string;
  label: string;
  content?: string;
  icon?: IconName;
  action?: MtButtonProps;
  timer?: boolean;
  showClose?: boolean;
}

export interface MtAlertItemEmits {
  (event: "close-alert"): void;
  (event: "pause-timer"): void;
  (event: "resume-timer"): void;
}
