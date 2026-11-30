import { SITE } from "./config";
import type { Lang } from "./types";

export function timeAgo(iso: string | undefined, lang: Lang): string {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.round(diff / 60000);
  const rtf = new Intl.RelativeTimeFormat(lang === "ur" ? "ur-PK" : "en-GB", { numeric: "auto" });
  if (m < 60) return rtf.format(-Math.max(m, 1), "minute");
  const h = Math.round(m / 60);
  if (h < 24) return rtf.format(-h, "hour");
  return fullDate(iso, lang);
}

export function fullDate(iso: string | undefined, lang: Lang): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat(lang === "ur" ? "ur-PK" : "en-GB", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: SITE.timeZone,
  }).format(new Date(iso));
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 70)
    .replace(/-$/, "");
}

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
