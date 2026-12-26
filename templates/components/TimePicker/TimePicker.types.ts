import type { Time } from "@internationalized/date";
import type { MtHourCycle } from "~/composables";
import type { IconName } from "~/types/icons";
import type { MtFieldStatus, MtSize } from "~/types/field";

export interface MtTimePickerProps {
  defaultValue?: Time | null;
  hourCycle?: MtHourCycle;
  withSeconds?: boolean;
  minuteStep?: number;
  secondStep?: number;
  minValue?: Time;
  maxValue?: Time;
  locale?: string;
  label?: string;
  helperText?: string;
  errorText?: string;
  status?: MtFieldStatus;
  size?: MtSize;
  icon?: IconName;
  name?: string;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
}

export interface MtTimePickerExposed {
  focus: () => void;
  el: HTMLElement | null;
}
