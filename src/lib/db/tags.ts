import type { Tag } from '../types';

export async function getAllTags(db: D1Database): Promise<Tag[]> {
  const { results } = await db
    .prepare('SELECT id, name, slug FROM tags ORDER BY name ASC')
    .all<Tag>();
  return results;
}

export async function getTagBySlug(db: D1Database, slug: string): Promise<Tag | null> {
  return db.prepare('SELECT id, name, slug FROM tags WHERE slug = ?').bind(slug).first<Tag>();
}

export async function createTag(db: D1Database, name: string): Promise<Tag> {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();

  await db.prepare('INSERT OR IGNORE INTO tags (name, slug) VALUES (?, ?)').bind(name, slug).run();
  return (await db
    .prepare('SELECT id, name, slug FROM tags WHERE slug = ?')
    .bind(slug)
    .first<Tag>())!;
}
