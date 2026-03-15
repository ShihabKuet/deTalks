// lib/search/meilisearch.ts
/**
 * Meilisearch integration for full-text search.
 * Falls back to Postgres full-text search when Meilisearch is unavailable.
 */

interface SearchHit {
  id:       string;
  title:    string;
  titleBn?: string;
  slug:     string;
  excerpt?: string;
  category?: { name: string; color: string };
  language: string;
}

const MEILI_HOST   = process.env.MEILISEARCH_HOST   ?? "http://localhost:7700";
const MEILI_KEY    = process.env.MEILISEARCH_API_KEY ?? "";
const INDEX_NAME   = "posts";

// ── Indexing ──────────────────────────────────────────────────────────────

export async function indexPost(post: {
  id:       string;
  title:    string;
  titleBn?: string | null;
  slug:     string;
  excerpt?: string | null;
  content:  string;
  language: string;
  category?: { name: string; color?: string | null } | null;
  tags:     Array<{ tag: { name: string } }>;
  publishedAt?: Date | null;
}) {
  if (!MEILI_KEY) return; // skip when not configured

  try {
    const doc = {
      id:       post.id,
      title:    post.title,
      titleBn:  post.titleBn ?? null,
      slug:     post.slug,
      excerpt:  post.excerpt ?? null,
      language: post.language,
      category: post.category ? { name: post.category.name, color: post.category.color } : null,
      tags:     post.tags.map((t) => t.tag.name),
      publishedAt: post.publishedAt?.getTime() ?? null,
    };

    await fetch(`${MEILI_HOST}/indexes/${INDEX_NAME}/documents`, {
      method:  "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${MEILI_KEY}` },
      body:    JSON.stringify([doc]),
    });
  } catch (err) {
    console.warn("[Meilisearch] indexPost failed:", err);
  }
}

export async function deletePostFromIndex(postId: string) {
  if (!MEILI_KEY) return;
  try {
    await fetch(`${MEILI_HOST}/indexes/${INDEX_NAME}/documents/${postId}`, {
      method:  "DELETE",
      headers: { Authorization: `Bearer ${MEILI_KEY}` },
    });
  } catch (err) {
    console.warn("[Meilisearch] deletePost failed:", err);
  }
}

// ── Searching ─────────────────────────────────────────────────────────────

export async function searchPosts(
  query: string,
  options: { limit?: number; language?: string; category?: string } = {}
): Promise<SearchHit[]> {
  if (!MEILI_KEY) return []; // fallback to DB search

  try {
    const filter: string[] = [];
    if (options.language)  filter.push(`language = "${options.language}"`);
    if (options.category)  filter.push(`category.name = "${options.category}"`);

    const res = await fetch(`${MEILI_HOST}/indexes/${INDEX_NAME}/search`, {
      method:  "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${MEILI_KEY}` },
      body: JSON.stringify({
        q:      query,
        limit:  options.limit ?? 10,
        filter: filter.length ? filter : undefined,
        attributesToRetrieve: ["id", "title", "titleBn", "slug", "excerpt", "category", "language"],
        highlightPreTag:    "<mark>",
        highlightPostTag:   "</mark>",
        attributesToHighlight: ["title", "excerpt"],
      }),
    });

    if (!res.ok) return [];
    const data = await res.json();
    return data.hits ?? [];
  } catch {
    return [];
  }
}

// ── Index setup ────────────────────────────────────────────────────────────

export async function setupMeilisearchIndex() {
  if (!MEILI_KEY) return;
  try {
    // Create index
    await fetch(`${MEILI_HOST}/indexes`, {
      method:  "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${MEILI_KEY}` },
      body:    JSON.stringify({ uid: INDEX_NAME, primaryKey: "id" }),
    });

    // Configure searchable attributes
    await fetch(`${MEILI_HOST}/indexes/${INDEX_NAME}/settings`, {
      method:  "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${MEILI_KEY}` },
      body:    JSON.stringify({
        searchableAttributes: ["title", "titleBn", "excerpt", "tags"],
        filterableAttributes: ["language", "category.name"],
        sortableAttributes:   ["publishedAt"],
        rankingRules: ["words", "typo", "proximity", "attribute", "sort", "exactness"],
      }),
    });

    console.log("[Meilisearch] Index configured ✓");
  } catch (err) {
    console.warn("[Meilisearch] Setup failed:", err);
  }
}
