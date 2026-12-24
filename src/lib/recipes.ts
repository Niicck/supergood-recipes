import { getCollection, type CollectionEntry } from 'astro:content';

export type Recipe = CollectionEntry<'recipes'>;

export async function getRecipes(): Promise<Recipe[]> {
  // Drafts show on the dev server so they can be previewed while writing.
  const recipes = await getCollection('recipes', ({ data }) => !data.draft || import.meta.env.DEV);
  if (import.meta.env.DEV) warnNearMissCategoryTags(recipes);
  return recipes.sort((a, b) => a.data.title.localeCompare(b.data.title));
}

/** Tags promoted to sidebar categories, in display order. */
export const CATEGORY_TAGS = ['Chicken', 'Meat', 'Vegan Mains', 'Rice', 'Beans', 'Lentils', 'Veggies', 'Salad'];

export function totalTime(recipe: Recipe): number {
  return (recipe.data.prep_time ?? 0) + (recipe.data.cook_time ?? 0);
}

/** Raw markdown of the `## <heading>` section, or '' if the recipe has none. */
export function section(recipe: Recipe, heading: string): string {
  const match = recipe.body?.match(new RegExp(`^## ${heading}\\s*$([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, 'mi'));
  return match?.[1].trim() ?? '';
}

export function tagSlug(tag: string): string {
  return tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/** Flags tags like "lentil" or "veggie" that were probably meant to be a category tag. */
function warnNearMissCategoryTags(recipes: Recipe[]) {
  const loose = (tag: string) => tagSlug(tag).replace(/s$/, '');
  for (const recipe of recipes) {
    for (const tag of recipe.data.tags) {
      const intended = CATEGORY_TAGS.find(c => c !== tag && loose(c) === loose(tag));
      if (intended) console.warn(`[recipes] ${recipe.id}: tag "${tag}" looks like category "${intended}"`);
    }
  }
}
