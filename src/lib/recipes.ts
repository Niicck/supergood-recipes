import { getCollection, type CollectionEntry } from 'astro:content';

export type Recipe = CollectionEntry<'recipes'>;

export async function getRecipes(): Promise<Recipe[]> {
  // Drafts show on the dev server so they can be previewed while writing.
  const recipes = await getCollection('recipes', ({ data }) => !data.draft || import.meta.env.DEV);
  if (import.meta.env.DEV) warnNearMissCategoryTags(recipes);
  return recipes.sort((a, b) => a.data.title.localeCompare(b.data.title));
}

/** Tags promoted to index categories, in display order. */
export const CATEGORIES = [
  { tag: 'Chicken', emoji: '🍗' },
  { tag: 'Meat', emoji: '🥩' },
  { tag: 'Vegan Mains', emoji: '🌱' },
  { tag: 'Carbs', emoji: '🍚' },
  { tag: 'Beans', emoji: '🫘' },
  { tag: 'Lentils', emoji: '🍛' },
  { tag: 'Veggies', emoji: '🥦' },
  { tag: 'Salad', emoji: '🥗' },
  { tag: 'Dessert', emoji: '🍰' },
];
export const CATEGORY_TAGS = CATEGORIES.map(c => c.tag);

/** Catch-all for recipes with no category tag. It's computed, never written in a recipe file. */
export const MISC_CATEGORY = { tag: 'Misc', emoji: '🍽️' };

/** The recipe's first category (or Misc), used for its placeholder thumbnail. */
export function primaryCategory(recipe: Recipe) {
  return CATEGORIES.find(c => recipe.data.tags.includes(c.tag)) ?? MISC_CATEGORY;
}

export function placeholderEmoji(recipe: Recipe): string {
  return recipe.data.emoji ?? primaryCategory(recipe).emoji;
}

/** Everything search looks through: title, tags and ingredients, lowercased. */
export function searchText(recipe: Recipe): string {
  return [recipe.data.title, ...recipe.data.tags, section(recipe, 'Ingredients')].join(' ').toLowerCase();
}

/** Tag slugs the index filters on, including the computed Misc category. */
export function filterTags(recipe: Recipe): string[] {
  const slugs = recipe.data.tags.map(tagSlug);
  return primaryCategory(recipe) === MISC_CATEGORY ? [...slugs, tagSlug(MISC_CATEGORY.tag)] : slugs;
}

export function totalTime(recipe: Recipe): number {
  return (recipe.data.prep_time ?? 0) + (recipe.data.cook_time ?? 0);
}

/** 45 -> "45 min", 60 -> "1 hr", 140 -> "2 hr 20 min" */
export function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours > 0 && `${hours} hr`, rest > 0 && `${rest} min`].filter(Boolean).join(' ');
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
