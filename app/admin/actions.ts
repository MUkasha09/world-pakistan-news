"use server";

import { cookies } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSessionToken, passwordMatches, SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { mutateStore, saveMedia } from "@/lib/store";
import { draftArticle } from "@/lib/ai";
import { importFromFacebook, makeSlug } from "@/lib/importer";
import { newId } from "@/lib/format";
import { isLang } from "@/lib/config";
import type { Article } from "@/lib/types";

async function requireAdmin() {
  const ok = await verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value);
  if (!ok) redirect("/admin/login");
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const fail = (path: string, msg: string): never => redirect(`${path}${path.includes("?") ? "&" : "?"}error=${encodeURIComponent(msg)}`);

function refreshSite() {
  revalidatePath("/", "layout");
}

export async function login(form: FormData) {
  if (!process.env.ADMIN_PASSWORD) fail("/admin/login", "ADMIN_PASSWORD is not set on the server.");
  if (!passwordMatches(str(form, "password"))) fail("/admin/login", "Wrong password.");
  const { token, maxAge } = await createSessionToken();
  (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge, path: "/" });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

async function imageFromForm(form: FormData): Promise<string | undefined> {
  const file = form.get("imageFile");
  if (file instanceof File && file.size > 0) {
    if (!file.type.startsWith("image/")) throw new Error("Uploaded file is not an image.");
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    return saveMedia(`${newId()}.${ext}`, file);
  }
  return str(form, "image") || undefined;
}

export async function saveArticle(form: FormData) {
  await requireAdmin();
  const id = str(form, "id");
  const back = id ? `/admin/edit/${id}` : "/admin/new";
  const lang = str(form, "lang");
  const title = str(form, "title");
  if (!isLang(lang)) fail(back, "Pick a language.");
  if (!title) fail(back, "Title is required.");
  const intent = str(form, "intent"); // "draft" | "publish"
  let image: string | undefined;
  try {
    image = await imageFromForm(form);
  } catch (e) {
    fail(back, (e as Error).message);
  }
  const now = new Date().toISOString();
  let savedId = id;
  try {
    await mutateStore((d) => {
      const existing = id ? d.articles.find((a) => a.id === id) : undefined;
      const status = intent === "publish" ? "published" : "draft";
      const fields = {
        lang: lang as Article["lang"],
        title,
        summary: str(form, "summary"),
        body: String(form.get("body") ?? ""),
        category: str(form, "category") || "pakistan",
        image,
        imageCaption: str(form, "imageCaption") || undefined,
        imageCredit: str(form, "imageCredit") || undefined,
        imageCreditUrl: str(form, "imageCreditUrl") || undefined,
        sourceUrl: str(form, "sourceUrl") || undefined,
        breaking: form.get("breaking") === "on",
        featured: form.get("featured") === "on",
        author: str(form, "author") || "World Pakistan News",
        status: status as Article["status"],
        updatedAt: now,
      };
      if (fields.featured) d.articles.forEach((a) => { if (a.lang === fields.lang) a.featured = false; });
      if (existing) {
        const firstPublish = status === "published" && !existing.publishedAt;
        Object.assign(existing, fields, firstPublish ? { publishedAt: now } : {});
        if (existing.slug === existing.id || existing.slug.startsWith("seed-")) existing.slug = makeSlug(title, existing.id);
      } else {
        savedId = newId();
        d.articles.push({
          ...fields,
          id: savedId,
          slug: makeSlug(title, savedId),
          aiDrafted: false,
          createdAt: now,
          publishedAt: status === "published" ? now : undefined,
        });
      }
    });
  } catch (e) {
    fail(back, (e as Error).message);
  }
  refreshSite();
  redirect(`/admin/edit/${savedId}?saved=${intent === "publish" ? "published" : "draft"}`);
}

export async function setStatus(form: FormData) {
  await requireAdmin();
  const id = str(form, "id");
  const status = str(form, "status") === "published" ? "published" : "draft";
  try {
    await mutateStore((d) => {
      const a = d.articles.find((x) => x.id === id);
      if (!a) return;
      a.status = status;
      a.updatedAt = new Date().toISOString();
      if (status === "published" && !a.publishedAt) a.publishedAt = a.updatedAt;
    });
  } catch (e) {
    fail("/admin", (e as Error).message);
  }
  refreshSite();
  redirect("/admin");
}

