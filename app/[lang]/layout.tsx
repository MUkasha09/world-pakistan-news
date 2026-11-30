import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { isLang, SITE } from "@/lib/config";
import { Footer, Header } from "@/components/Chrome";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "en";
  return {
    metadataBase: new URL(SITE.url),
    title: { default: SITE.name[l], template: `%s | ${SITE.name[l]}` },
    description: SITE.tagline[l],
    alternates: { languages: { en: "/en", ur: "/ur" } },
    openGraph: { siteName: SITE.name[l], type: "website", locale: l === "ur" ? "ur_PK" : "en_GB" },
  };
}

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} dir={lang === "ur" ? "rtl" : "ltr"}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href={
            lang === "ur"
              ? "https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;600;700&display=swap"
              : "https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap"
          }
        />
      </head>
      <body>
        <Header lang={lang} />
        <main>{children}</main>
        <Footer lang={lang} />
      </body>
    </html>
  );
}
