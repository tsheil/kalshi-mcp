/**
 * TypeScript type definitions for Kalshi API responses
 */

// Market types
export interface KalshiMarket {
  ticker: string;
  event_ticker: string;
  series_ticker: string;
  title: string;
  subtitle?: string;
  yes_bid: number;
  yes_ask: number;
  no_bid: number;
  no_ask: number;
  last_price: number;
  previous_yes_bid?: number;
  previous_yes_ask?: number;
  previous_price?: number;
  volume: number;
  volume_24h?: number;
  open_interest?: number;
  status: string;
  result?: string;
  close_time?: string;
  expiration_time?: string;
  category?: string;
  yes_sub_title?: string;
  no_sub_title?: string;
  rules_primary?: string;
  rules_secondary?: string;
}

export interface KalshiMarketsResponse {
  markets: KalshiMarket[];
  cursor?: string;
}

// Event types
export interface KalshiEvent {
  event_ticker: string;
  series_ticker: string;
  title: string;
  subtitle?: string;
  category?: string;
  mutually_exclusive?: boolean;
  markets?: KalshiMarket[];
}

export interface KalshiEventsResponse {
  events: KalshiEvent[];
  cursor?: string;
}

// Series types
export interface KalshiSeries {
  ticker: string;
  title: string;
  frequency?: string;
  category?: string;
}

// Orderbook types
export interface OrderbookLevel {
  price: number;
  quantity: number;
}

export interface KalshiOrderbook {
  ticker: string;
  yes: OrderbookLevel[];
  no: OrderbookLevel[];
}

// Response format enum
export enum ResponseFormat {
  MARKDOWN = "markdown",
  JSON = "json",
}
