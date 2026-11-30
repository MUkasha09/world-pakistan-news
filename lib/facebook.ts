import "server-only";

export interface FbPost {
  id: string;
  message?: string;
  created_time: string;
  permalink_url?: string;
  full_picture?: string;
}

export function facebookConfigured() {
  return !!(process.env.FB_PAGE_ID && process.env.FB_PAGE_TOKEN);
}

/** Posts from your own Page via the Graph API (needs a Page access token with pages_read_engagement). */
export async function fetchRecentPosts(sinceIso: string): Promise<FbPost[]> {
  if (!facebookConfigured()) throw new Error("FB_PAGE_ID and FB_PAGE_TOKEN are not set.");
  const v = process.env.FB_GRAPH_VERSION || "v23.0";
  const url = new URL(`https://graph.facebook.com/${v}/${process.env.FB_PAGE_ID}/posts`);
  url.searchParams.set("fields", "id,message,created_time,permalink_url,full_picture");
  url.searchParams.set("since", String(Math.floor(new Date(sinceIso).getTime() / 1000)));
  url.searchParams.set("limit", "25");
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${process.env.FB_PAGE_TOKEN}` },
    cache: "no-store",
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`Facebook API error: ${json?.error?.message || res.status}`);
  return json.data as FbPost[];
}
