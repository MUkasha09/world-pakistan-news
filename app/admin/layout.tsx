import Link from "next/link";
import "./admin.css";

export const metadata = { title: "Newsroom admin", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;700&display=swap" />
      </head>
      <body>
        <div className="abar">
          <div className="in">
            <strong>WPN Newsroom</strong>
            <Link href="/admin">Articles</Link>
            <Link href="/admin/draft">Draft from post</Link>
            <Link href="/admin/new">New article</Link>
            <span className="grow" />
            <Link href="/en" target="_blank">View site ↗</Link>
          </div>
        </div>
        <div className="main">{children}</div>
      </body>
    </html>
  );
}
