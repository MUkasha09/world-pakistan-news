import Link from "next/link";
import type { Article, Lang } from "@/lib/types";
import { categoryLabel, T } from "@/lib/config";
import { timeAgo } from "@/lib/format";

export function Thumb({ a }: { a: Article }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (a.image) return <img className="thumb" src={a.image} alt={a.imageCaption || ""} loading="lazy" />;
  return <div className="thumb-ph" aria-hidden>WPN</div>;
}

export function Meta({ a, lang }: { a: Article; lang: Lang }) {
  return (
    <div className="meta">
      {a.breaking && <span className="tag-breaking">{T[lang].breaking}</span>}
      <time dateTime={a.publishedAt}>{timeAgo(a.publishedAt, lang)}</time>
      <span className="cat">{categoryLabel(a.category, lang)}</span>
    </div>
  );
}

export function StoryCard({ a, lang, image = true, summary = true }: { a: Article; lang: Lang; image?: boolean; summary?: boolean }) {
  return (
    <Link href={`/${lang}/article/${a.slug}`} className="card">
      {image && <Thumb a={a} />}
      <h3>{a.title}</h3>
      {summary && a.summary && <p>{a.summary}</p>}
      <Meta a={a} lang={lang} />
    </Link>
  );
}
