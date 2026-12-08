import type { RecipeInput, Ingredient, Instruction } from './types';

interface JsonLdRecipe {
  '@type': string | string[];
  name?: string;
  description?: string;
  recipeIngredient?: string[];
  recipeInstructions?: unknown;
  prepTime?: string;
  cookTime?: string;
  recipeYield?: string | string[];
  image?: string | string[] | { url: string } | { url: string }[];
}

interface HowToStep {
  '@type': string;
  text?: string;
  itemListElement?: HowToStep[];
}

function parseDuration(iso: string | undefined): number | null {
  if (!iso) return null;
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
  if (!m) return null;
  return (parseInt(m[1] ?? '0') * 60) + parseInt(m[2] ?? '0');
}

function parseIngredient(raw: string): Ingredient {
  const trimmed = raw.trim();
  // Match: optional amount (number/fraction/unicode), optional unit word, remainder
  const m = trimmed.match(
    /^([\d¼-¾⅐-⅞]+(?:[\/\s]\d+)?(?:\.\d+)?)?\s*([a-zA-Z]+\.?)?\s+(.+)/
  );
  if (m && m[3]) {
    return {
      amount: m[1]?.trim() || null,
      unit: m[2]?.trim() || null,
      ingredient: m[3].trim(),
    };
  }
  return { amount: null, unit: null, ingredient: trimmed };
}

function parseInstructions(raw: unknown): Instruction[] {
  if (!raw) return [];
  if (typeof raw === 'string') {
    return raw
      .split(/\n+/)
      .map(s => s.trim())
      .filter(Boolean)
      .map((text, i) => ({ step: i + 1, text }));
  }
  if (!Array.isArray(raw)) return [];

  const steps: Instruction[] = [];
  let stepNum = 1;

  function addStep(text: string) {
    if (text.trim()) steps.push({ step: stepNum++, text: text.trim() });
  }

  for (const item of raw as (string | HowToStep)[]) {
    if (typeof item === 'string') {
      addStep(item);
    } else if (item['@type'] === 'HowToStep') {
      addStep(item.text ?? '');
    } else if (item['@type'] === 'HowToSection' && Array.isArray(item.itemListElement)) {
      for (const sub of item.itemListElement) {
        addStep(sub.text ?? '');
      }
    }
  }

  return steps;
}

function extractJsonLd(html: string): JsonLdRecipe | null {
  const re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;

  while ((match = re.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(match[1]) as Record<string, unknown>;
      const items: Record<string, unknown>[] = Array.isArray(parsed)
        ? (parsed as Record<string, unknown>[])
        : parsed['@graph']
        ? (parsed['@graph'] as Record<string, unknown>[])
        : [parsed];

      for (const item of items) {
        const type = Array.isArray(item['@type']) ? item['@type'] : [item['@type']];
        if (type.includes('Recipe')) return item as unknown as JsonLdRecipe;
      }
    } catch {
      // malformed JSON-LD, keep scanning
    }
  }
  return null;
}

function extractImage(raw: JsonLdRecipe['image']): string | null {
  if (!raw) return null;
  if (typeof raw === 'string') return raw;
  if (Array.isArray(raw)) {
    const first = raw[0];
    return typeof first === 'string' ? first : (first as { url: string }).url ?? null;
  }
  return (raw as { url: string }).url ?? null;
}

export async function scrapeRecipe(url: string): Promise<Partial<RecipeInput> | null> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; recipe-importer/1.0; +https://recipes.supergood.site)',
      },
    });
  } catch {
    return null;
  }

  if (!response.ok) return null;

  const html = await response.text();
  const ld = extractJsonLd(html);
  if (!ld) return null;

  const servingsRaw = Array.isArray(ld.recipeYield) ? ld.recipeYield[0] : ld.recipeYield;
  const servingsMatch = servingsRaw?.match(/\d+/);
  const hostname = new URL(url).hostname.replace(/^www\./, '');

  return {
    title: ld.name ?? '',
    description: ld.description ?? null,
    ingredients: (ld.recipeIngredient ?? []).map(parseIngredient),
    instructions: parseInstructions(ld.recipeInstructions),
    prep_time: parseDuration(ld.prepTime),
    cook_time: parseDuration(ld.cookTime),
    servings: servingsMatch ? parseInt(servingsMatch[0]) : 1,
    image_url: extractImage(ld.image),
    source_url: url,
    source_name: hostname,
  };
}
