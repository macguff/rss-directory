import type { APIRoute } from 'astro';
import { buildRssFeed } from '../../lib/rss';

export const GET: APIRoute = async ({ site }) => {
  const xml = await buildRssFeed('zh', site?.toString() ?? 'https://rss.ibn5100.de');
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
};
