import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryLabel, isLang, SITE, T } from "@/lib/config";
import { fullDate } from "@/lib/format";
import { articleBySlug, publishedArticles } from "@/lib/store";
import { ArticleBody } from "@/components/ArticleBody";
import { StoryCard } from "@/components/StoryCard";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const a = await articleBySlug(lang, slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.summary,
    alternates: { canonical: `/${lang}/article/${a.slug}` },
    openGraph: {
      type: "article",
      title: a.title,
      description: a.summary,
      publishedTime: a.publishedAt,
      modifiedTime: a.updatedAt,
      images: a.image ? [a.image] : undefined,
    },
    twitter: { card: a.image ? "summary_large_image" : "summary", title: a.title, description: a.summary },
  };
}

export default async function ArticlePage({ params }: P) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const a = await articleBySlug(lang, slug);
  if (!a) notFound();
  const t = T[lang];
  const more = (await publishedArticles(lang)).filter((x) => x.id !== a.id).slice(0, 4);
  const url = `${SITE.url}/${lang}/article/${a.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: a.title,
    description: a.summary,
    datePublished: a.publishedAt,
    dateModified: a.updatedAt,
    inLanguage: lang,
    image: a.image ? [a.image.startsWith("http") ? a.image : SITE.url + a.image] : undefined,
    author: { "@type": "Organization", name: a.author },
    publisher: { "@type": "Organization", name: SITE.name.en },
    mainEntityOfPage: url,
  };

  return (
    <div className="wrap">
      <article className="article">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <Link href={`/${lang}/category/${a.category}`} className="meta">
          {a.breaking && <span className="tag-breaking">{t.breaking}</span>}
          <span style={{ color: "var(--brand)", fontWeight: 700 }}>{categoryLabel(a.category, lang)}</span>
        </Link>
        <h1>{a.title}</h1>
        <div className="byline">
          <span><strong>{a.author}</strong></span>
          <span>
            {t.published}: <time dateTime={a.publishedAt}>{fullDate(a.publishedAt, lang)}</time>
          </span>
        </div>
        {a.image && (
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.image} alt={a.imageCaption || ""} />
            {(a.imageCaption || a.imageCredit) && (
              <figcaption>
                {a.imageCaption}
                {a.imageCredit && (
                  <span className="credit">
                    {a.imageCaption ? " · " : ""}
                    {a.imageCreditUrl ? <a href={a.imageCreditUrl} target="_blank" rel="noopener">{a.imageCredit}</a> : a.imageCredit}
                  </span>
                )}
              </figcaption>
            )}
          </figure>
        )}
        {a.summary && <p className="standfirst">{a.summary}</p>}
        <ArticleBody body={a.body} />
        <div className="share">
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener">Facebook</a>
          <a href={`https://wa.me/?text=${encodeURIComponent(a.title + " " + url)}`} target="_blank" rel="noopener">WhatsApp</a>
          <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(a.title)}&url=${encodeURIComponent(url)}`} target="_blank" rel="noopener">X</a>
        </div>
        {a.sourceUrl && (
          <p className="source-note">
            {(() => {
              let host = "";
              try { host = new URL(a.sourceUrl).hostname.replace(/^www\./, ""); } catch {}
              const fb = /(^|\.)facebook\.com$|^fb\.watch$/.test(host);
              return <a href={a.sourceUrl} target="_blank" rel="noopener">{fb ? t.source : `${t.sourceExternal}: ${host}`}</a>;
            })()}
          </p>
        )}
      </article>
      {more.length > 0 && (
        <section className="section">
          <div className="section-head"><h2>{t.related}</h2></div>
          <div className="grid4">{more.map((m) => <StoryCard key={m.id} a={m} lang={lang} summary={false} />)}</div>
        </section>
      )}
    </div>
  );
}
