/**
 * Formatting utilities for Kalshi MCP Server responses
 */

import type {
  KalshiMarket,
  KalshiEvent,
  KalshiSeries,
  KalshiOrderbook,
} from "../types.js";
import { CHARACTER_LIMIT } from "../constants.js";

/**
 * Format price as percentage (Kalshi prices are 0-100 representing probability)
 */
export function formatProbability(price: number): string {
  return `${price}%`;
}

/**
 * Format a market for markdown display
 */
export function formatMarketMarkdown(market: KalshiMarket): string {
  const lines: string[] = [];
  lines.push(`## ${market.title}`);
  lines.push(`**Ticker:** \`${market.ticker}\``);
  lines.push(`**Status:** ${market.status}`);
  lines.push("");

  // Pricing
  lines.push("### Current Prices");
  lines.push(`- **YES:** Bid ${formatProbability(market.yes_bid)} / Ask ${formatProbability(market.yes_ask)}`);
  lines.push(`- **NO:** Bid ${formatProbability(market.no_bid)} / Ask ${formatProbability(market.no_ask)}`);
  lines.push(`- **Last Trade:** ${formatProbability(market.last_price)}`);
  lines.push("");

  // Volume and metrics
  lines.push("### Metrics");
  lines.push(`- **Volume:** ${market.volume.toLocaleString()} contracts`);
  if (market.volume_24h !== undefined) {
    lines.push(`- **24h Volume:** ${market.volume_24h.toLocaleString()} contracts`);
  }
  if (market.open_interest !== undefined) {
    lines.push(`- **Open Interest:** ${market.open_interest.toLocaleString()}`);
  }

  // Spread analysis
  const yesBidAskSpread = market.yes_ask - market.yes_bid;
  lines.push(`- **YES Spread:** ${yesBidAskSpread} cents`);

  // Event/Series info
  if (market.event_ticker || market.series_ticker) {
    lines.push("");
    lines.push("### Related");
    if (market.event_ticker) lines.push(`- **Event:** ${market.event_ticker}`);
    if (market.series_ticker) lines.push(`- **Series:** ${market.series_ticker}`);
  }

  // Resolution
  if (market.close_time) {
    lines.push("");
    lines.push(`**Closes:** ${new Date(market.close_time).toLocaleString()}`);
  }
  if (market.result) {
    lines.push(`**Result:** ${market.result}`);
  }

  return lines.join("\n");
}

/**
 * Format market list for markdown
 */
export function formatMarketsListMarkdown(
  markets: KalshiMarket[],
  total?: number
): string {
  const lines: string[] = [];
  lines.push(`# Markets (${markets.length}${total ? ` of ${total}` : ""})`);
  lines.push("");

  for (const market of markets) {
    const spread = market.yes_ask - market.yes_bid;
    lines.push(`## ${market.title}`);
    lines.push(`- **Ticker:** \`${market.ticker}\``);
    lines.push(`- **YES:** ${formatProbability(market.yes_bid)} / ${formatProbability(market.yes_ask)} (spread: ${spread})`);
    lines.push(`- **Last:** ${formatProbability(market.last_price)} | Volume: ${market.volume.toLocaleString()}`);
    lines.push(`- **Status:** ${market.status}`);
    lines.push("");
  }

  return lines.join("\n");
}

/**
 * Format event for markdown
 */
export function formatEventMarkdown(event: KalshiEvent): string {
  const lines: string[] = [];
  lines.push(`# ${event.title}`);
  lines.push(`**Event Ticker:** \`${event.event_ticker}\``);
  if (event.series_ticker) {
    lines.push(`**Series:** ${event.series_ticker}`);
  }
  if (event.category) {
    lines.push(`**Category:** ${event.category}`);
  }
  if (event.subtitle) {
    lines.push(`**Subtitle:** ${event.subtitle}`);
  }

  if (event.markets && event.markets.length > 0) {
    lines.push("");
    lines.push(`## Markets (${event.markets.length})`);
    lines.push("");

    for (const market of event.markets) {
      const spread = market.yes_ask - market.yes_bid;
      lines.push(`### ${market.title}`);
      lines.push(`- **Ticker:** \`${market.ticker}\``);
      lines.push(`- **YES:** ${formatProbability(market.yes_bid)} / ${formatProbability(market.yes_ask)} (spread: ${spread})`);
      lines.push(`- **Volume:** ${market.volume.toLocaleString()}`);
      lines.push(`- **Status:** ${market.status}`);
      lines.push("");
    }
  }

  return lines.join("\n");
}

/**
 * Format events list for markdown
 */
