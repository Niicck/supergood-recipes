import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const recipes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/recipes' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    category: z.string().optional(),
    tags: z.array(z.string()).default([]),
    effort: z.enum(['easy', 'medium', 'hard']).optional(),
    prep_time: z.number().optional(),
    cook_time: z.number().optional(),
    servings: z.number().optional(),
    servings_unit: z.string().default('servings'),
    source_name: z.string().optional(),
    source_url: z.string().optional(),
    image: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { recipes };
