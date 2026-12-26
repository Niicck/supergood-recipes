import type { APIRoute } from 'astro';
import { getRecipes, placeholderEmoji, searchText } from '../../lib/recipes';

/** What the header search needs about each recipe; fetched once someone uses it. */
export interface SearchEntry {
  title: string;
  href: string;
  emoji: string;
  /** Lowercased title, tags and ingredients. */
  text: string;
}

export const GET: APIRoute = async () => {
  const entries: SearchEntry[] = (await getRecipes()).map(recipe => ({
    title: recipe.data.title,
    href: `/recipes/${recipe.id}`,
    emoji: placeholderEmoji(recipe),
    text: searchText(recipe),
  }));
  return Response.json(entries);
};
