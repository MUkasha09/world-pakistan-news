import Link from "next/link";
import type { Article, Lang } from "@/lib/types";
import { Meta, Thumb } from "./StoryCard";

export function ListRow({ a, lang }: { a: Article; lang: Lang }) {
  return (
    <Link href={`/${lang}/article/${a.slug}`} className="list-row">
      <Thumb a={a} />
      <div className="card">
        <h3>{a.title}</h3>
        {a.summary && <p>{a.summary}</p>}
        <Meta a={a} lang={lang} />
      </div>
    </Link>
  );
}
