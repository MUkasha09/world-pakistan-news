import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { importFromFacebook } from "@/lib/importer";
import { facebookConfigured } from "@/lib/facebook";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

// Called by Vercel Cron (see vercel.json). Vercel sends: Authorization: Bearer $CRON_SECRET
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!facebookConfigured()) return NextResponse.json({ skipped: "Facebook not configured" });
  try {
    const result = await importFromFacebook();
    revalidatePath("/admin");
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
