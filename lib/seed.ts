import type { Article } from "./types";

// Starter content: these describe the site itself, not news events.
// Delete or unpublish them from /admin once real articles are in.
const now = "2026-11-30T12:00:00.000Z"; // fixed launch date, so starter pages never look like breaking news
const base = {
  category: "site",
  status: "published" as const,
  breaking: false,
  featured: false,
  author: "World Pakistan News",
  aiDrafted: false,
  createdAt: now,
  updatedAt: now,
  publishedAt: now,
};

export const SEED_ARTICLES: Article[] = [
  {
    ...base,
    id: "seed-en-welcome",
    slug: "welcome-to-world-pakistan-news",
    lang: "en",
    featured: true,
    title: "Welcome to World Pakistan News",
    summary: "Our Facebook newsroom now has a home on the web, with full stories in English and Urdu.",
    body: `World Pakistan News started as a Facebook page sharing fast updates from Pakistan and around the world. This website is where those updates become full stories you can read, search and share.

## What you will find here
Every story on this site is published in English or Urdu, organised by section: Pakistan, World, Politics, Business, Sport, Technology and Entertainment.

## Where the stories come from
Stories begin as posts and reels on our social pages. Our editors expand them into articles, and nothing is published until a person has checked it.

> Follow us on Facebook and TikTok for the fastest updates.`,
  },
  {
    ...base,
    id: "seed-en-standards",
    slug: "our-editorial-standards",
    lang: "en",
    title: "Our editorial standards",
    summary: "How we decide what to publish, how we handle corrections, and how we use technology in the newsroom.",
    body: `We publish facts we can stand behind. If a detail is not confirmed, we say so or we leave it out.

## Corrections
When we get something wrong, we fix it and note the change at the end of the article.

## Use of AI tools
We sometimes use AI software to help turn a short social post into a first draft. Every draft is read, checked and edited by a member of our team before it is published. The software is never allowed to add quotes, numbers or names that are not in our original reporting.`,
  },
  {
    ...base,
    id: "seed-ur-welcome",
    slug: "khush-amdeed",
    lang: "ur",
    featured: true,
    title: "ورلڈ پاکستان نیوز میں خوش آمدید",
    summary: "ہمارا فیس بک نیوز روم اب ویب سائٹ پر بھی موجود ہے، جہاں اردو اور انگریزی میں مکمل خبریں پڑھی جا سکتی ہیں۔",
    body: `ورلڈ پاکستان نیوز کا آغاز ایک فیس بک پیج کے طور پر ہوا جہاں پاکستان اور دنیا بھر سے تازہ ترین خبریں شیئر کی جاتی تھیں۔ یہ ویب سائٹ وہ جگہ ہے جہاں یہ خبریں مکمل مضامین کی شکل میں پڑھی، تلاش اور شیئر کی جا سکتی ہیں۔

## یہاں کیا ملے گا
اس ویب سائٹ پر ہر خبر اردو یا انگریزی میں شائع کی جاتی ہے اور پاکستان، دنیا، سیاست، کاروبار، کھیل، ٹیکنالوجی اور شوبز کے حصوں میں ترتیب دی گئی ہے۔

## خبریں کہاں سے آتی ہیں
خبریں ہمارے سوشل میڈیا پیجز پر پوسٹس اور ریلز کی صورت میں شروع ہوتی ہیں۔ ہمارے ایڈیٹرز انہیں مکمل مضمون بناتے ہیں، اور کوئی بھی خبر جانچ کے بغیر شائع نہیں ہوتی۔

> تازہ ترین خبروں کے لیے ہمیں فیس بک اور ٹک ٹاک پر فالو کریں۔`,
  },
  {
    ...base,
    id: "seed-ur-standards",
    slug: "idarati-usool",
    lang: "ur",
    title: "ہمارے ادارتی اصول",
    summary: "ہم کیا شائع کرتے ہیں، غلطیوں کی درستگی کیسے کرتے ہیں، اور نیوز روم میں ٹیکنالوجی کا استعمال کیسے ہوتا ہے۔",
    body: `ہم صرف وہی حقائق شائع کرتے ہیں جن کی ہم ذمہ داری لے سکیں۔ اگر کوئی بات تصدیق شدہ نہ ہو تو ہم واضح طور پر بتاتے ہیں یا اسے شامل نہیں کرتے۔

## درستگی
اگر ہم سے کوئی غلطی ہو جائے تو ہم اسے درست کرتے ہیں اور مضمون کے آخر میں اس تبدیلی کا ذکر کرتے ہیں۔

## مصنوعی ذہانت کا استعمال
بعض اوقات ہم مختصر سوشل میڈیا پوسٹ سے ابتدائی مسودہ بنانے کے لیے اے آئی سافٹ ویئر کی مدد لیتے ہیں۔ ہر مسودہ شائع ہونے سے پہلے ہماری ٹیم کا رکن پڑھتا، جانچتا اور درست کرتا ہے۔`,
  },
];
