/**
 * Zod schemas for Kalshi MCP Server tool inputs
 */

import { z } from "zod";
import { ResponseFormat } from "../types.js";
import { MARKET_STATUS, DEFAULT_LIMIT, MAX_LIMIT } from "../constants.js";

// Common pagination schema
const PaginationSchema = {
  limit: z
    .number()
    .int()
    .min(1)
    .max(MAX_LIMIT)
    .default(DEFAULT_LIMIT)
    .describe("Maximum number of results to return (1-100)"),
  cursor: z
    .string()
    .optional()
    .describe("Pagination cursor for fetching next page of results"),
};

// Common response format schema
const ResponseFormatSchema = z
  .nativeEnum(ResponseFormat)
  .default(ResponseFormat.MARKDOWN)
  .describe("Output format: 'markdown' for human-readable or 'json' for machine-readable");

// Market status enum
const MarketStatusSchema = z
  .enum(["open", "closed", "settled", "unopened"])
  .optional()
  .describe("Filter by market status: open, closed, settled, or unopened");

// =====================
// Market Browsing Schemas
// =====================

export const ListMarketsSchema = z
  .object({
    ...PaginationSchema,
    status: MarketStatusSchema,
    series_ticker: z
      .string()
      .optional()
      .describe("Filter by series ticker (e.g., KXHIGHNY, KXINXUS)"),
    event_ticker: z
      .string()
      .optional()
      .describe("Filter by event ticker"),
    response_format: ResponseFormatSchema,
  })
  .strict();

export type ListMarketsInput = z.infer<typeof ListMarketsSchema>;

export const GetMarketSchema = z
  .object({
    ticker: z
      .string()
      .min(1)
      .describe("Market ticker (e.g., INXD-25JAN03-B23939)"),
    response_format: ResponseFormatSchema,
  })
  .strict();

export type GetMarketInput = z.infer<typeof GetMarketSchema>;

export const GetOrderbookSchema = z
  .object({
    ticker: z
      .string()
      .min(1)
      .describe("Market ticker to get orderbook for"),
    depth: z
      .number()
      .int()
      .min(1)
      .max(50)
      .default(10)
      .describe("Number of price levels to return (1-50)"),
    response_format: ResponseFormatSchema,
  })
  .strict();

export type GetOrderbookInput = z.infer<typeof GetOrderbookSchema>;

export const ListEventsSchema = z
  .object({
    ...PaginationSchema,
    status: MarketStatusSchema,
    series_ticker: z
      .string()
      .optional()
      .describe("Filter by series ticker"),
    with_nested_markets: z
      .boolean()
      .default(false)
      .describe("Include nested markets in response"),
    response_format: ResponseFormatSchema,
  })
  .strict();

export type ListEventsInput = z.infer<typeof ListEventsSchema>;

export const GetEventSchema = z
  .object({
    event_ticker: z
      .string()
      .min(1)
      .describe("Event ticker (e.g., KXHIGHNY-25JAN03)"),
    with_nested_markets: z
      .boolean()
      .default(true)
      .describe("Include related markets in response"),
    response_format: ResponseFormatSchema,
  })
  .strict();

export type GetEventInput = z.infer<typeof GetEventSchema>;

export const GetSeriesSchema = z
  .object({
    series_ticker: z
      .string()
      .min(1)
      .describe("Series ticker (e.g., KXHIGHNY, KXINXUS)"),
    response_format: ResponseFormatSchema,
  })
  .strict();

export type GetSeriesInput = z.infer<typeof GetSeriesSchema>;

// =====================
// Market Analysis Schemas
// =====================

export const SearchMarketsSchema = z
  .object({
    query: z
      .string()
      .min(2)
      .max(200)
      .describe("Search query to find markets (e.g., 'Bitcoin', 'Trump', 'inflation')"),
    status: MarketStatusSchema,
    ...PaginationSchema,
    response_format: ResponseFormatSchema,
  })
  .strict();

export type SearchMarketsInput = z.infer<typeof SearchMarketsSchema>;

export const AnalyzeOpportunitySchema = z
  .object({
    ticker: z
      .string()
      .min(1)
      .describe("Market ticker to analyze"),
    response_format: ResponseFormatSchema,
  })
  .strict();

export type AnalyzeOpportunityInput = z.infer<typeof AnalyzeOpportunitySchema>;
