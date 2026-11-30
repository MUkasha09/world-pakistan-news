import "server-only";
import { draftArticle } from "./ai";
import { fetchRecentPosts } from "./facebook";
import { newId, slugify } from "./format";
import { mutateStore, readStore } from "./store";
import type { Article, Lang } from "./types";

const URDU_SCRIPT = /[؀-ۿ]/;
export const detectLang = (text: string): Lang =>
  (text.match(/[؀-ۿ]/g)?.length ?? 0) > text.length * 0.2 || URDU_SCRIPT.test(text.slice(0, 40)) ? "ur" : "en";

export function makeSlug(title: string, id: string) {
  const s = slugify(title);
  return s ? `${s}-${id.slice(-5)}` : id;
}

export interface ImportResult {
  fetched: number;
  created: number;
  skipped: number;
  errors: string[];
}

/** Pull new posts from the Page and turn each into a DRAFT article. Nothing is auto-published. */
export async function importFromFacebook(opts: { hoursBack?: number } = {}): Promise<ImportResult> {
  const store = await readStore();
  const since =
    opts.hoursBack != null
      ? new Date(Date.now() - opts.hoursBack * 3600_000).toISOString()
      : store.lastFacebookImport
        ? new Date(new Date(store.lastFacebookImport).getTime() - 10 * 60_000).toISOString()
        : new Date(Date.now() - 2 * 3600_000).toISOString(); // first run: previous 2 hours

  const posts = await fetchRecentPosts(since);
  const result: ImportResult = { fetched: posts.length, created: 0, skipped: 0, errors: [] };
  const drafts: Article[] = [];

  for (const p of posts) {
    if (store.importedPostIds.includes(p.id)) {
      result.skipped++;
      continue;
    }
    const now = new Date().toISOString();
    const id = newId();
    const text = (p.message || "").trim();
    const lang = detectLang(text);
    const baseArticle = {
      id,
      lang,
      image: p.full_picture,
      sourceUrl: p.permalink_url,
      sourcePostId: p.id,
      status: "draft" as const,
      breaking: false,
      featured: false,
      author: "World Pakistan News",
      createdAt: now,
      updatedAt: now,
    };
    if (text.length < 20) {
      // Reels/photos with no caption: nothing to write from. Leave a stub for the editor.
      drafts.push({
        ...baseArticle,
        slug: id,
        title: "[Needs details] Post with no caption",
        summary: "",
        body: "This post had no text. Watch the original and write the story by hand.",
        category: "pakistan",
        aiDrafted: false,
      });
      continue;
    }
    try {
      const d = await draftArticle({ post: text, lang });
      drafts.push({
        ...baseArticle,
        slug: makeSlug(d.title, id),
        title: d.title,
        summary: d.summary,
        body: d.body + (d.editor_notes ? `\n\n<!-- EDITOR NOTES (remove before publishing): ${d.editor_notes} -->` : ""),
        category: d.category,
        aiDrafted: true,
      });
    } catch (e) {
      result.errors.push(`${p.id}: ${(e as Error).message}`);
    }
  }

  await mutateStore((d) => {
    for (const a of drafts) {
      if (a.sourcePostId && d.importedPostIds.includes(a.sourcePostId)) continue;
      d.articles.push(a);
      if (a.sourcePostId) d.importedPostIds.push(a.sourcePostId);
      result.created++;
    }
    d.lastFacebookImport = new Date().toISOString();
  });
  return result;
}
