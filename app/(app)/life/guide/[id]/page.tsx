import { notFound } from "next/navigation";
import { ArticleView } from "@/components/guide/ArticleView";
import { ARTICLES } from "@/lib/guide/articles";

export default async function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = ARTICLES.find((a) => a.id === id);
  if (!article) notFound();
  return <ArticleView article={article} />;
}
