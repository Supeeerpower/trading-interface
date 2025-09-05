export interface MarketData {
  coin: string;
  px: string;
  sz: string;
  time: number;
}

export interface MarketMeta {
  universe: Array<{
    name: string;
    onlyIsolated: boolean;
    szDecimals: number;
    maxLeverage: number;
    onlyMargin: boolean;
    wei: string;
  }>;
}

export interface CandleData {
  coin: string;
  interval: string;
  bars?: Array<{
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    vol: number;
  }>;
  data?: Array<{
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    vol: number;
  }>;
  // Allow for flexible response structure
  [key: string]: any;
}

export interface Position {
  id: string;
  coin: string;
  side: "long" | "short";
  size: number;
  entryPrice: number;
  currentPrice: number;
  timestamp: number;
  pnl: number;
  pnlPercentage: number;
}

export interface Transaction {
  id: string;
  type: "buy" | "sell";
  coin: string;
  size: number;
  price: number;
  timestamp: number;
  positionId?: string;
}

export interface TradingFormData {
  coin: string;
  side: "long" | "short";
  size: number;
  price: number;
}
