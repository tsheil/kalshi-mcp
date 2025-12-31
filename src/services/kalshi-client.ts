/**
 * Kalshi API Client
 * Handles public API requests for market data
 */

import axios, { AxiosError, AxiosInstance } from "axios";
import {
  API_BASE_URL,
  REQUEST_TIMEOUT,
  DEFAULT_LIMIT,
  MAX_LIMIT,
} from "../constants.js";
import type {
  KalshiMarket,
  KalshiMarketsResponse,
  KalshiEvent,
  KalshiEventsResponse,
  KalshiSeries,
  KalshiOrderbook,
} from "../types.js";

export interface KalshiClientConfig {
  baseUrl?: string;
}

export class KalshiClient {
  private client: AxiosInstance;

  constructor(config: KalshiClientConfig = {}) {
    this.client = axios.create({
      baseURL: config.baseUrl || API_BASE_URL,
      timeout: REQUEST_TIMEOUT,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });
  }

  // =====================
  // Public Market Endpoints
  // =====================

  /**
   * List markets with optional filters
   */
  async listMarkets(options: {
    limit?: number;
    cursor?: string;
    status?: string;
    seriesTicker?: string;
    eventTicker?: string;
  } = {}): Promise<KalshiMarketsResponse> {
    const params: Record<string, unknown> = {
      limit: Math.min(options.limit || DEFAULT_LIMIT, MAX_LIMIT),
    };

    if (options.cursor) params.cursor = options.cursor;
    if (options.status) params.status = options.status;
    if (options.seriesTicker) params.series_ticker = options.seriesTicker;
    if (options.eventTicker) params.event_ticker = options.eventTicker;

    const response = await this.client.get<KalshiMarketsResponse>("/markets", {
      params,
    });
    return response.data;
  }

  /**
   * Get a specific market by ticker
   */
  async getMarket(ticker: string): Promise<KalshiMarket> {
    const response = await this.client.get<{ market: KalshiMarket }>(
      `/markets/${ticker}`
    );
    return response.data.market;
  }

  /**
   * Get orderbook for a market
   */
  async getOrderbook(ticker: string, depth?: number): Promise<KalshiOrderbook> {
    const params: Record<string, unknown> = {};
    if (depth) params.depth = depth;

    // The API returns arrays of [price, quantity] tuples, not objects
    interface RawOrderbook {
      yes: [number, number][];
      no: [number, number][];
    }

    const response = await this.client.get<{ orderbook: RawOrderbook }>(
      `/markets/${ticker}/orderbook`,
      { params }
    );

    // Transform array format to object format and add ticker
    const raw = response.data.orderbook;
    return {
      ticker,
      yes: raw.yes.map(([price, quantity]) => ({ price, quantity })),
      no: raw.no.map(([price, quantity]) => ({ price, quantity })),
    };
  }

  /**
   * List events with optional filters
   */
  async listEvents(options: {
    limit?: number;
    cursor?: string;
    status?: string;
    seriesTicker?: string;
    withNestedMarkets?: boolean;
  } = {}): Promise<KalshiEventsResponse> {
    const params: Record<string, unknown> = {
      limit: Math.min(options.limit || DEFAULT_LIMIT, MAX_LIMIT),
    };

    if (options.cursor) params.cursor = options.cursor;
    if (options.status) params.status = options.status;
    if (options.seriesTicker) params.series_ticker = options.seriesTicker;
    if (options.withNestedMarkets) params.with_nested_markets = true;

    const response = await this.client.get<KalshiEventsResponse>("/events", {
      params,
    });
    return response.data;
  }

  /**
   * Get a specific event by ticker
   */
  async getEvent(
    eventTicker: string,
    withNestedMarkets?: boolean
  ): Promise<KalshiEvent> {
    const params: Record<string, unknown> = {};
    if (withNestedMarkets) params.with_nested_markets = true;

    const response = await this.client.get<{ event: KalshiEvent }>(
      `/events/${eventTicker}`,
      { params }
    );
    return response.data.event;
  }

  /**
   * Get a specific series by ticker
   */
  async getSeries(seriesTicker: string): Promise<KalshiSeries> {
    const response = await this.client.get<{ series: KalshiSeries }>(
      `/series/${seriesTicker}`
    );
    return response.data.series;
  }
}

/**
 * Handle API errors and return user-friendly messages
 */
export function handleApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ error?: { message?: string } }>;

    if (axiosError.response) {
      const status = axiosError.response.status;
      const apiMessage = axiosError.response.data?.error?.message;

      switch (status) {
        case 400:
          return `Error: Invalid request. ${apiMessage || "Check your parameters."}`;
        case 401:
          return "Error: Authentication failed. Check your API credentials.";
        case 403:
          return "Error: Access denied. You may not have permission for this resource.";
        case 404:
          return "Error: Resource not found. Check the ticker or ID is correct.";
        case 429:
          return "Error: Rate limit exceeded. Please wait before making more requests.";
        case 500:
          return "Error: Kalshi API server error. Please try again later.";
        default:
          return `Error: API request failed with status ${status}. ${apiMessage || ""}`;
      }
    } else if (axiosError.code === "ECONNABORTED") {
      return "Error: Request timed out. Kalshi API may be slow or unreachable.";
    } else if (axiosError.code === "ENOTFOUND") {
      return "Error: Cannot reach Kalshi API. Check your network connection.";
    }
  }

  return `Error: Unexpected error occurred: ${error instanceof Error ? error.message : String(error)}`;
}
