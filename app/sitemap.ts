import type { MetadataRoute } from "next";
import { SITE } from "@/lib/config";
import { publishedArticles } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [en, ur] = await Promise.all([publishedArticles("en"), publishedArticles("ur")]);
  return [
    { url: `${SITE.url}/en`, changeFrequency: "hourly", priority: 1 },
    { url: `${SITE.url}/ur`, changeFrequency: "hourly", priority: 1 },
    ...[...en, ...ur].map((a) => ({
      url: `${SITE.url}/${a.lang}/article/${a.slug}`,
      lastModified: a.updatedAt,
    })),
  ];
}
