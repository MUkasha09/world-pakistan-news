import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES, categoryLabel, isLang, T } from "@/lib/config";
import { publishedArticles } from "@/lib/store";
import { ListRow } from "@/components/ListRow";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ lang: string; cat: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, cat } = await params;
  return isLang(lang) ? { title: categoryLabel(cat, lang) } : {};
}

export default async function CategoryPage({ params }: P) {
  const { lang, cat } = await params;
  if (!isLang(lang) || !CATEGORIES.some((c) => c.key === cat)) notFound();
  const items = (await publishedArticles(lang)).filter((a) => a.category === cat);
  return (
    <div className="wrap">
      <h1 className="page-title">{categoryLabel(cat, lang)}</h1>
      {items.length ? items.map((a) => <ListRow key={a.id} a={a} lang={lang} />) : <p className="empty">{T[lang].noArticles}</p>}
    </div>
  );
}
