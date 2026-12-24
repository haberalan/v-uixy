export interface MtInputOTPProps {
  disabled?: boolean;
  autoFocus?: boolean;
  filled?: (code: string) => Promise<boolean>;
}
