import { notFound } from "next/navigation";
import { isLang, T } from "@/lib/config";
import { publishedArticles } from "@/lib/store";
import { ListRow } from "@/components/ListRow";

export const dynamic = "force-dynamic";
export const metadata = { title: "Search", robots: { index: false } };

export default async function SearchPage({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ q?: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const q = ((await searchParams).q || "").trim();
  const t = T[lang];
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const results = terms.length
    ? (await publishedArticles(lang)).filter((a) => {
        const hay = `${a.title} ${a.summary} ${a.body}`.toLowerCase();
        return terms.every((w) => hay.includes(w));
      })
    : [];
  return (
    <div className="wrap">
      <h1 className="page-title">{t.search}</h1>
      <form className="search-big" role="search">
        <input name="q" defaultValue={q} placeholder={t.searchPlaceholder} aria-label={t.search} autoFocus />
        <button type="submit">{t.search}</button>
      </form>
      {q && <p>{results.length} {t.results} “{q}”</p>}
      {q && !results.length && <p className="empty">{t.noResults}</p>}
      {results.map((a) => <ListRow key={a.id} a={a} lang={lang} />)}
    </div>
  );
}
