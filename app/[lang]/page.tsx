import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, NAV_CATEGORIES, T } from "@/lib/config";
import { publishedArticles } from "@/lib/store";
import { Meta, StoryCard, Thumb } from "@/components/StoryCard";
import { Ticker } from "@/components/Chrome";

export const dynamic = "force-dynamic";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const all = await publishedArticles(lang);
  const t = T[lang];

  if (!all.length) return <div className="wrap empty">{t.noArticles}</div>;

  const lead = all.find((a) => a.featured) ?? all[0];
  const rest = all.filter((a) => a.id !== lead.id);
  const side = rest.slice(0, 4);
  const latest = rest.slice(4, 12);
  const breaking = all.filter((a) => a.breaking).slice(0, 6);

  return (
    <>
      <Ticker items={breaking} lang={lang} />
      <div className="wrap">
        <section className="top" aria-label={t.topStory}>
          <Link href={`/${lang}/article/${lead.slug}`} className="card lead">
            <Thumb a={lead} />
            <h2>{lead.title}</h2>
            {lead.summary && <p>{lead.summary}</p>}
            <Meta a={lead} lang={lang} />
          </Link>
          <div className="side-list">
            {side.map((a) => (
              <StoryCard key={a.id} a={a} lang={lang} image={false} />
            ))}
          </div>
        </section>

        {latest.length > 0 && (
          <section className="section">
            <div className="section-head"><h2>{t.latest}</h2></div>
            <div className="grid4">
              {latest.map((a) => <StoryCard key={a.id} a={a} lang={lang} summary={false} />)}
            </div>
          </section>
        )}

        {NAV_CATEGORIES.map((c) => {
          const items = all.filter((a) => a.category === c.key).slice(0, 4);
          if (!items.length) return null;
          return (
            <section className="section" key={c.key}>
              <div className="section-head">
                <h2>{c[lang]}</h2>
                <Link href={`/${lang}/category/${c.key}`}>{t.readMore}</Link>
              </div>
              <div className="grid4">
                {items.map((a) => <StoryCard key={a.id} a={a} lang={lang} summary={false} />)}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
