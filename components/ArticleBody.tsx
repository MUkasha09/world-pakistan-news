// Renders plain-text article bodies safely (React escapes all text; no raw HTML).
export function ArticleBody({ body }: { body: string }) {
  const blocks = body
    .replace(/<!--[\s\S]*?-->/g, "")
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  return (
    <div className="article-body">
      {blocks.map((b, i) => {
        if (b.startsWith("## ")) return <h2 key={i}>{b.slice(3)}</h2>;
        if (b.startsWith("> ")) return <blockquote key={i}>{b.replace(/^>\s?/gm, "")}</blockquote>;
        return <p key={i}>{b}</p>;
      })}
    </div>
  );
}
