// Renders a recipe as a markdown file for src/content/recipes.

export function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Plain YAML scalars where safe, so the frontmatter stays easy to hand-edit.
function yamlValue(value) {
  if (typeof value !== 'string') return String(value);
  const plain =
    /^[A-Za-z][^:#\n"'[\]{},&*!|>%@`]*$/.test(value) &&
    !/\s$/.test(value) &&
    !/^(true|false|yes|no|on|off|null)$/i.test(value);
  return plain ? value : JSON.stringify(value);
}

function frontmatter(fields) {
  const lines = ['---'];
  for (const [key, value] of Object.entries(fields)) {
    if (value === null || value === undefined) continue;
    if (Array.isArray(value)) {
      if (value.length) lines.push(`${key}: [${value.map(yamlValue).join(', ')}]`);
    } else {
      lines.push(`${key}: ${yamlValue(value)}`);
    }
  }
  lines.push('---');
  return lines.join('\n');
}

/**
 * @param {object} recipe
 * @param {{ text: string, group?: string | null }[]} recipe.ingredients
 * @param {string[]} recipe.instructions
 * @param {string | null} [recipe.notes]
 */
export function toMarkdown(recipe) {
  const parts = [
    frontmatter({
      title: recipe.title,
      description: recipe.description,
      tags: recipe.tags,
      effort: recipe.effort,
      prep_time: recipe.prep_time,
      cook_time: recipe.cook_time,
      servings: recipe.servings,
      servings_unit: recipe.servings_unit,
      source_name: recipe.source_name,
      source_url: recipe.source_url,
      image: recipe.image,
      emoji: recipe.emoji,
      rating: recipe.rating,
      draft: recipe.draft || null,
    }),
  ];

  if (recipe.ingredients.length) {
    const lines = ['## Ingredients', ''];
    let group = null;
    for (const { text, group: next = null } of recipe.ingredients) {
      if (next && next !== group) {
        if (lines.at(-1) !== '') lines.push('');
        lines.push(`### ${next}`, '');
      }
      group = next;
      lines.push(`- ${text}`);
    }
    parts.push(lines.join('\n'));
  }

  if (recipe.instructions.length) {
    const steps = recipe.instructions.map(
      (text, i) => `${i + 1}. ${text.trim().replace(/\n+/g, '\n   ')}`
    );
    parts.push(['## Instructions', '', ...steps].join('\n'));
  }

  if (recipe.notes?.trim()) {
    parts.push(`## Notes\n\n${recipe.notes.trim()}`);
  }

  return parts.join('\n\n') + '\n';
}
