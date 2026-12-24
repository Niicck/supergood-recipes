import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// A key left blank in frontmatter (`description:`) parses as null; treat it as unset.
const blank = <T extends z.ZodType>(schema: T) => schema.nullish().transform(v => v ?? undefined);

const recipes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/recipes' }),
  schema: z.object({
    title: z.string(),
    description: blank(z.string()),
    tags: z.array(z.string()).nullish().transform(v => v ?? []),
    effort: blank(z.enum(['easy', 'medium', 'hard'])),
    prep_time: blank(z.number()),
    cook_time: blank(z.number()),
    servings: blank(z.number()),
    servings_unit: z.string().nullish().transform(v => v ?? 'servings'),
    source_name: blank(z.string()),
    source_url: blank(z.string()),
    image: blank(z.string()),
    emoji: blank(z.string()),
    rating: blank(z.number().int().min(1).max(5)),
    draft: z.boolean().nullish().transform(v => v ?? false),
  }),
});

export const collections = { recipes };
