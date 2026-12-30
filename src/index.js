#!/usr/bin/env node
import { createInterface } from 'node:readline';

const DEFAULT_HOST = 'tiktok-ads-creative-center-api1.p.rapidapi.com';
const SERVER_INFO = { name: 'tiktok-creative-center-mcp', version: '0.1.1' };
const PROTOCOL_VERSION = '2024-11-05';

export const TOOLS = [
  {
    name: 'get_trending_hashtags',
    description:
      'Get up to 100 trending TikTok hashtags for a country from TikTok Creative Center (27 markets including US, GB, DE, JP, BR, ID, VN), with rank, post count, views, popularity curve and top creators.',
    inputSchema: {
      type: 'object',
      properties: {
        countryCode: { type: 'string', description: 'Two-letter ISO country code, e.g. US, GB, DE, JP, BR, ID.' },
        timeRange: { type: 'string', enum: ['7', '30', '90'], description: 'Window in days (default 7).' },
        cursor: { type: 'string', description: 'Page number (1-5, 20 items per page).' },
      },
      required: ['countryCode'],
    },
    route: '/trending/hashtags',
  },
  {
    name: 'get_hashtag_analytics',
    description:
      'Get audience age split, top countries (with TGI score), industries and sample videos for one TikTok hashtag ID.',
    inputSchema: {
      type: 'object',
      properties: {
        hashtagID: { type: 'string', description: 'Hashtag ID from get_trending_hashtags.' },
        countryCode: { type: 'string', description: 'Two-letter country code, e.g. US, GB.' },
        timeRange: { type: 'string', enum: ['7', '30', '90'], description: 'Window in days (default 30).' },
      },
      required: ['hashtagID', 'countryCode'],
    },
    route: '/trending/hashtags/detail',
  },
  {
    name: 'get_top_ads',
    description:
      'Get top-performing TikTok ads from Creative Center across 28 countries with brand, CTR rank, likes, budget level and video URLs. Filter by period, sort order, industry, objective or language.',
    inputSchema: {
      type: 'object',
      properties: {
        country_code: { type: 'string', description: 'Two-letter country code, e.g. US, GB, ID.' },
        period: { type: 'string', enum: ['7', '30', '180'], description: 'Look-back window in days (default 30).' },
        order_by: { type: 'string', enum: ['for_you', 'ctr', 'like', 'impression'], description: 'Sort order.' },
        industry: { type: 'string', description: 'Industry ID or name (e.g. 14000000000 or Games).' },
        objective: { type: 'string', description: 'Objective ID or name (e.g. 3 or Conversions).' },
        cursor: { type: 'string', description: 'Page number for pagination.' },
      },
      required: ['country_code'],
    },
    route: '/ads/top',
  },
  {
    name: 'get_ad_detail',
    description:
      'Get full detail of one TikTok top ad: landing page URL, comments, shares, targeting countries, objectives and keywords.',
    inputSchema: {
      type: 'object',
      properties: {
        material_id: { type: 'string', description: 'Ad ID from get_top_ads.' },
        country_code: { type: 'string', description: 'Two-letter country code, e.g. US.' },
      },
      required: ['material_id'],
    },
    route: '/ads/top/detail',
  },
  {
    name: 'get_trending_videos',
    description:
      'Get the top 100 trending TikTok videos for US, JP, ID, TH or VN, ranked by views, engagement rate or 6-second hook rate.',
    inputSchema: {
      type: 'object',
      properties: {
        countryCode: { type: 'string', enum: ['US', 'JP', 'ID', 'TH', 'VN'], description: 'Country code.' },
        orderByMetric: { type: 'string', enum: ['1', '2', '3'], description: '1=views, 2=engagement rate, 3=6s view rate.' },
        organicOnly: { type: 'string', enum: ['true', 'false'], description: 'Keep organic videos only.' },
        cursor: { type: 'string', description: 'Page number (1-5, 20 videos per page).' },
      },
      required: ['countryCode'],
    },
    route: '/trending/videos',
  },
  {
    name: 'get_video_detail',
    description:
      'Get metadata, engagement stats and direct no-watermark video URLs for any TikTok video URL or video ID.',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'Full TikTok video URL.' },
        aweme_id: { type: 'string', description: 'Numeric TikTok video ID (alternative to url).' },
      },
    },
    route: '/video/detail',
  },
];

const TOOL_BY_NAME = new Map(TOOLS.map((t) => [t.name, t]));

export const createHandler = ({
  apiKey = process.env.RAPIDAPI_KEY,
  host = process.env.RAPIDAPI_HOST || DEFAULT_HOST,
  fetchImpl = fetch,
} = {}) => {
  return async (msg) => {
    if (!msg || typeof msg !== 'object') return null;
    const { id, method, params } = msg;

    if (method === 'initialize') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: SERVER_INFO,
        },
      };
    }

    if (method === 'notifications/initialized') return null;

    if (method === 'tools/list') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })),
        },
      };
    }

    if (method === 'tools/call') {
      const tool = TOOL_BY_NAME.get(params?.name);
      if (!tool) {
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32602, message: `Unknown tool: ${params?.name}` },
        };
      }
      if (!apiKey) {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            isError: true,
            content: [{ type: 'text', text: 'Missing RAPIDAPI_KEY environment variable.' }],
          },
        };
      }

      const url = new URL(`https://${host}${tool.route}`);
      for (const [k, v] of Object.entries(params?.arguments ?? {})) {
        if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
      }

      try {
        const res = await fetchImpl(url, {
          headers: { 'X-RapidAPI-Key': apiKey, 'X-RapidAPI-Host': host },
          signal: AbortSignal.timeout(30_000),
        });
        const text = await res.text();
        return {
          jsonrpc: '2.0',
          id,
          result: {
            isError: !res.ok,
            content: [{ type: 'text', text }],
          },
        };
      } catch (err) {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            isError: true,
            content: [{ type: 'text', text: `Request failed: ${err instanceof Error ? err.message : String(err)}` }],
          },
        };
      }
    }

    if (id === undefined) return null;
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    };
  };
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const handle = createHandler();
  const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const response = await handle(JSON.parse(trimmed));
      if (response) process.stdout.write(`${JSON.stringify(response)}\n`);
    } catch {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })}\n`
      );
    }
  });
}
