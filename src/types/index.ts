export interface Coin {
  id: string;
  name: string;
  symbol: string;
  current_price: number;
  price_change_percentage_24h: number;
  market_cap: number;
  total_volume: number;
  image: string;
}

export interface ChartPoint {
  time: string;
  price: number;
}

export interface HoldingEntry {
  coinId: string;
  coinName: string;
  symbol: string;
  amount: number;
  buyPrice: number;
}

export interface TradeForm {
  amount: string;
  type: "buy" | "sell";
}
