import { readMedia } from "@/lib/store";

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const media = await readMedia(path.join("/"));
  if (!media) return new Response("Not found", { status: 404 });
  return new Response(media.body as BodyInit, {
    headers: { "Content-Type": media.type, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
