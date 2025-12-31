#!/usr/bin/env node
/**
 * Kalshi MCP Server
 *
 * This MCP server provides tools to browse and analyze Kalshi prediction markets.
 * It enables AI models to explore markets, analyze opportunities, and help users
 * identify potentially profitable positions.
 *
 * Features:
 * - Browse markets, events, and series
 * - Analyze market spreads, volume, and liquidity
 * - View orderbook depth
 * - Access portfolio data (with authentication)
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { KalshiClient, handleApiError } from "./services/kalshi-client.js";
import { ResponseFormat } from "./types.js";
import {
  ListMarketsSchema,
  GetMarketSchema,
  GetOrderbookSchema,
  ListEventsSchema,
  GetEventSchema,
  GetSeriesSchema,
  SearchMarketsSchema,
  AnalyzeOpportunitySchema,
  type ListMarketsInput,
  type GetMarketInput,
  type GetOrderbookInput,
  type ListEventsInput,
  type GetEventInput,
  type GetSeriesInput,
  type SearchMarketsInput,
  type AnalyzeOpportunityInput,
} from "./schemas/index.js";
import {
  formatMarketsListMarkdown,
  formatMarketMarkdown,
  formatOrderbookMarkdown,
  formatEventsListMarkdown,
  formatEventMarkdown,
  formatSeriesMarkdown,
  formatAnalysisMarkdown,
  truncateIfNeeded,
} from "./utils/formatters.js";

// Initialize Kalshi client
const kalshiClient = new KalshiClient();

// Create MCP server
const server = new McpServer({
  name: "kalshi-mcp-server",
  version: "1.0.0",
});

// =====================
// Market Browsing Tools
// =====================

server.registerTool(
  "kalshi_list_markets",
  {
    title: "List Kalshi Markets",
    description: `List prediction markets from Kalshi with optional filters.

Returns a paginated list of markets including their current prices, volume, and status. Use filters to narrow down results by status, series, or event.

Args:
  - limit (number): Maximum results to return, 1-100 (default: 20)
  - cursor (string): Pagination cursor for next page
  - status (string): Filter by status: 'open', 'closed', 'settled', 'unopened'
  - series_ticker (string): Filter by series (e.g., 'KXHIGHNY', 'KXINXUS')
  - event_ticker (string): Filter by specific event
  - response_format ('markdown' | 'json'): Output format

Returns:
  List of markets with ticker, title, YES/NO prices, volume, and status.
  Includes pagination cursor if more results available.

Examples:
  - Browse open markets: { "status": "open" }
  - Markets in a series: { "series_ticker": "KXHIGHNY" }
  - Get more results: { "limit": 50 }`,
    inputSchema: ListMarketsSchema,
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
  },
  async (params: ListMarketsInput) => {
    try {
      const result = await kalshiClient.listMarkets({
        limit: params.limit,
        cursor: params.cursor,
        status: params.status,
        seriesTicker: params.series_ticker,
        eventTicker: params.event_ticker,
      });

      const output = {
        count: result.markets.length,
        markets: result.markets,
        cursor: result.cursor,
        has_more: !!result.cursor,
      };

      let textContent: string;
      if (params.response_format === ResponseFormat.MARKDOWN) {
        textContent = formatMarketsListMarkdown(result.markets);
        if (result.cursor) {
          textContent += `\n\n*More results available. Use cursor: \`${result.cursor}\`*`;
        }
      } else {
        textContent = JSON.stringify(output, null, 2);
      }

      const { content } = truncateIfNeeded(
        textContent,
        "Use pagination with smaller limit to see all markets."
      );

      return { content: [{ type: "text" as const, text: content }] };
    } catch (error) {
      return {
        content: [{ type: "text" as const, text: handleApiError(error) }],
        isError: true,
      };
    }
  }
);

server.registerTool(
  "kalshi_get_market",
  {
    title: "Get Market Details",
    description: `Get detailed information about a specific Kalshi market.

Returns comprehensive market data including current prices, spreads, volume, rules, and timing information.

Args:
  - ticker (string): Market ticker (e.g., 'INXD-25JAN03-B23939')
  - response_format ('markdown' | 'json'): Output format

Returns:
  Market details including:
  - Title and subtitle
  - Current YES/NO bid/ask prices
  - Last trade price
  - Volume and open interest
  - Status and close time
  - Rules and resolution criteria

Example:
  - Get market: { "ticker": "INXD-25JAN03-B23939" }`,
    inputSchema: GetMarketSchema,
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
  },
  async (params: GetMarketInput) => {
    try {
      const market = await kalshiClient.getMarket(params.ticker);

      let textContent: string;
      if (params.response_format === ResponseFormat.MARKDOWN) {
        textContent = formatMarketMarkdown(market);
      } else {
        textContent = JSON.stringify(market, null, 2);
      }

      return { content: [{ type: "text" as const, text: textContent }] };
    } catch (error) {
      return {
        content: [{ type: "text" as const, text: handleApiError(error) }],
        isError: true,
      };
    }
  }
);

server.registerTool(
  "kalshi_get_orderbook",
  {
    title: "Get Market Orderbook",
    description: `Get the orderbook (bid levels) for a Kalshi market.

Returns the current bids on both YES and NO sides of the market. Useful for understanding liquidity and price depth.

Args:
  - ticker (string): Market ticker
  - depth (number): Number of price levels to return, 1-50 (default: 10)
  - response_format ('markdown' | 'json'): Output format

Returns:
  Orderbook with YES and NO bid levels, each containing:
  - price: Bid price in cents (0-100)
  - quantity: Number of contracts at that price

Example:
  - Get orderbook: { "ticker": "INXD-25JAN03-B23939", "depth": 20 }`,
    inputSchema: GetOrderbookSchema,
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
  },
  async (params: GetOrderbookInput) => {
    try {
      const orderbook = await kalshiClient.getOrderbook(params.ticker, params.depth);

      let textContent: string;
      if (params.response_format === ResponseFormat.MARKDOWN) {
        textContent = formatOrderbookMarkdown(orderbook);
      } else {
        textContent = JSON.stringify(orderbook, null, 2);
      }

      return { content: [{ type: "text" as const, text: textContent }] };
    } catch (error) {
      return {
        content: [{ type: "text" as const, text: handleApiError(error) }],
        isError: true,
      };
    }
  }
);

server.registerTool(
  "kalshi_list_events",
  {
    title: "List Kalshi Events",
    description: `List events from Kalshi. Events are collections of related markets.

For example, "Will the S&P 500 close above X on date Y" might be one event containing multiple markets for different thresholds.

Args:
  - limit (number): Maximum results to return, 1-100 (default: 20)
  - cursor (string): Pagination cursor
  - status (string): Filter by status
  - series_ticker (string): Filter by series
  - with_nested_markets (boolean): Include related markets (default: false)
  - response_format ('markdown' | 'json'): Output format

Returns:
  List of events with ticker, title, category, and optionally nested markets.

Example:
  - List events with markets: { "with_nested_markets": true, "limit": 10 }`,
    inputSchema: ListEventsSchema,
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
  },
  async (params: ListEventsInput) => {
    try {
      const result = await kalshiClient.listEvents({
        limit: params.limit,
        cursor: params.cursor,
        status: params.status,
        seriesTicker: params.series_ticker,
        withNestedMarkets: params.with_nested_markets,
      });

      const output = {
        count: result.events.length,
        events: result.events,
        cursor: result.cursor,
        has_more: !!result.cursor,
      };

      let textContent: string;
      if (params.response_format === ResponseFormat.MARKDOWN) {
        textContent = formatEventsListMarkdown(result.events);
        if (result.cursor) {
          textContent += `\n\n*More results available. Use cursor: \`${result.cursor}\`*`;
        }
      } else {
        textContent = JSON.stringify(output, null, 2);
      }

      return { content: [{ type: "text" as const, text: textContent }] };
    } catch (error) {
      return {
        content: [{ type: "text" as const, text: handleApiError(error) }],
        isError: true,
      };
    }
  }
);

server.registerTool(
  "kalshi_get_event",
  {
    title: "Get Event Details",
    description: `Get detailed information about a specific Kalshi event and its related markets.

Args:
  - event_ticker (string): Event ticker (e.g., 'KXHIGHNY-25JAN03')
  - with_nested_markets (boolean): Include related markets (default: true)
  - response_format ('markdown' | 'json'): Output format

Returns:
  Event details with title, category, and list of related markets.

Example:
  - Get event: { "event_ticker": "KXHIGHNY-25JAN03" }`,
    inputSchema: GetEventSchema,
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
  },
  async (params: GetEventInput) => {
    try {
      const event = await kalshiClient.getEvent(
        params.event_ticker,
        params.with_nested_markets
      );

      let textContent: string;
      if (params.response_format === ResponseFormat.MARKDOWN) {
        textContent = formatEventMarkdown(event);
      } else {
        textContent = JSON.stringify(event, null, 2);
      }

      return { content: [{ type: "text" as const, text: textContent }] };
    } catch (error) {
      return {
        content: [{ type: "text" as const, text: handleApiError(error) }],
        isError: true,
      };
    }
  }
);

server.registerTool(
  "kalshi_get_series",
  {
    title: "Get Series Details",
    description: `Get detailed information about a specific Kalshi series.

Args:
  - series_ticker (string): Series ticker (e.g., 'KXHIGHNY', 'KXINXUS')
  - response_format ('markdown' | 'json'): Output format

Returns:
  Series details with title, category, and frequency.

Example:
  - Get series: { "series_ticker": "KXINXUS" }`,
    inputSchema: GetSeriesSchema,
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
  },
  async (params: GetSeriesInput) => {
    try {
      const series = await kalshiClient.getSeries(params.series_ticker);

      let textContent: string;
      if (params.response_format === ResponseFormat.MARKDOWN) {
        textContent = formatSeriesMarkdown(series);
      } else {
        textContent = JSON.stringify(series, null, 2);
      }

      return { content: [{ type: "text" as const, text: textContent }] };
    } catch (error) {
      return {
        content: [{ type: "text" as const, text: handleApiError(error) }],
        isError: true,
      };
    }
  }
);

// =====================
// Market Analysis Tools
// =====================

server.registerTool(
  "kalshi_search_markets",
  {
    title: "Search Kalshi Markets",
    description: `Search for Kalshi markets by keyword.

Searches market titles and descriptions for matching terms. Useful for finding markets on specific topics.

Args:
  - query (string): Search query (e.g., 'Bitcoin', 'Trump', 'inflation', 'weather')
  - status (string): Filter by status (optional)
  - limit (number): Maximum results, 1-100 (default: 20)
  - cursor (string): Pagination cursor
  - response_format ('markdown' | 'json'): Output format

Returns:
  Markets matching the search query with prices and volume.

Examples:
  - Search crypto markets: { "query": "Bitcoin" }
  - Search open weather markets: { "query": "temperature", "status": "open" }`,
    inputSchema: SearchMarketsSchema,
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
  },
  async (params: SearchMarketsInput) => {
    try {
      // Kalshi doesn't have a dedicated search endpoint, so we fetch markets and filter
      // In practice, we'd iterate through pages, but for now we get a batch
      const result = await kalshiClient.listMarkets({
        limit: 100,
        status: params.status,
      });

      // Filter by search query (case-insensitive)
      const query = params.query.toLowerCase();
      const matchingMarkets = result.markets.filter(
        (m) =>
          m.title.toLowerCase().includes(query) ||
          m.subtitle?.toLowerCase().includes(query) ||
          m.ticker.toLowerCase().includes(query)
      );

      // Apply pagination
      const start = 0;
      const end = Math.min(params.limit || 20, matchingMarkets.length);
      const paginatedMarkets = matchingMarkets.slice(start, end);

      const output = {
        query: params.query,
        count: paginatedMarkets.length,
        total_matches: matchingMarkets.length,
        markets: paginatedMarkets,
      };

      let textContent: string;
      if (params.response_format === ResponseFormat.MARKDOWN) {
        if (paginatedMarkets.length === 0) {
          textContent = `# Search Results: "${params.query}"\n\nNo markets found matching your query.`;
        } else {
          textContent = `# Search Results: "${params.query}"\n\n`;
          textContent += `Found ${matchingMarkets.length} matching markets (showing ${paginatedMarkets.length})\n\n`;
          textContent += formatMarketsListMarkdown(paginatedMarkets);
        }
      } else {
        textContent = JSON.stringify(output, null, 2);
      }

      return { content: [{ type: "text" as const, text: textContent }] };
    } catch (error) {
      return {
        content: [{ type: "text" as const, text: handleApiError(error) }],
        isError: true,
      };
    }
  }
);

server.registerTool(
  "kalshi_analyze_opportunity",
  {
    title: "Analyze Market Opportunity",
    description: `Analyze a Kalshi market for potential trading opportunities.

Provides comprehensive analysis including:
- Implied probability from current prices
- Bid/ask spread analysis (transaction costs)
- Volume and liquidity assessment
- Orderbook depth
- Opportunity assessment

This tool helps identify markets that may offer value based on liquidity, spread, and market conditions.

Args:
  - ticker (string): Market ticker to analyze
  - response_format ('markdown' | 'json'): Output format

Returns:
  Detailed analysis with:
  - Implied probabilities
  - Spread analysis
  - Volume metrics
  - Orderbook depth
  - Opportunity assessment factors

Example:
  - Analyze market: { "ticker": "INXD-25JAN03-B23939" }`,
    inputSchema: AnalyzeOpportunitySchema,
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
  },
  async (params: AnalyzeOpportunityInput) => {
    try {
      // Fetch both market data and orderbook for comprehensive analysis
      const [market, orderbook] = await Promise.all([
        kalshiClient.getMarket(params.ticker),
        kalshiClient.getOrderbook(params.ticker, 20),
      ]);

      const analysis = {
        market,
        orderbook,
        analysis: {
          implied_yes_probability: (market.yes_bid + market.yes_ask) / 2,
          implied_no_probability: 100 - (market.yes_bid + market.yes_ask) / 2,
          yes_spread: market.yes_ask - market.yes_bid,
          yes_liquidity: orderbook.yes.reduce((sum, l) => sum + l.quantity, 0),
          no_liquidity: orderbook.no.reduce((sum, l) => sum + l.quantity, 0),
          volume: market.volume,
        },
      };

      let textContent: string;
      if (params.response_format === ResponseFormat.MARKDOWN) {
        textContent = formatAnalysisMarkdown(market, orderbook);
      } else {
        textContent = JSON.stringify(analysis, null, 2);
      }

      return { content: [{ type: "text" as const, text: textContent }] };
    } catch (error) {
      return {
        content: [{ type: "text" as const, text: handleApiError(error) }],
        isError: true,
      };
    }
  }
);

// =====================
// Server Entry Point
// =====================

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Kalshi MCP Server running via stdio");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
