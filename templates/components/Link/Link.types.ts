import type { NuxtLinkProps } from "nuxt/app";

export type MtLinkProps = Omit<NuxtLinkProps<boolean>, "custom"> & {
  custom?: boolean;
  disabled?: boolean;
  raw?: boolean;
};

export interface MtLinkSlotProps {
  href: string | null;
  navigate: (event?: MouseEvent) => Promise<unknown>;
  isActive: boolean;
  isExactActive: boolean;
}

export interface MtLinkSlots {
  default?: (props: MtLinkSlotProps) => unknown;
}
