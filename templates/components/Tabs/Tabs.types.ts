export interface MtTabsProps {
  tabs: {
    label: string;
    value: string | number;
  }[];
  variant: "primary" | "secondary";
  keepAlive?: boolean;
}
