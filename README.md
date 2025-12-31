# Kalshi MCP Server

An MCP (Model Context Protocol) server for [Kalshi](https://kalshi.com) prediction markets. This server enables AI models like Claude to browse markets, analyze opportunities, and explore prediction market data.

## Features

### Market Browsing
- **List Markets** - Browse markets with filters (status, series, event)
- **Get Market Details** - View comprehensive market data including prices, volume, and rules
- **Get Orderbook** - See bid levels and liquidity depth
- **List/Get Events** - Explore events (grouped markets)
- **Get Series** - Get details about market series/categories

### Market Analysis
- **Search Markets** - Find markets by keyword
- **Analyze Opportunity** - Get detailed analysis including:
  - Implied probabilities
  - Bid/ask spread analysis
  - Volume and liquidity metrics
  - Orderbook depth
  - Opportunity assessment

## Installation

```bash
npm install
npm run build
```

## Usage with Claude Desktop

Add to your Claude Desktop config (`~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "kalshi": {
      "command": "node",
      "args": ["/path/to/kalshi-mcp/dist/index.js"]
    }
  }
}
```

## Available Tools

| Tool | Description |
|------|-------------|
| `kalshi_list_markets` | List markets with filters |
| `kalshi_get_market` | Get market details |
| `kalshi_get_orderbook` | Get market orderbook |
| `kalshi_list_events` | List events |
| `kalshi_get_event` | Get event details |
| `kalshi_get_series` | Get series details |
| `kalshi_search_markets` | Search markets by keyword |
| `kalshi_analyze_opportunity` | Analyze market opportunity |

## Example Prompts

Once connected, you can ask Claude things like:

- "Show me open prediction markets"
- "What are the current S&P 500 prediction markets?"
- "Analyze the opportunity for market KXELONMARS-99"
- "What markets have high volume and tight spreads?"
- "Show me the orderbook for the Elon Mars market"

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Run in development mode
npm run dev

# Clean build
npm run clean
```

## API Notes

- All prices are in cents (0-100 representing probability %)
- The API uses `api.elections.kalshi.com` but provides access to ALL markets, not just elections
- Rate limits apply - the server handles 429 errors gracefully

## License

MIT

## Sources

- [Kalshi API Documentation](https://docs.kalshi.com)
- [Kalshi API Quick Start](https://docs.kalshi.com/getting_started/quick_start_market_data)
- [MCP Protocol](https://modelcontextprotocol.io)
