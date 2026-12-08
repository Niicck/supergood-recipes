import type { GroceryItem, GroceryItemRow, GroceryItemInput, Ingredient } from '../types';

function parseRow(row: GroceryItemRow): GroceryItem {
  return { ...row, checked: Boolean(row.checked) };
}

export async function getGroceryItems(db: D1Database): Promise<GroceryItem[]> {
  const { results } = await db
    .prepare(
      `SELECT * FROM grocery_items
       ORDER BY checked ASC, sort_order ASC, created_at ASC`
    )
    .all<GroceryItemRow>();
  return results.map(parseRow);
}

export async function addGroceryItem(
  db: D1Database,
  input: GroceryItemInput
): Promise<GroceryItem> {
  const maxRow = await db
    .prepare('SELECT MAX(sort_order) as m FROM grocery_items')
    .first<{ m: number | null }>();
  const sortOrder = (maxRow?.m ?? -1) + 1;

  const { meta } = await db
    .prepare(
      `INSERT INTO grocery_items (text, recipe_id, recipe_title, sort_order)
       VALUES (?, ?, ?, ?)`
    )
    .bind(input.text, input.recipe_id ?? null, input.recipe_title ?? null, sortOrder)
    .run();

  return parseRow(
    (await db
      .prepare('SELECT * FROM grocery_items WHERE id = ?')
      .bind(meta.last_row_id)
      .first<GroceryItemRow>())!
  );
}

export async function addRecipeIngredients(
  db: D1Database,
  recipeId: string,
  recipeTitle: string,
  ingredients: Ingredient[]
): Promise<void> {
  const maxRow = await db
    .prepare('SELECT MAX(sort_order) as m FROM grocery_items')
    .first<{ m: number | null }>();
  let sortOrder = (maxRow?.m ?? -1) + 1;

  const stmts = ingredients.map(ing => {
    const text = [ing.amount, ing.unit, ing.ingredient].filter(Boolean).join(' ');
    return db
      .prepare(
        `INSERT INTO grocery_items (text, recipe_id, recipe_title, sort_order)
         VALUES (?, ?, ?, ?)`
      )
      .bind(text, recipeId, recipeTitle, sortOrder++);
  });

  await db.batch(stmts);
}

export async function toggleGroceryItem(db: D1Database, id: number): Promise<void> {
  await db
    .prepare('UPDATE grocery_items SET checked = NOT checked WHERE id = ?')
    .bind(id)
    .run();
}

export async function deleteGroceryItem(db: D1Database, id: number): Promise<void> {
  await db.prepare('DELETE FROM grocery_items WHERE id = ?').bind(id).run();
}

export async function clearCheckedItems(db: D1Database): Promise<void> {
  await db.prepare('DELETE FROM grocery_items WHERE checked = 1').run();
}

export async function clearAllItems(db: D1Database): Promise<void> {
  await db.prepare('DELETE FROM grocery_items').run();
}
