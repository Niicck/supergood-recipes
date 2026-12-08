-- 0001_schema.sql
-- Initial schema for supergood-recipes

-- ============================================================
-- Tables
-- ============================================================

CREATE TABLE IF NOT EXISTS recipes (
  id            TEXT    PRIMARY KEY DEFAULT (lower(hex(randomblob(8)))),
  slug          TEXT    UNIQUE NOT NULL,
  title         TEXT    NOT NULL,
  description   TEXT,
  story         TEXT,
  ingredients   TEXT    NOT NULL DEFAULT '[]',
  instructions  TEXT    NOT NULL DEFAULT '[]',
  prep_time     INTEGER,
  cook_time     INTEGER,
  servings      INTEGER NOT NULL DEFAULT 1,
  servings_unit TEXT    NOT NULL DEFAULT 'servings',
  effort        TEXT    CHECK(effort IN ('easy', 'medium', 'hard')),
  image_url     TEXT,
  source_url    TEXT,
  source_name   TEXT,
  is_published  INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tags (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  name  TEXT    UNIQUE NOT NULL,
  slug  TEXT    UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS recipe_tags (
  recipe_id  TEXT    NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  tag_id     INTEGER NOT NULL REFERENCES tags(id)    ON DELETE CASCADE,
  PRIMARY KEY (recipe_id, tag_id)
);

CREATE TABLE IF NOT EXISTS grocery_items (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  text          TEXT    NOT NULL,
  checked       INTEGER NOT NULL DEFAULT 0,
  recipe_id     TEXT    REFERENCES recipes(id) ON DELETE SET NULL,
  recipe_title  TEXT,
  sort_order    INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS recipe_revisions (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  recipe_id    TEXT    NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  title        TEXT    NOT NULL,
  ingredients  TEXT    NOT NULL,
  instructions TEXT    NOT NULL,
  story        TEXT,
  note         TEXT,
  created_at   TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- ============================================================
-- Indexes
-- ============================================================

-- recipes
CREATE INDEX IF NOT EXISTS idx_recipes_slug         ON recipes(slug);
CREATE INDEX IF NOT EXISTS idx_recipes_is_published ON recipes(is_published);
CREATE INDEX IF NOT EXISTS idx_recipes_created_at   ON recipes(created_at);
CREATE INDEX IF NOT EXISTS idx_recipes_effort        ON recipes(effort);

-- tags
CREATE INDEX IF NOT EXISTS idx_tags_slug ON tags(slug);

-- recipe_tags
CREATE INDEX IF NOT EXISTS idx_recipe_tags_recipe_id ON recipe_tags(recipe_id);
CREATE INDEX IF NOT EXISTS idx_recipe_tags_tag_id    ON recipe_tags(tag_id);

-- grocery_items
CREATE INDEX IF NOT EXISTS idx_grocery_items_recipe_id  ON grocery_items(recipe_id);
CREATE INDEX IF NOT EXISTS idx_grocery_items_checked    ON grocery_items(checked);
CREATE INDEX IF NOT EXISTS idx_grocery_items_sort_order ON grocery_items(sort_order);

-- recipe_revisions
CREATE INDEX IF NOT EXISTS idx_recipe_revisions_recipe_id  ON recipe_revisions(recipe_id);
CREATE INDEX IF NOT EXISTS idx_recipe_revisions_created_at ON recipe_revisions(created_at);

-- ============================================================
-- Seed: default tags
-- Slugs are lowercase, hyphens instead of spaces/special chars
-- ============================================================

INSERT OR IGNORE INTO tags (name, slug) VALUES
  ('Breakfast',          'breakfast'),
  ('Lunch',              'lunch'),
  ('Dinner',             'dinner'),
  ('Snack',              'snack'),
  ('Dessert',            'dessert'),
  ('Sides',              'sides'),
  ('Soup',               'soup'),
  ('Salad',              'salad'),
  ('Pasta',              'pasta'),
  ('Chicken',            'chicken'),
  ('Beef',               'beef'),
  ('Seafood',            'seafood'),
  ('Vegetarian',         'vegetarian'),
  ('Vegan',              'vegan'),
  ('Gluten-Free',        'gluten-free'),
  ('Carbs',              'carbs'),
  ('Protein',            'protein'),
  ('Quick (under 30 min)', 'quick-under-30-min'),
  ('Meal Prep',          'meal-prep'),
  ('Easy',               'easy'),
  ('Make-Ahead',         'make-ahead');
