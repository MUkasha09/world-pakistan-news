# World Pakistan News

Bilingual (English + Urdu) news website with a newsroom admin panel, AI-assisted drafting, and Facebook Page import.

- **Public site:** `/en` and `/ur` (Urdu is right-to-left with Nastaliq font). Homepage with top story, breaking ticker, sections; article pages with share buttons and Google News markup; section pages; search; sitemap.
- **Admin:** `/admin` (password login). Write/edit/publish/unpublish/delete articles, upload images, mark Breaking / Top story.
- **Draft from post:** paste a Facebook/TikTok caption + what the reel shows, and the AI writes a draft. It never auto-publishes.
- **Facebook import:** with a Page token, pulls new posts (default: previous 2 hours) and turns each into a draft. Runs daily by cron and on demand from the admin page.

## Deploy on Vercel (about 5 minutes)

1. Put this folder in a GitHub repository (or run `npx vercel` inside it).
2. On vercel.com: **Add New… → Project → import the repo**. Framework: Next.js (auto-detected).
3. Before the first deploy, add Environment Variables: `ADMIN_PASSWORD`, `SESSION_SECRET` (see `.env.example`).
4. Deploy. Then **Storage → Create → Blob → Access: Private → connect to this project**. Redeploy.
   Without a Blob store, the site shows starter content but admin cannot save.
5. Set `NEXT_PUBLIC_SITE_URL` to your live URL and redeploy (used for sharing links and the sitemap).
6. Optional: add `ANTHROPIC_API_KEY` for AI drafting; `FB_PAGE_ID`, `FB_PAGE_TOKEN`, `CRON_SECRET` for Facebook import.

## Run locally

```
npm install
ADMIN_PASSWORD=test123 npm run dev
```
Local data is saved in `.data/`.

## Where to change things
- Site name, social links, sections, UI text: `lib/config.ts`
- Colours and layout: `app/globals.css`
- AI drafting rules: `lib/ai.ts` (the prompt forbids inventing facts; keep it that way)

## Limits to know
- Storage is a single JSON file in Vercel Blob. That suits one newsroom team and a few thousand articles. Move to Postgres when you outgrow it.
- Facebook image URLs from imported posts expire after a while. Re-upload important images in the editor.
- Vercel Hobby plan allows the cron once per day; use the "Import as drafts" button for more frequent imports.
