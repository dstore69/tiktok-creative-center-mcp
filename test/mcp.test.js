import assert from 'node:assert/strict';
import test from 'node:test';
import { createHandler } from '../src/index.js';

test('initialize and tools/list return all 6 TikTok Creative Center tools', async () => {
  const handle = createHandler({ apiKey: 'test-key' });

  const init = await handle({ jsonrpc: '2.0', id: 1, method: 'initialize' });
  assert.equal(init.result.serverInfo.name, 'tiktok-creative-center-mcp');

  const list = await handle({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.equal(list.result.tools.length, 6);
  assert.ok(list.result.tools.some((t) => t.name === 'get_trending_hashtags'));
  assert.ok(list.result.tools.some((t) => t.name === 'get_top_ads'));
});

test('tools/call forwards query params and RapidAPI headers', async () => {
  let seenUrl;
  let seenHeaders;
  const handle = createHandler({
    apiKey: 'demo-key',
    fetchImpl: async (url, init) => {
      seenUrl = String(url);
      seenHeaders = init.headers;
      return new Response(JSON.stringify({ success: true, data: { hashtags: [{ name: 'booktok' }] } }), {
        status: 200,
      });
    },
  });

  const res = await handle({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: { name: 'get_trending_hashtags', arguments: { countryCode: 'US', timeRange: '7' } },
  });

  assert.equal(seenUrl, 'https://tiktok-ads-creative-center-api1.p.rapidapi.com/trending/hashtags?countryCode=US&timeRange=7');
  assert.equal(seenHeaders['X-RapidAPI-Key'], 'demo-key');
  assert.equal(res.result.isError, false);
  assert.match(res.result.content[0].text, /booktok/);
});

test('tools/call reports missing RAPIDAPI_KEY cleanly', async () => {
  const handle = createHandler({ apiKey: '' });
  const res = await handle({
    jsonrpc: '2.0',
    id: 4,
    method: 'tools/call',
    params: { name: 'get_top_ads', arguments: { country_code: 'US' } },
  });
  assert.equal(res.result.isError, true);
  assert.match(res.result.content[0].text, /RAPIDAPI_KEY/);
});
