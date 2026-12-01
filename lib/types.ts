export type Lang = "en" | "ur";
export type Status = "draft" | "published";

export interface Article {
  id: string;
  slug: string;
  lang: Lang;
  title: string;
  summary: string;
  body: string; // paragraphs separated by blank lines; "## " = subheading, "> " = quote
  category: string; // category key, see lib/config.ts
  image?: string; // URL (e.g. /media/xyz.jpg or external)
  imageCaption?: string;
  imageCredit?: string; // e.g. "Jane Doe / Wikimedia Commons, CC BY-SA 4.0"
  imageCreditUrl?: string; // link to the source/licence page
  sourceUrl?: string; // original Facebook post, if any
  sourcePostId?: string;
  status: Status;
  breaking: boolean;
  featured: boolean;
  author: string;
  aiDrafted: boolean;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface StoreData {
  articles: Article[];
  importedPostIds: string[];
  lastFacebookImport?: string;
}
