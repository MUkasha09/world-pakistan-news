import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { CATEGORIES } from "./config";
import type { Lang } from "./types";

const Draft = z.object({
  title: z.string(),
  summary: z.string(),
  body: z.string(),
  category: z.enum(CATEGORIES.map((c) => c.key) as [string, ...string[]]),
  needs_more_info: z.boolean(),
  editor_notes: z.string(),
});
export type AiDraft = z.infer<typeof Draft>;

const SYSTEM = `You are a sub-editor at World Pakistan News, a bilingual (English/Urdu) news website.
You turn a short social media post from the outlet's own Facebook page into a draft news article for a human editor to check.

Hard rules - accuracy matters more than length:
- Use ONLY facts stated in the post and the editor's notes. Never add names, numbers, dates, places, quotes, causes or reactions that are not there.
- Do not present rumours or claims as confirmed. If the post makes an unverified claim, attribute it ("according to...", "reports say").
- If the post is too thin for a full article, write a short article (2-4 paragraphs) and set needs_more_info to true. A short accurate article is correct; padding is a failure.
- Neutral, BBC-style news tone. No opinion, no sensationalism, no emojis, no hashtags.
- In editor_notes, list (in English) every claim the editor must verify before publishing, and anything that seemed unclear.

Format:
- title: clear headline, under 90 characters.
- summary: one or two sentences.
- body: paragraphs separated by a blank line. You may use "## " for a subheading. No other markdown.
- Write title, summary and body in the requested language. Urdu must be natural, standard Urdu in Urdu script.`;

export function aiConfigured() {
  return !!process.env.ANTHROPIC_API_KEY;
}

export async function draftArticle(input: { post: string; context?: string; lang: Lang }): Promise<AiDraft> {
  if (!aiConfigured()) throw new Error("ANTHROPIC_API_KEY is not set, so AI drafting is off. Add it in Vercel project settings.");
  const client = new Anthropic();
  const language = input.lang === "ur" ? "Urdu" : "English";
  const res = await client.beta.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: betaZodOutputFormat(Draft) },
    system: SYSTEM,
    messages: [
      {
        role: "user",
        content: `Write the article in ${language}.\n\n<post>\n${input.post}\n</post>${
          input.context ? `\n\n<editor_notes>\n${input.context}\n</editor_notes>` : ""
        }`,
      },
    ],
  });
  if (res.stop_reason === "refusal") throw new Error("The AI declined to draft this post. Write it manually.");
  if (!res.parsed_output) throw new Error("The AI returned an unreadable draft. Try again.");
  return res.parsed_output;
}
