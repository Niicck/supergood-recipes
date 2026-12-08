import type { Recipe, RecipeRow, RecipeInput, RecipeSummary, Tag } from '../types';

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

function parseRecipeRow(row: RecipeRow & { tags?: string }): Recipe {
  return {
    ...row,
    ingredients: JSON.parse(row.ingredients),
    instructions: JSON.parse(row.instructions),
    is_published: Boolean(row.is_published),
    effort: row.effort as Recipe['effort'],
    tags: row.tags ? (JSON.parse(row.tags) as Tag[]).filter(t => t.id !== null) : [],
  };
}

const SUMMARY_COLS = `
  r.id, r.slug, r.title, r.description, r.category, r.prep_time, r.cook_time,
  r.servings, r.servings_unit, r.effort, r.image_url, r.source_name, r.ingredients, r.created_at
`;

const TAGS_AGG = `
  json_group_array(
    json_object('id', t.id, 'name', t.name, 'slug', t.slug)
  ) FILTER (WHERE t.id IS NOT NULL) as tags
`;

export async function getAllRecipes(db: D1Database): Promise<RecipeSummary[]> {
  const { results } = await db
    .prepare(
      `SELECT ${SUMMARY_COLS}, ${TAGS_AGG}
       FROM recipes r
       LEFT JOIN recipe_tags rt ON rt.recipe_id = r.id
       LEFT JOIN tags t ON t.id = rt.tag_id
       WHERE r.is_published = 1
       GROUP BY r.id
       ORDER BY r.created_at DESC`
    )
    .all<RecipeRow & { tags: string }>();

  return results.map(row => {
    const ingredients: { ingredient: string }[] = row.ingredients ? JSON.parse(row.ingredients) : [];
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description,
      category: row.category,
      prep_time: row.prep_time,
      cook_time: row.cook_time,
      servings: row.servings,
      servings_unit: row.servings_unit,
      effort: row.effort as RecipeSummary['effort'],
      image_url: row.image_url,
      source_name: row.source_name,
      ingredients_text: ingredients.map(i => i.ingredient).join(' ').toLowerCase(),
      created_at: row.created_at,
      tags: row.tags ? (JSON.parse(row.tags) as Tag[]).filter(t => t.id !== null) : [],
    };
  });
}

export async function getRecipeBySlug(db: D1Database, slug: string): Promise<Recipe | null> {
  const row = await db
    .prepare(
      `SELECT r.*, ${TAGS_AGG}
       FROM recipes r
       LEFT JOIN recipe_tags rt ON rt.recipe_id = r.id
       LEFT JOIN tags t ON t.id = rt.tag_id
       WHERE r.slug = ?
       GROUP BY r.id`
    )
    .bind(slug)
    .first<RecipeRow & { tags: string }>();

  return row ? parseRecipeRow(row) : null;
}

export async function getRecipeById(db: D1Database, id: string): Promise<Recipe | null> {
  const row = await db
    .prepare(
      `SELECT r.*, ${TAGS_AGG}
       FROM recipes r
       LEFT JOIN recipe_tags rt ON rt.recipe_id = r.id
       LEFT JOIN tags t ON t.id = rt.tag_id
       WHERE r.id = ?
       GROUP BY r.id`
    )
    .bind(id)
    .first<RecipeRow & { tags: string }>();

  return row ? parseRecipeRow(row) : null;
}

export async function getRandomRecipe(db: D1Database): Promise<RecipeSummary | null> {
  const row = await db
    .prepare(
      `SELECT ${SUMMARY_COLS}, ${TAGS_AGG}
       FROM recipes r
       LEFT JOIN recipe_tags rt ON rt.recipe_id = r.id
       LEFT JOIN tags t ON t.id = rt.tag_id
       WHERE r.is_published = 1
       GROUP BY r.id
       ORDER BY RANDOM()
       LIMIT 1`
    )
    .first<RecipeRow & { tags: string }>();

  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    prep_time: row.prep_time,
    cook_time: row.cook_time,
    servings: row.servings,
    servings_unit: row.servings_unit,
    effort: row.effort as RecipeSummary['effort'],
    image_url: row.image_url,
    source_name: row.source_name,
    created_at: row.created_at,
    tags: row.tags ? (JSON.parse(row.tags) as Tag[]).filter(t => t.id !== null) : [],
  };
}

