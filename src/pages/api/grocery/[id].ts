export const prerender = false;

import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { toggleGroceryItem, deleteGroceryItem } from '../../../lib/db/grocery';

export const PATCH: APIRoute = async ({ params }) => {
  try {
    await toggleGroceryItem(env.DB, Number(params.id));
    return new Response(JSON.stringify({ data: null }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const DELETE: APIRoute = async ({ params }) => {
  try {
    await deleteGroceryItem(env.DB, Number(params.id));
    return new Response(null, { status: 204 });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
