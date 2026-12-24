// Usage: npm run new -- "Recipe Title"
// Writes src/content/recipes/<slug>.md with every frontmatter field and section stubbed out.
import { existsSync, writeFileSync } from 'node:fs';
import { slugify } from './lib/recipe-markdown.mjs';

const title = process.argv.slice(2).join(' ').trim();
if (!title) {
  console.error('Usage: npm run new -- "Recipe Title"');
  process.exit(1);
}

const path = `src/content/recipes/${slugify(title)}.md`;
if (existsSync(path)) {
  console.error(`${path} already exists.`);
  process.exit(1);
}

writeFileSync(path, `---
title: ${JSON.stringify(title)}
description:
rating:            # 1-5 stars, or leave blank
tags: []           # Chicken, Meat, Vegan Mains, Carbs, Beans, Lentils, Veggies, Salad are categories
effort:            # easy | medium | hard
prep_time:         # minutes
cook_time:         # minutes
servings:
source_name:
source_url:
emoji:             # shown on the home page when there's no image
draft: true        # remove once it's ready to show
---

## Ingredients

-

## Instructions

1.

## Notes

`);
console.log(`Wrote ${path}`);
