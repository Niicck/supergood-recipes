# Supergood Recipes

A personal recipe site. Every recipe is a markdown file, and Astro builds them into a static site hosted on Cloudflare.

## Quick start

```sh
npm install
npm run dev        # http://localhost:4321
```

## Adding a recipe

Copy an existing file in `src/content/recipes/` or import one from a URL:

```sh
npm run import -- https://example.com/some-recipe
```

The import reads the page's recipe metadata (JSON-LD) and writes `src/content/recipes/<slug>.md`, tagged `Needs Review`. Some sites block it with a 403. When that happens, write the file by hand.

The filename becomes the URL: `minestrone.md` → `/recipes/minestrone`.

## Recipe format

```markdown
---
title: Minestrone
description: One-line summary for the card.   # optional
category: Mains          # sidebar group: Mains, Sides, Salads, Beans, Breakfast, Snacks, or anything else
tags: [Dinner, Soup, Vegetarian]
effort: easy             # easy | medium | hard
prep_time: 15            # minutes
cook_time: 35            # minutes
servings: 6
servings_unit: bowls     # optional, defaults to "servings"
source_name: example.com
source_url: https://example.com/minestrone
image: https://example.com/minestrone.jpg
draft: true              # optional, hides the recipe
---

## Ingredients

- 1 leek
- 2 carrots

### Spices

- 1 tsp oregano

## Instructions

1. Sauté the leek and carrots.
2. ...

## Notes

Anything else: history, tweaks, what worked.
```

Only `title` is required. The schema is in `src/content.config.ts`, and the build fails on invalid frontmatter.

Use the `## Ingredients`, `## Instructions` and `## Notes` headings exactly as written. The recipe page puts Ingredients and Instructions side by side on desktop and in tabs on mobile, and the index searches the Ingredients section. `###` headings inside Ingredients become group labels.

### Needs Review

Recipes converted from the old database and anything brought in with `npm run import` are tagged `Needs Review`. Remove the tag once you've checked a recipe over. To find the ones left, filter by that tag on the home page or run `grep -l "Needs Review" src/content/recipes/*`.

## Commands

| Command                  | Does                                                   |
| :----------------------- | :----------------------------------------------------- |
| `npm run dev`            | Dev server at `localhost:4321` with live reload        |
| `npm run build`          | Builds the static site into `dist/`                    |
| `npm run preview`        | Serves `dist/` locally                                 |
| `npm run import -- <url>`| Scrapes a recipe page into a new markdown file         |
| `npm run deploy`         | Builds and deploys to Cloudflare (needs `wrangler login`) |

## Project layout

```text
src/
  content/recipes/          the recipes
  content.config.ts         frontmatter schema
  pages/index.astro         index: search, filters, sidebar, Surprise Me
  pages/recipes/[slug].astro  recipe page
  components/               RecipeCard, ThemeSwitcher
  layouts/Base.astro        site shell and theme bootstrapping
  lib/recipes.ts            collection helpers
  lib/rehype-recipe-sections.mjs  wraps each ## section so pages can lay them out
  styles/                   global CSS and themes (default, dark, halloween, web1)
scripts/
  import-recipe.mjs         URL import
  lib/recipe-markdown.mjs   renders a recipe as markdown
public/
  manifest.json, sw.js      installable app and offline cache
```

## Deploying

See [docs/deploy.md](docs/deploy.md).
