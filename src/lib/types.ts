export type Effort = 'easy' | 'medium' | 'hard';
export type Theme = 'default' | 'dark' | 'halloween' | 'web1';

export interface Ingredient {
  amount: string | null;
  unit: string | null;
  ingredient: string;
  group?: string;
}

export interface Instruction {
  step: number;
  text: string;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface Recipe {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  story: string | null;
  category: string | null;
  ingredients: Ingredient[];
  instructions: Instruction[];
  prep_time: number | null;
  cook_time: number | null;
  servings: number;
  servings_unit: string;
  effort: Effort | null;
  image_url: string | null;
  source_url: string | null;
  source_name: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  tags?: Tag[];
}

// Raw D1 row — ingredients/instructions are JSON strings, booleans are integers
export interface RecipeRow {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  story: string | null;
  category: string | null;
  ingredients: string;
  instructions: string;
  prep_time: number | null;
  cook_time: number | null;
  servings: number;
  servings_unit: string;
  effort: string | null;
  image_url: string | null;
  source_url: string | null;
  source_name: string | null;
  is_published: number;
  created_at: string;
  updated_at: string;
}

export interface RecipeSummary {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: string | null;
  prep_time: number | null;
  cook_time: number | null;
  servings: number;
  servings_unit: string;
  effort: Effort | null;
  image_url: string | null;
  source_name: string | null;
  ingredients_text: string;
  tags?: Tag[];
  created_at: string;
}

export interface GroceryItem {
  id: number;
  text: string;
  checked: boolean;
  recipe_id: string | null;
  recipe_title: string | null;
  sort_order: number;
  created_at: string;
}

export interface GroceryItemRow {
  id: number;
  text: string;
  checked: number;
  recipe_id: string | null;
  recipe_title: string | null;
  sort_order: number;
  created_at: string;
}

export interface RecipeRevision {
  id: number;
  recipe_id: string;
  title: string;
  ingredients: Ingredient[];
  instructions: Instruction[];
  story: string | null;
  note: string | null;
  created_at: string;
}

export interface RecipeInput {
  title: string;
  slug?: string;
  description?: string | null;
  story?: string | null;
  category?: string | null;
  ingredients?: Ingredient[];
  instructions?: Instruction[];
  prep_time?: number | null;
  cook_time?: number | null;
  servings?: number;
  servings_unit?: string;
  effort?: Effort | null;
  image_url?: string | null;
  source_url?: string | null;
  source_name?: string | null;
  is_published?: boolean;
  tag_ids?: number[];
}

export interface GroceryItemInput {
  text: string;
  recipe_id?: string;
  recipe_title?: string;
}

export type ApiResponse<T> =
  | { data: T; error?: never }
  | { data?: never; error: string };
