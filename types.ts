
export enum OrderSide {
  LONG = 'LONG',
  SHORT = 'SHORT'
}

export type Language = 'en' | 'zh';
export type CalcMode = 'TPSL' | 'EXTENSION';

export interface CalculationResult {
  id: string;
  mode: CalcMode;
  timestamp: number;
  // TP/SL specific
  entryPrice?: number;
  percentage?: number;
  side?: OrderSide;
  takeProfit?: number;
  stopLoss?: number;
  // Extension specific
  maPrice?: number;
  lowestPrice?: number;
  targets?: number[];
}

export interface AiInsight {
  analysis: string;
  recommendation: string;
}
