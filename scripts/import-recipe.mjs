// Usage: npm run import -- <url>
// Scrapes a recipe page's JSON-LD and writes it to src/content/recipes/<slug>.md, tagged "Needs Review".
import { existsSync, writeFileSync } from 'node:fs';
import { slugify, toMarkdown } from './lib/recipe-markdown.mjs';

function parseDuration(iso) {
  const m = iso?.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
  if (!m) return null;
  return parseInt(m[1] ?? '0') * 60 + parseInt(m[2] ?? '0') || null;
}

function parseInstructions(raw) {
  if (!raw) return [];
  if (typeof raw === 'string') return raw.split(/\n+/).map(s => s.trim()).filter(Boolean);
  if (!Array.isArray(raw)) return [];
  return raw.flatMap(item => {
    if (typeof item === 'string') return [item];
    if (item['@type'] === 'HowToSection') return parseInstructions(item.itemListElement);
    return [item.text ?? ''];
  }).map(s => s.trim()).filter(Boolean);
}

function extractImage(raw) {
  const first = Array.isArray(raw) ? raw[0] : raw;
  return typeof first === 'string' ? first : first?.url ?? null;
}

function findRecipeJsonLd(html) {
  const re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  for (const match of html.matchAll(re)) {
    let parsed;
    try {
      parsed = JSON.parse(match[1]);
    } catch {
      continue;
    }
    const items = Array.isArray(parsed) ? parsed : parsed['@graph'] ?? [parsed];
    for (const item of items) {
      const types = [item['@type']].flat();
      if (types.includes('Recipe')) return item;
    }
  }
  return null;
}

// Entities sites leave in JSON-LD strings.
function decode(text) {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, '').trim();
}

const url = process.argv[2];
if (!url) {
  console.error('Usage: npm run import -- <url>');
  process.exit(1);
}

const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; recipe-importer/1.0)' } });
if (!response.ok) {
  console.error(`Fetch failed: ${response.status} ${response.statusText}`);
  process.exit(1);
}

const ld = findRecipeJsonLd(await response.text());
if (!ld?.name) {
  console.error('No Recipe JSON-LD found on that page.');
  process.exit(1);
}

const title = decode(ld.name);
const path = `src/content/recipes/${slugify(title)}.md`;
if (existsSync(path)) {
  console.error(`${path} already exists.`);
  process.exit(1);
}

const servings = [ld.recipeYield].flat()[0]?.toString().match(/\d+/)?.[0];

writeFileSync(path, toMarkdown({
  title,
  description: ld.description ? decode(ld.description) : null,
  tags: ['Needs Review'],
  prep_time: parseDuration(ld.prepTime),
  cook_time: parseDuration(ld.cookTime),
  servings: servings ? parseInt(servings) : null,
  source_name: new URL(url).hostname.replace(/^www\./, ''),
  source_url: url,
  image: extractImage(ld.image),
  ingredients: (ld.recipeIngredient ?? []).map(text => ({ text: decode(text) })),
  instructions: parseInstructions(ld.recipeInstructions).map(decode),
}));
console.log(`Wrote ${path}`);
