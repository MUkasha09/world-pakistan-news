import { ArticleForm } from "@/components/admin/ArticleForm";
import { Notices } from "@/components/admin/Notice";

export default async function NewArticle({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  return (
    <>
      <h1>New article</h1>
      <Notices sp={await searchParams} />
      <ArticleForm />
    </>
  );
}
