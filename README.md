# Supergood Recipes

A personal recipe site. Every recipe is a markdown file, and Astro builds them into a static site hosted on Cloudflare.

## Quick start

```sh
npm install
npm run dev        # http://localhost:4321
```

## Adding a recipe

Start a blank one:

```sh
npm run new -- "Chicken Tikka Masala"
```

That writes `src/content/recipes/chicken-tikka-masala.md` with every field and section stubbed out and `draft: true`. Drafts show on the dev server but not on the live site, so delete the `draft` line when it's ready. Fields left blank are ignored.

Or import one from a URL:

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
rating: 4                # optional, 1-5 stars; the recipe list shows highest first
tags: [Veggies, Beans, Soup]   # Chicken, Meat, Vegan Mains, Carbs, Beans, Lentils, Veggies, Salad are categories
effort: easy             # easy | medium | hard
prep_time: 15            # minutes
cook_time: 35            # minutes
servings: 6
servings_unit: bowls     # optional, defaults to "servings"
source_name: example.com
source_url: https://example.com/minestrone
image: https://example.com/minestrone.jpg
emoji: 🥣                # optional, shown when there's no image; defaults to the category's
draft: true              # optional, hides the recipe from the live site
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

Use the `## Ingredients`, `## Instructions` and `## Notes` headings exactly as written. The recipe page puts Ingredients and Instructions side by side on desktop and in tabs on mobile, and the recipe list searches the Ingredients section. `###` headings inside Ingredients become group labels.

### Categories

Categories are ordinary tags that the recipe list promotes to big buttons: Chicken, Meat, Vegan Mains, Carbs, Beans, Lentils, Veggies, Salad. A recipe shows under every category it's tagged with. The list and each category's emoji live in `CATEGORIES` in `src/lib/recipes.ts`.

### Needs Review

Recipes converted from the old database and anything brought in with `npm run import` are tagged `Needs Review`. Remove the tag once you've checked a recipe over. To find the ones left, filter by that tag at `/recipes` or run `grep -l "Needs Review" src/content/recipes/*`.

## Blog

`/recipes/blog` is a changelog of what got cooked each week. It's all one file, `src/content/blog.md`, newest week at the top:

```markdown
## Week of Dec 21, 2026

- [Air Fryer Tofu](/recipes/air-fryer-tofu), extra five spice
- Noodle bowl
  - Soba noodles
  - Bok choy
```

Bullets that are just a recipe link show up as recipe rows, like on `/recipes`, with anything after the link as a note. Any other bullet is a one-off meal, with its ingredients as sub-bullets; leave the outer bullet empty (`-`) to skip the title. Any other markdown works too.

## Commands

| Command                  | Does                                                   |
| :----------------------- | :----------------------------------------------------- |
| `npm run dev`            | Dev server at `localhost:4321` with live reload        |
| `npm run build`          | Builds the static site into `dist/`                    |
| `npm run preview`        | Serves `dist/` locally                                 |
| `npm run new -- "<title>"` | Creates a blank draft recipe file                    |
| `npm run import -- <url>`| Scrapes a recipe page into a new markdown file         |
| `npm run deploy`         | Builds and deploys to Cloudflare (needs `npx wrangler login`) |

## Project layout

```text
src/
  content/recipes/          the recipes
  content/blog.md           the blog
  content.config.ts         frontmatter schema
  pages/index.astro         welcome page
  pages/recipes/index.astro   recipe list: search, category buttons, filters
  pages/recipes/[slug].astro  recipe page
  pages/recipes/blog.astro  blog page
  pages/recipes/search.json.ts  data for the header search
  components/               RecipeRow, HeaderSearch, ThemeSwitcher
  layouts/Base.astro        site shell and theme bootstrapping
  lib/recipes.ts            collection helpers
  lib/rehype-recipe-sections.mjs  wraps each ## section so pages can lay them out
  styles/                   global CSS and themes (default, dark, halloween, web1, 1993)
scripts/
  new-recipe.mjs            blank recipe
  import-recipe.mjs         URL import
  lib/recipe-markdown.mjs   renders a recipe as markdown
public/
  manifest.json, sw.js      installable app and offline cache
```

## Deploying

See [docs/deploy.md](docs/deploy.md).

## License

The code is [MIT licensed](LICENSE). That doesn't cover the recipes in `src/content/recipes/` or the images: many are adapted from or link to other sites, and belong to their original authors.
