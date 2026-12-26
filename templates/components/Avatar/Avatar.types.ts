import type { MtSize } from "~/types/field";

export type MtAvatarStatus = "loading" | "loaded" | "error";

export interface MtAvatarProps {
  src?: string;
  alt: string;
  size?: MtSize;
  shape?: "circle" | "square";
  loading?: HTMLImageElement["loading"];
}

export interface MtAvatarFallbackSlotProps {
  initials: string;
  status: MtAvatarStatus;
}

export interface MtAvatarSlots {
  fallback?: (props: MtAvatarFallbackSlotProps) => unknown;
}
