import type { Article } from "@/lib/types";
import { CATEGORIES } from "@/lib/config";
import { saveArticle } from "@/app/admin/actions";

export function ArticleForm({ a }: { a?: Article }) {
  const ur = a?.lang === "ur";
  const dir = ur ? "rtl" : undefined;
  const editorNotes = a?.body.match(/<!--\s*EDITOR NOTES[^:]*:\s*([\s\S]*?)-->/)?.[1];
  return (
    <form action={saveArticle} className="panel">
      {a && <input type="hidden" name="id" value={a.id} />}
      {editorNotes && (
        <div className="notice warn">
          <strong>Verify before publishing:</strong> {editorNotes} <em>(This note is hidden from readers.)</em>
        </div>
      )}
      <div className="grid2">
        <div>
          <label htmlFor="lang">Language</label>
          <select id="lang" name="lang" defaultValue={a?.lang ?? "en"}>
            <option value="en">English</option>
            <option value="ur">اردو (Urdu)</option>
          </select>
        </div>
        <div>
          <label htmlFor="category">Section</label>
          <select id="category" name="category" defaultValue={a?.category ?? "pakistan"}>
            {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.en}</option>)}
          </select>
        </div>
      </div>

      <label htmlFor="title">Headline</label>
      <input id="title" type="text" name="title" defaultValue={a?.title} required dir={dir} className={ur ? "ur" : ""} />

      <label htmlFor="summary">Summary (shown under the headline)</label>
      <textarea id="summary" name="summary" defaultValue={a?.summary} style={{ minHeight: 70 }} dir={dir} className={ur ? "ur" : ""} />

      <label htmlFor="body">Article</label>
      <textarea id="body" name="body" className={`body ${ur ? "ur" : ""}`} defaultValue={a?.body} dir={dir} />
      <p className="help">Leave a blank line between paragraphs. Start a line with “## ” for a subheading, “&gt; ” for a pull quote.</p>

      <div className="grid2">
        <div>
          <label htmlFor="imageFile">Image upload</label>
          <input id="imageFile" type="file" name="imageFile" accept="image/*" />
          <label htmlFor="image">…or image URL</label>
          <input id="image" type="text" name="image" defaultValue={a?.image} placeholder="https://… or /media/…" />
          {a?.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={a.image} alt="" style={{ maxWidth: 240, marginTop: 8 }} />
          )}
        </div>
        <div>
          <label htmlFor="imageCaption">Image caption / credit</label>
          <input id="imageCaption" type="text" name="imageCaption" defaultValue={a?.imageCaption} dir={dir} />
          <label htmlFor="imageCredit">Photo credit (required for Wikimedia/CC photos)</label>
          <input id="imageCredit" type="text" name="imageCredit" defaultValue={a?.imageCredit} placeholder="Author / Wikimedia Commons, CC BY-SA 4.0" />
          <label htmlFor="imageCreditUrl">Credit link</label>
          <input id="imageCreditUrl" type="url" name="imageCreditUrl" defaultValue={a?.imageCreditUrl} />
          <label htmlFor="sourceUrl">Source URL (Facebook post or news source)</label>
          <input id="sourceUrl" type="url" name="sourceUrl" defaultValue={a?.sourceUrl} />
          <label htmlFor="author">Byline</label>
          <input id="author" type="text" name="author" defaultValue={a?.author ?? "World Pakistan News"} />
        </div>
      </div>

      <div className="checks">
        <label><input type="checkbox" name="breaking" defaultChecked={a?.breaking} /> Breaking (shows in red ticker)</label>
        <label><input type="checkbox" name="featured" defaultChecked={a?.featured} /> Top story on homepage</label>
      </div>

      <div className="row" style={{ marginTop: 20 }}>
        <button className="btn" name="intent" value="publish">{a?.status === "published" ? "Update published article" : "Publish"}</button>
        <button className="btn secondary" name="intent" value="draft">{a?.status === "published" ? "Unpublish & save as draft" : "Save draft"}</button>
        {a?.status === "published" && <a href={`/${a.lang}/article/${a.slug}`} target="_blank">View on site ↗</a>}
      </div>
    </form>
  );
}
