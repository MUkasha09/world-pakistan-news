import { aiConfigured } from "@/lib/ai";
import { draftFromPost } from "../actions";
import { Notices } from "@/components/admin/Notice";
import { SubmitButton } from "@/components/admin/SubmitButton";

export default async function DraftFromPost({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const on = aiConfigured();
  return (
    <>
      <h1>Draft an article from a post</h1>
      <Notices sp={await searchParams} />
      {!on && <div className="notice warn">AI drafting is off: set <code>ANTHROPIC_API_KEY</code> in the Vercel project. You can still <a href="/admin/new">write articles manually</a>.</div>}
      <form action={draftFromPost} className="panel">
        <label htmlFor="post">Post text (caption from Facebook/TikTok, in any language)</label>
        <textarea id="post" name="post" required style={{ minHeight: 160 }} />
        <label htmlFor="context">What the reel shows or says (optional, but needed for video posts)</label>
        <textarea id="context" name="context" style={{ minHeight: 90 }} placeholder="Who, what, where, when. Only facts you have confirmed." />
        <div className="grid2">
          <div>
            <label htmlFor="lang">Write the article in</label>
            <select id="lang" name="lang" defaultValue="ur">
              <option value="ur">اردو (Urdu)</option>
              <option value="en">English</option>
            </select>
          </div>
          <div>
            <label htmlFor="sourceUrl">Original post URL (optional)</label>
            <input id="sourceUrl" type="url" name="sourceUrl" />
          </div>
        </div>
        <label htmlFor="imageFile">Image (optional, e.g. a screenshot from the reel)</label>
        <input id="imageFile" type="file" name="imageFile" accept="image/*" />
        <p className="help">The AI only uses facts in the text above. You will review and edit the draft before anything is published.</p>
        <SubmitButton disabled={!on} pendingText="Writing draft… (up to a minute)">Write draft</SubmitButton>
      </form>
    </>
  );
}
