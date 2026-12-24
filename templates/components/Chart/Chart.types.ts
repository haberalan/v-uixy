export type MtChartSeries = {
  label: string;
  values: number[];
  color?: string;
  baseColor?: string;
};

export type MtChartData = {
  label: string;
  value: number;
};

export interface MtChartProps {
  series?: MtChartSeries[];
  data?: MtChartData[];
  labels?: string[];
  axisLabels?: string[];
  color?: string;
  baseColor?: string;
  rows?: number;
  animate?: boolean;
  axis?: boolean;
  interactive?: boolean;
  format?: (value: number) => string;
}
