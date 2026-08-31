import * as React from 'react';
export interface PanicoButtonProps {
  className?: string;
  style?: React.CSSProperties;
  property1?: "panico_on" | "panico_off";
  /** Swappable nested instance; defaults to the design's. */
  icon1?: React.ReactNode;
}
export declare const PanicoButton: React.FC<PanicoButtonProps>;
export default PanicoButton;