export function formatEventsListMarkdown(events: KalshiEvent[]): string {
  const lines: string[] = [];
  lines.push(`# Events (${events.length})`);
  lines.push("");

  for (const event of events) {
    lines.push(`## ${event.title}`);
    lines.push(`- **Ticker:** \`${event.event_ticker}\``);
    if (event.category) lines.push(`- **Category:** ${event.category}`);
    if (event.series_ticker) lines.push(`- **Series:** ${event.series_ticker}`);
    if (event.markets) {
      lines.push(`- **Markets:** ${event.markets.length}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

/**
 * Format series for markdown
 */
export function formatSeriesMarkdown(series: KalshiSeries): string {
  const lines: string[] = [];
  lines.push(`# ${series.title}`);
  lines.push(`**Ticker:** \`${series.ticker}\``);
  if (series.category) {
    lines.push(`**Category:** ${series.category}`);
  }
  if (series.frequency) {
    lines.push(`**Frequency:** ${series.frequency}`);
  }
  return lines.join("\n");
}

/**
 * Format orderbook for markdown
 */
export function formatOrderbookMarkdown(orderbook: KalshiOrderbook): string {
  const lines: string[] = [];
  lines.push(`# Orderbook: ${orderbook.ticker}`);
  lines.push("");

  lines.push("## YES Side");
  if (orderbook.yes.length === 0) {
    lines.push("*No YES bids*");
  } else {
    lines.push("| Price | Quantity |");
    lines.push("|-------|----------|");
    for (const level of orderbook.yes) {
      lines.push(`| ${formatProbability(level.price)} | ${level.quantity} |`);
    }
  }
  lines.push("");

  lines.push("## NO Side");
  if (orderbook.no.length === 0) {
    lines.push("*No NO bids*");
  } else {
    lines.push("| Price | Quantity |");
    lines.push("|-------|----------|");
    for (const level of orderbook.no) {
      lines.push(`| ${formatProbability(level.price)} | ${level.quantity} |`);
    }
  }

  return lines.join("\n");
}

/**
 * Format market analysis for markdown
 */
export function formatAnalysisMarkdown(
  market: KalshiMarket,
  orderbook: KalshiOrderbook
): string {
  const lines: string[] = [];
  lines.push(`# Market Analysis: ${market.title}`);
  lines.push(`**Ticker:** \`${market.ticker}\``);
  lines.push("");

  // Implied Probability
  const midPrice = (market.yes_bid + market.yes_ask) / 2;
  lines.push("## Implied Probability");
  lines.push(`- **YES probability:** ~${formatProbability(Math.round(midPrice))}`);
  lines.push(`- **NO probability:** ~${formatProbability(Math.round(100 - midPrice))}`);
  lines.push("");

  // Spread Analysis
  const yesBidAskSpread = market.yes_ask - market.yes_bid;
  lines.push("## Spread Analysis");
  lines.push(`- **YES Bid/Ask Spread:** ${yesBidAskSpread} cents`);
  if (yesBidAskSpread > 5) {
    lines.push(`- **Note:** Wide spread may indicate lower liquidity or higher uncertainty`);
  } else if (yesBidAskSpread <= 2) {
    lines.push(`- **Note:** Tight spread indicates good liquidity`);
  }
  lines.push("");

  // Volume Analysis
  lines.push("## Volume");
  lines.push(`- **Total Volume:** ${market.volume.toLocaleString()} contracts`);
  if (market.volume_24h !== undefined) {
    lines.push(`- **24h Volume:** ${market.volume_24h.toLocaleString()} contracts`);
  }
  if (market.open_interest !== undefined) {
    lines.push(`- **Open Interest:** ${market.open_interest.toLocaleString()}`);
  }
  lines.push("");

  // Orderbook Depth
  const yesLiquidity = orderbook.yes.reduce((sum, l) => sum + l.quantity, 0);
  const noLiquidity = orderbook.no.reduce((sum, l) => sum + l.quantity, 0);
  lines.push("## Orderbook Depth");
  lines.push(`- **YES side depth:** ${yesLiquidity} contracts`);
  lines.push(`- **NO side depth:** ${noLiquidity} contracts`);
  if (orderbook.yes.length > 0) {
    lines.push(`- **Best YES bid:** ${formatProbability(orderbook.yes[0].price)} (${orderbook.yes[0].quantity} contracts)`);
  }
  if (orderbook.no.length > 0) {
    lines.push(`- **Best NO bid:** ${formatProbability(orderbook.no[0].price)} (${orderbook.no[0].quantity} contracts)`);
  }
  lines.push("");

  // Opportunity Assessment
  lines.push("## Opportunity Assessment");
  const factors: string[] = [];

  // Volume score
  if (market.volume > 10000) {
    factors.push("High volume (good liquidity)");
  } else if (market.volume > 1000) {
    factors.push("Moderate volume");
  } else {
    factors.push("Low volume (may be harder to exit positions)");
  }

  // Spread score
  if (yesBidAskSpread <= 2) {
    factors.push("Tight spread (low transaction cost)");
  } else if (yesBidAskSpread <= 5) {
    factors.push("Moderate spread");
  } else {
    factors.push("Wide spread (higher transaction cost)");
  }

  // Edge cases
  if (midPrice < 10 || midPrice > 90) {
    factors.push("Extreme probability - consider tail risk carefully");
  }

  for (const factor of factors) {
    lines.push(`- ${factor}`);
  }

  return lines.join("\n");
}

/**
 * Truncate response if it exceeds character limit
 */
export function truncateIfNeeded(
  content: string,
  context: string
): { content: string; truncated: boolean } {
  if (content.length <= CHARACTER_LIMIT) {
    return { content, truncated: false };
  }

  const truncatedContent = content.slice(0, CHARACTER_LIMIT - 200);
  const message = `\n\n---\n*Response truncated (${content.length} chars). ${context}*`;

  return {
    content: truncatedContent + message,
    truncated: true,
  };
}
