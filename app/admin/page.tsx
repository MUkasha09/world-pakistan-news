import Link from "next/link";
import { allArticles, blobConfigured, readStore } from "@/lib/store";
import { aiConfigured } from "@/lib/ai";
import { facebookConfigured } from "@/lib/facebook";
import { categoryLabel } from "@/lib/config";
import { timeAgo } from "@/lib/format";
import { deleteArticle, loadSuggestedDrafts, logout, runFacebookImport, setStatus } from "./actions";
import pack from "@/content/suggested-drafts.json";
import { Notices } from "@/components/admin/Notice";
import { ConfirmButton } from "@/components/admin/ConfirmButton";

export const dynamic = "force-dynamic";

export default async function Dashboard({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const articles = await allArticles();
  const store = await readStore();
  const storage = blobConfigured() ? "Vercel Blob" : process.env.VERCEL ? null : "Local disk (.data/)";
  const filter = sp.status;
  const shown = filter ? articles.filter((a) => a.status === filter) : articles;
  const drafts = articles.filter((a) => a.status === "draft").length;

  return (
    <>
      <Notices sp={sp} />
      <div className="grid2">
        <div className="panel">
          <h2>Setup status</h2>
          <ul className="status-list">
            <li>{storage ? "✅" : "❌"} Storage: {storage ?? "not connected. Saving is off until a Vercel Blob store is connected."}</li>
            <li>{aiConfigured() ? "✅" : "⚠️"} AI drafting: {aiConfigured() ? "on" : "off (set ANTHROPIC_API_KEY)"}</li>
            <li>
              {facebookConfigured() ? "✅" : "⚠️"} Facebook import: {facebookConfigured() ? "on" : "off (set FB_PAGE_ID and FB_PAGE_TOKEN)"}
              {store.lastFacebookImport && <> · last run {timeAgo(store.lastFacebookImport, "en")}</>}
            </li>
          </ul>
        </div>
        <div className="panel">
          <h2>Import from Facebook</h2>
          <form action={runFacebookImport} className="row">
            <label htmlFor="hours" style={{ margin: 0 }}>Posts from the last</label>
            <select id="hours" name="hours" defaultValue="2" style={{ width: 90 }}>
              <option value="2">2 hours</option><option value="6">6 hours</option><option value="24">24 hours</option><option value="72">3 days</option>
            </select>
            <button className="btn" disabled={!facebookConfigured() || !storage}>Import as drafts</button>
          </form>
          <p className="help">Each post becomes an AI-written <strong>draft</strong>. Nothing is published until you approve it.</p>
        </div>
      </div>

      <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
        <div className="row">
          <h1 style={{ margin: 0 }}>Articles</h1>
          <Link href="/admin">All ({articles.length})</Link>·
          <Link href="/admin?status=draft">Drafts ({drafts})</Link>·
          <Link href="/admin?status=published">Published ({articles.length - drafts})</Link>
        </div>
        <div className="row">
          {(() => {
            const fresh = pack.filter((p) => !articles.some((a) => a.id === p.id)).length;
            const photos = pack.filter((p) => articles.some((a) => a.id === p.id && (!a.image || a.image.startsWith("/images/stories/")) && a.image !== p.image)).length;
            if (!fresh && !photos) return null;
            const label = [fresh && `${fresh} new`, photos && `${photos} photo updates`].filter(Boolean).join(", ");
            return <form action={loadSuggestedDrafts}><button className="btn secondary">Load suggested drafts ({label})</button></form>;
          })()}
          <Link className="btn" href="/admin/draft">+ Draft from post</Link>
          <Link className="btn secondary" href="/admin/new">+ Write manually</Link>
          <form action={logout}><button className="btn secondary">Log out</button></form>
        </div>
      </div>

      <table>
        <thead>
          <tr><th>Title</th><th className="hide-sm">Section</th><th>Status</th><th className="hide-sm">Updated</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {shown.map((a) => (
            <tr key={a.id}>
              <td>
                <Link href={`/admin/edit/${a.id}`} className={a.lang === "ur" ? "ur" : ""} dir={a.lang === "ur" ? "rtl" : undefined}>
                  {a.title}
                </Link>
                <div className="help">
                  {a.lang.toUpperCase()} {a.aiDrafted && <span className="pill ai">AI draft</span>} {a.breaking && "· Breaking"} {a.featured && "· Top story"}
                </div>
              </td>
              <td className="hide-sm">{categoryLabel(a.category, "en")}</td>
              <td><span className={`pill ${a.status}`}>{a.status}</span></td>
              <td className="hide-sm">{timeAgo(a.updatedAt, "en")}</td>
              <td>
                <div className="row">
                  <Link className="btn small secondary" href={`/admin/edit/${a.id}`}>Edit</Link>
                  {a.status === "published" && (
                    <Link className="btn small secondary" href={`/${a.lang}/article/${a.slug}`} target="_blank">View</Link>
                  )}
                  <form action={setStatus}>
                    <input type="hidden" name="id" value={a.id} />
                    <input type="hidden" name="status" value={a.status === "published" ? "draft" : "published"} />
                    <button className="btn small">{a.status === "published" ? "Unpublish" : "Publish"}</button>
                  </form>
                  <form action={deleteArticle}>
                    <input type="hidden" name="id" value={a.id} />
                    <ConfirmButton className="btn small danger" message={`Delete "${a.title}"? This cannot be undone.`}>Delete</ConfirmButton>
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
