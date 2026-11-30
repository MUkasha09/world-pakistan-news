// Renders plain-text article bodies safely (React escapes all text; no raw HTML).
export function ArticleBody({ body }: { body: string }) {
  const blocks = body
    .replace(/<!--[\s\S]*?-->/g, "")
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  return (
    <div className="article-body">
      {blocks.flatMap((b, i) => {
        if (b.startsWith("## ")) {
          // A subheading is only its first line; anything under it (no blank line between) is a paragraph.
          const [head, ...rest] = b.split("\n");
          const para = rest.join("\n").trim();
          return [<h2 key={`${i}h`}>{head.slice(3).trim()}</h2>, ...(para ? [<p key={`${i}p`}>{para}</p>] : [])];
        }
        if (b.startsWith("> ")) return [<blockquote key={i}>{b.replace(/^>\s?/gm, "")}</blockquote>];
        return [<p key={i}>{b}</p>];
      })}
    </div>
  );
}
