# TikTok Creative Center MCP Server

Zero-dependency **Model Context Protocol (MCP)** server that lets AI agents (Claude Desktop, Cursor, Windsurf, custom agents) query live **TikTok Creative Center** data:

- **Top 100 Trending Hashtags by Country** (27 markets including the US, 7/30/90-day windows)
- **Hashtag Audience Analytics** (age split, top countries with TGI score, sample videos)
- **Top-Performing TikTok Ads** (28 countries, CTR rank, industry/objective filters, landing pages)
- **Top 100 Trending Videos** (US, JP, ID, TH, VN — ranked by views, engagement or 6-second hook rate)
- **Video Details** (stats + direct no-watermark video URLs from any TikTok URL)

## Get an API Key

Subscribe on RapidAPI (free tier includes 300 requests/month):
- [TikTok Ads & Creative Center API on RapidAPI](https://rapidapi.com/dstore69/api/tiktok-ads-creative-center-api1)
- Documentation & live country rankings: [d-store.org](https://www.d-store.org/)

## Claude Desktop / Cursor Configuration

Clone the repo (Node.js 20+ required, no `npm install` needed):

```bash
git clone https://github.com/dstore69/tiktok-creative-center-mcp.git
```

Add to `claude_desktop_config.json` or `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "tiktok-creative-center": {
      "command": "node",
      "args": ["/absolute/path/to/tiktok-creative-center-mcp/src/index.js"],
      "env": {
        "RAPIDAPI_KEY": "YOUR_RAPIDAPI_KEY"
      }
    }
  }
}
```

## Tools

| Tool | Description |
| --- | --- |
| `get_trending_hashtags` | Full top 100 trending hashtags for a country (20 per page) |
| `get_hashtag_analytics` | Age split, top countries, and sample videos for a hashtag ID |
| `get_top_ads` | Top-performing TikTok ads by country, industry, objective, and CTR |
| `get_ad_detail` | Landing page, keywords, targeting countries, and comments of one ad |
| `get_trending_videos` | Top 100 trending TikTok videos for US, JP, ID, TH, or VN |
| `get_video_detail` | Video stats and direct no-watermark URLs from a TikTok video URL |

## License

MIT
