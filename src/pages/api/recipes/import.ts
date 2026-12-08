export const prerender = false;

import type { APIRoute } from 'astro';
import { scrapeRecipe } from '../../../lib/scraper';

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const url: string | undefined = body?.url;

    if (!url) {
      return new Response(JSON.stringify({ error: 'url is required' }), {
        status: 422,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const data = await scrapeRecipe(url);

    if (!data) {
      return new Response(JSON.stringify({ error: 'Failed to scrape recipe from the provided URL' }), {
        status: 422,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ data }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
