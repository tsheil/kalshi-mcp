/**
 * Constants for the Kalshi MCP Server
 */

// API base URL - elections subdomain provides access to ALL markets
export const API_BASE_URL = "https://api.elections.kalshi.com/trade-api/v2";

// Demo API for testing (if needed)
export const DEMO_API_BASE_URL = "https://demo-api.kalshi.co/trade-api/v2";

// Maximum response size in characters
export const CHARACTER_LIMIT = 25000;

// Default pagination limit
export const DEFAULT_LIMIT = 20;

// Maximum pagination limit
export const MAX_LIMIT = 100;

// Request timeout in milliseconds
export const REQUEST_TIMEOUT = 30000;

// Market status options
export const MARKET_STATUS = {
  OPEN: "open",
  CLOSED: "closed",
  SETTLED: "settled",
  UNOPENED: "unopened",
} as const;
