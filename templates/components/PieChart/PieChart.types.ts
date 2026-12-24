export type MtPieChartData = {
  label: string;
  value: number;
  color?: string;
};

export interface MtPieChartProps {
  data: MtPieChartData[];
  resolution?: number;
  thickness?: number;
  total?: string;
  legend?: boolean;
  animate?: boolean;
  interactive?: boolean;
  format?: (value: number) => string;
}