export async function createRecipe(db: D1Database, input: RecipeInput): Promise<Recipe> {
  const id = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  const slug = input.slug || generateSlug(input.title);

  await db
    .prepare(
      `INSERT INTO recipes
         (id, slug, title, description, story, category, ingredients, instructions,
          prep_time, cook_time, servings, servings_unit, effort,
          image_url, source_url, source_name, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      id, slug, input.title,
      input.description ?? null,
      input.story ?? null,
      input.category ?? null,
      JSON.stringify(input.ingredients ?? []),
      JSON.stringify(input.instructions ?? []),
      input.prep_time ?? null,
      input.cook_time ?? null,
      input.servings ?? 1,
      input.servings_unit ?? 'servings',
      input.effort ?? null,
      input.image_url ?? null,
      input.source_url ?? null,
      input.source_name ?? null,
      input.is_published !== false ? 1 : 0
    )
    .run();

  if (input.tag_ids?.length) {
    await setRecipeTags(db, id, input.tag_ids);
  }

  return (await getRecipeById(db, id))!;
}

export async function updateRecipe(
  db: D1Database,
  id: string,
  input: Partial<RecipeInput>
): Promise<Recipe | null> {
  const current = await getRecipeById(db, id);
  if (!current) return null;

  // Snapshot before overwriting
  await db
    .prepare(
      `INSERT INTO recipe_revisions (recipe_id, title, ingredients, instructions, story)
       VALUES (?, ?, ?, ?, ?)`
    )
    .bind(
      id, current.title,
      JSON.stringify(current.ingredients),
      JSON.stringify(current.instructions),
      current.story ?? null
    )
    .run();

  await db
    .prepare(
      `UPDATE recipes SET
         title = ?, description = ?, story = ?, category = ?, ingredients = ?, instructions = ?,
         prep_time = ?, cook_time = ?, servings = ?, servings_unit = ?, effort = ?,
         image_url = ?, source_url = ?, source_name = ?, is_published = ?,
         updated_at = datetime('now')
       WHERE id = ?`
    )
    .bind(
      input.title ?? current.title,
      input.description !== undefined ? input.description : current.description,
      input.story !== undefined ? input.story : current.story,
      input.category !== undefined ? input.category : current.category,
      JSON.stringify(input.ingredients ?? current.ingredients),
      JSON.stringify(input.instructions ?? current.instructions),
      input.prep_time !== undefined ? input.prep_time : current.prep_time,
      input.cook_time !== undefined ? input.cook_time : current.cook_time,
      input.servings ?? current.servings,
      input.servings_unit ?? current.servings_unit,
      input.effort !== undefined ? input.effort : current.effort,
      input.image_url !== undefined ? input.image_url : current.image_url,
      input.source_url !== undefined ? input.source_url : current.source_url,
      input.source_name !== undefined ? input.source_name : current.source_name,
      input.is_published !== undefined
        ? (input.is_published ? 1 : 0)
        : current.is_published ? 1 : 0,
      id
    )
    .run();

  if (input.tag_ids !== undefined) {
    await setRecipeTags(db, id, input.tag_ids);
  }

  return getRecipeById(db, id);
}

export async function deleteRecipe(db: D1Database, id: string): Promise<void> {
  await db.prepare('DELETE FROM recipes WHERE id = ?').bind(id).run();
}

async function setRecipeTags(db: D1Database, recipeId: string, tagIds: number[]): Promise<void> {
  await db.prepare('DELETE FROM recipe_tags WHERE recipe_id = ?').bind(recipeId).run();
  if (!tagIds.length) return;
  const stmts = tagIds.map(tagId =>
    db
      .prepare('INSERT OR IGNORE INTO recipe_tags (recipe_id, tag_id) VALUES (?, ?)')
      .bind(recipeId, tagId)
  );
  await db.batch(stmts);
}
