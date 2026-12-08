export const prerender = false;

import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { getRandomRecipe } from '../../../lib/db/recipes';

export const GET: APIRoute = async () => {
  try {
    const data = await getRandomRecipe(env.DB);
    if (!data) {
      return new Response(JSON.stringify({ error: 'No recipes found' }), {
        status: 404,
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
