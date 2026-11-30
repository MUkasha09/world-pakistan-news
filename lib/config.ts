import type { Lang } from "./types";

// ---- Brand & social links: edit these ----
export const SITE = {
  name: { en: "World Pakistan News", ur: "ورلڈ پاکستان نیوز" },
  tagline: {
    en: "News from Pakistan and the world, in English and Urdu",
    ur: "پاکستان اور دنیا کی خبریں، اردو اور انگریزی میں",
  },
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61590177906155",
    tiktok: "https://www.tiktok.com/@wrld.pakistan.new",
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "", // add your profile URL (e.g. https://www.instagram.com/yourhandle)
  },
  timeZone: "Asia/Karachi",
};

export const CATEGORIES: { key: string; en: string; ur: string }[] = [
  { key: "pakistan", en: "Pakistan", ur: "پاکستان" },
  { key: "world", en: "World", ur: "دنیا" },
  { key: "politics", en: "Politics", ur: "سیاست" },
  { key: "business", en: "Business", ur: "کاروبار" },
  { key: "sport", en: "Sport", ur: "کھیل" },
  { key: "technology", en: "Technology", ur: "ٹیکنالوجی" },
  { key: "entertainment", en: "Entertainment", ur: "شوبز" },
  { key: "site", en: "From the newsroom", ur: "ادارے کی جانب سے" },
];

export const NAV_CATEGORIES = CATEGORIES.filter((c) => c.key !== "site");

export function categoryLabel(key: string, lang: Lang) {
  return CATEGORIES.find((c) => c.key === key)?.[lang] ?? key;
}

export const LANGS: Lang[] = ["en", "ur"];
export const isLang = (v: string): v is Lang => v === "en" || v === "ur";

export const T = {
  en: {
    home: "Home",
    latest: "Latest",
    breaking: "Breaking",
    topStory: "Top story",
    search: "Search",
    searchPlaceholder: "Search news",
    results: "results for",
    noResults: "No articles found.",
    noArticles: "No stories published yet.",
    readMore: "Read more",
    published: "Published",
    updated: "Updated",
    source: "Originally posted on our Facebook page",
    sourceExternal: "Source",
    follow: "Follow us",
    related: "More stories",
    switchLang: "اردو",
    rights: "All rights reserved.",
    about: "About us",
  },
  ur: {
    home: "صفحہ اول",
    latest: "تازہ ترین",
    breaking: "بریکنگ",
    topStory: "اہم خبر",
    search: "تلاش",
    searchPlaceholder: "خبریں تلاش کریں",
    results: "نتائج برائے",
    noResults: "کوئی خبر نہیں ملی۔",
    noArticles: "ابھی کوئی خبر شائع نہیں ہوئی۔",
    readMore: "مزید پڑھیں",
    published: "شائع شدہ",
    updated: "تازہ کاری",
    source: "یہ خبر پہلے ہمارے فیس بک پیج پر شائع ہوئی",
    sourceExternal: "ماخذ",
    follow: "ہمیں فالو کریں",
    related: "مزید خبریں",
    switchLang: "English",
    rights: "جملہ حقوق محفوظ ہیں۔",
    about: "ہمارے بارے میں",
  },
} as const;