export async function deleteArticle(form: FormData) {
  await requireAdmin();
  const id = str(form, "id");
  try {
    await mutateStore((d) => {
      d.articles = d.articles.filter((a) => a.id !== id);
    });
  } catch (e) {
    fail("/admin", (e as Error).message);
  }
  refreshSite();
  redirect("/admin?msg=Deleted");
}

export async function draftFromPost(form: FormData) {
  await requireAdmin();
  const post = str(form, "post");
  const lang = str(form, "lang");
  if (post.length < 20) fail("/admin/draft", "Paste the full post text (at least a sentence).");
  if (!isLang(lang)) fail("/admin/draft", "Pick a language.");
  let id = "";
  try {
    const image = await imageFromForm(form);
    const d = await draftArticle({ post, context: str(form, "context"), lang: lang as Article["lang"] });
    const now = new Date().toISOString();
    id = newId();
    const article: Article = {
      id,
      slug: makeSlug(d.title, id),
      lang: lang as Article["lang"],
      title: d.title,
      summary: d.summary,
      body: d.body,
      category: d.category,
      image,
      sourceUrl: str(form, "sourceUrl") || undefined,
      status: "draft",
      breaking: false,
      featured: false,
      author: "World Pakistan News",
      aiDrafted: true,
      createdAt: now,
      updatedAt: now,
    };
    const notes = [d.needs_more_info ? "The post was thin: the draft is short on purpose. Add facts you have confirmed." : "", d.editor_notes]
      .filter(Boolean)
      .join(" ");
    await mutateStore((s) => {
      s.articles.push(article);
    });
    redirect(`/admin/edit/${id}?notes=${encodeURIComponent(notes)}`);
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/draft", (e as Error).message);
  }
}

export async function runFacebookImport(form: FormData) {
  await requireAdmin();
  const hours = Number(str(form, "hours")) || 2;
  try {
    const r = await importFromFacebook({ hoursBack: hours });
    const msg = `Facebook: ${r.fetched} posts found, ${r.created} new drafts, ${r.skipped} already imported.` + (r.errors.length ? ` Errors: ${r.errors.join("; ")}` : "");
    revalidatePath("/admin");
    redirect(`/admin?msg=${encodeURIComponent(msg)}`);
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin", (e as Error).message);
  }
}

/** Load the bundled, source-checked article pack (content/suggested-drafts.json) as DRAFTS. Skips ones already loaded. */
export async function loadSuggestedDrafts() {
  await requireAdmin();
  const { default: pack } = await import("@/content/suggested-drafts.json");
  let added = 0;
  let upgraded = 0;
  try {
    await mutateStore((d) => {
      const now = new Date().toISOString();
      for (const p of pack as Array<Pick<Article, "id" | "slug" | "lang" | "category" | "title" | "summary" | "body" | "sourceUrl" | "image" | "imageCaption" | "imageCredit" | "imageCreditUrl"> & { featured?: boolean }>) {
        const existing = d.articles.find((a) => a.id === p.id);
        if (existing) {
          // Upgrade images we supplied earlier (none, or one of our generated cards) to the pack's current image.
          // Never touch an image the editor uploaded or linked themselves.
          const ours = !existing.image || existing.image.startsWith("/images/stories/");
          if (ours && p.image && existing.image !== p.image) {
            existing.image = p.image;
            existing.imageCaption = p.imageCaption;
            existing.imageCredit = p.imageCredit;
            existing.imageCreditUrl = p.imageCreditUrl;
            existing.updatedAt = now;
            upgraded++;
          }
          continue;
        }
        d.articles.push({
          ...p,
          status: "draft",
          breaking: false,
          featured: !!p.featured,
          author: p.category === "sport" ? "World Pakistan News Sports Desk" : "World Pakistan News",
          aiDrafted: true,
          createdAt: now,
          updatedAt: now,
        });
        added++;
      }
    });
  } catch (e) {
    fail("/admin", (e as Error).message);
  }
  revalidatePath("/admin");
  const parts = [added && `${added} new drafts loaded`, upgraded && `${upgraded} existing articles got real photos`].filter(Boolean);
  redirect(`/admin?status=draft&msg=${encodeURIComponent(parts.length ? `${parts.join(", ")}. Read each one before publishing.` : "Everything was already loaded.")}`);
}
