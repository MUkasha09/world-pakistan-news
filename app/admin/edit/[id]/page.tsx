import { notFound } from "next/navigation";
import { articleById } from "@/lib/store";
import { ArticleForm } from "@/components/admin/ArticleForm";
import { Notices } from "@/components/admin/Notice";

export const dynamic = "force-dynamic";

export default async function EditArticle({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { id } = await params;
  const a = await articleById(id);
  if (!a) notFound();
  return (
    <>
      <h1>Edit article <span className={`pill ${a.status}`}>{a.status}</span> {a.aiDrafted && <span className="pill ai">AI draft</span>}</h1>
      <Notices sp={await searchParams} />
      <ArticleForm a={a} key={a.updatedAt} />
    </>
  );
}
