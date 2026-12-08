export const prerender = false;

import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import {
  getGroceryItems,
  addGroceryItem,
  addRecipeIngredients,
  clearCheckedItems,
  clearAllItems,
} from '../../../lib/db/grocery';
import type { GroceryItemInput, Ingredient } from '../../../lib/types';

export const GET: APIRoute = async () => {
  try {
    const data = await getGroceryItems(env.DB);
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

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json() as Record<string, unknown>;

    if (body.ingredients && body.recipe_id && body.recipe_title) {
      await addRecipeIngredients(
        env.DB,
        body.recipe_id as string,
        body.recipe_title as string,
        body.ingredients as Ingredient[]
      );
      return new Response(JSON.stringify({ data: null }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const data = await addGroceryItem(env.DB, { text: body.text as string } as GroceryItemInput);
    return new Response(JSON.stringify({ data }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const DELETE: APIRoute = async ({ url }) => {
  try {
    const clear = url.searchParams.get('clear');
    if (clear === 'checked') {
      await clearCheckedItems(env.DB);
    } else if (clear === 'all') {
      await clearAllItems(env.DB);
    } else {
      return new Response(JSON.stringify({ error: 'Invalid clear parameter' }), {
        status: 422,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(null, { status: 204 });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
