import "server-only";
import { cache } from "react";
import { promises as fs } from "fs";
import path from "path";
import { get, put } from "@vercel/blob";
import type { Article, Lang, StoreData } from "./types";
import { SEED_ARTICLES } from "./seed";

/*
 * Storage backend:
 *  - On Vercel with a Blob store connected (BLOB_STORE_ID or BLOB_READ_WRITE_TOKEN set): a private JSON file in Blob.
 *  - Locally: .data/store.json on disk.
 * One JSON document is plenty for a newsroom with a few thousand articles and one editor team.
 * Move to Postgres when you have many concurrent editors.
 */
// Newer Blob stores connect via OIDC (BLOB_STORE_ID); older ones via a read-write token.
export const blobConfigured = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const useBlob = blobConfigured;
const LOCAL_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = "data/store.json";

const empty = (): StoreData => ({ articles: SEED_ARTICLES, importedPostIds: [] });

async function readRaw(): Promise<StoreData> {
  if (useBlob()) {
    const res = await get(STORE_PATH, { access: "private", useCache: false });
    if (!res || !res.stream) return empty();
    return JSON.parse(await new Response(res.stream).text());
  }
  if (process.env.VERCEL) return empty(); // no writable storage configured: serve starter content
  try {
    return JSON.parse(await fs.readFile(path.join(LOCAL_DIR, "store.json"), "utf8"));
  } catch {
    return empty();
  }
}

export const readStore = cache(readRaw);

async function writeStore(data: StoreData) {
  const json = JSON.stringify(data);
  if (useBlob()) {
    await put(STORE_PATH, json, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 60,
    });
    return;
  }
  if (process.env.VERCEL) {
    throw new Error("No storage connected. Connect a Vercel Blob store to this project to save articles.");
  }
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  await fs.writeFile(path.join(LOCAL_DIR, "store.json"), json);
}

/** Read fresh (uncached), apply a change, write back. */
export async function mutateStore<T>(fn: (d: StoreData) => T): Promise<T> {
  const data = await readRaw();
  const result = fn(data);
  await writeStore(data);
  return result;
}

// ---------- queries ----------
const byNewest = (a: Article, b: Article) =>
  (b.publishedAt || b.createdAt).localeCompare(a.publishedAt || a.createdAt);

export async function publishedArticles(lang: Lang): Promise<Article[]> {
  const { articles } = await readStore();
  return articles.filter((a) => a.lang === lang && a.status === "published").sort(byNewest);
}

export async function allArticles(): Promise<Article[]> {
  const { articles } = await readStore();
  return [...articles].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function articleBySlug(lang: Lang, slug: string) {
  const { articles } = await readStore();
  return articles.find((a) => a.lang === lang && a.slug === decodeURIComponent(slug) && a.status === "published");
}

export async function articleById(id: string) {
  const { articles } = await readStore();
  return articles.find((a) => a.id === id);
}

// ---------- media ----------
export async function saveMedia(name: string, file: File): Promise<string> {
  const safe = name.replace(/[^a-zA-Z0-9._-]/g, "_");
  if (useBlob()) {
    await put(`media/${safe}`, file, { access: "private", addRandomSuffix: false, contentType: file.type });
  } else {
    if (process.env.VERCEL) throw new Error("No storage connected for image uploads.");
    await fs.mkdir(path.join(LOCAL_DIR, "media"), { recursive: true });
    await fs.writeFile(path.join(LOCAL_DIR, "media", safe), Buffer.from(await file.arrayBuffer()));
  }
  return `/media/${safe}`;
}

export async function readMedia(name: string): Promise<{ body: ReadableStream | Buffer; type: string } | null> {
  const safe = name.replace(/[^a-zA-Z0-9._-]/g, "_");
  if (useBlob()) {
    const res = await get(`media/${safe}`, { access: "private" });
    if (!res || !res.stream) return null;
    return { body: res.stream, type: res.blob.contentType || "application/octet-stream" };
  }
  try {
    const buf = await fs.readFile(path.join(LOCAL_DIR, "media", safe));
    const ext = safe.split(".").pop()?.toLowerCase();
    const type = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : ext === "gif" ? "image/gif" : "image/jpeg";
    return { body: buf, type };
  } catch {
    return null;
  }
}
