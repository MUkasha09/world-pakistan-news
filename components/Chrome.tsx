import Link from "next/link";
import type { Article, Lang } from "@/lib/types";
import { NAV_CATEGORIES, SITE, T } from "@/lib/config";

export function Logo({ lang }: { lang: Lang }) {
  return (
    <Link href={`/${lang}`} className="logo" aria-label={SITE.name[lang]}>
      <span className="logo-mark">WPN</span>
      <span>{SITE.name[lang]}</span>
    </Link>
  );
}

export function Header({ lang }: { lang: Lang }) {
  const other = lang === "en" ? "ur" : "en";
  return (
    <header>
      <div className="masthead">
        <div className="wrap">
          <Logo lang={lang} />
          <div className="mast-tools">
            <form action={`/${lang}/search`} role="search">
              <input name="q" placeholder={T[lang].searchPlaceholder} aria-label={T[lang].search} />
              <button type="submit">{T[lang].search}</button>
            </form>
            <Link className="langswitch" href={`/${other}`} hrefLang={other} lang={other}>
              {T[lang].switchLang}
            </Link>
          </div>
        </div>
      </div>
      <nav className="nav" aria-label="Sections">
        <div className="wrap">
          <ul>
            <li><Link href={`/${lang}`}>{T[lang].home}</Link></li>
            {NAV_CATEGORIES.map((c) => (
              <li key={c.key}><Link href={`/${lang}/category/${c.key}`}>{c[lang]}</Link></li>
            ))}
            <li><Link href={`/${lang}/search`}>{T[lang].search}</Link></li>
          </ul>
        </div>
      </nav>
    </header>
  );
}

export function Ticker({ items, lang }: { items: Article[]; lang: Lang }) {
  if (!items.length) return null;
  const list = [...items, ...items]; // duplicated for a seamless loop
  return (
    <div className="ticker" role="region" aria-label={T[lang].breaking}>
      <div className="wrap">
        <span className="ticker-label">{T[lang].breaking}</span>
        <div className="ticker-track">
          <div className="ticker-items">
            {list.map((a, i) => (
              <Link key={i} href={`/${lang}/article/${a.slug}`} aria-hidden={i >= items.length || undefined} tabIndex={i >= items.length ? -1 : undefined}>
                {a.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Footer({ lang }: { lang: Lang }) {
  const s = SITE.social;
  return (
    <footer className="footer">
      <div className="wrap">
        <Logo lang={lang} />
        <nav aria-label="Sections">
          {NAV_CATEGORIES.map((c) => (
            <Link key={c.key} href={`/${lang}/category/${c.key}`}>{c[lang]}</Link>
          ))}
          <Link href={`/${lang}/category/site`}>{T[lang].about}</Link>
        </nav>
        <nav aria-label={T[lang].follow}>
          <strong>{T[lang].follow}:</strong>
          <a href={s.facebook} target="_blank" rel="noopener">Facebook</a>
          <a href={s.tiktok} target="_blank" rel="noopener">TikTok</a>
          {s.instagram && <a href={s.instagram} target="_blank" rel="noopener">Instagram</a>}
        </nav>
        <small>© {new Date().getFullYear()} {SITE.name[lang]}. {T[lang].rights}</small>
      </div>
    </footer>
  );
}
