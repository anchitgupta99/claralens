import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/docs/ComingSoon";
import { articleBySlug, docSlugs, DOC_CATEGORIES } from "@/lib/data/docs";

export function generateStaticParams() {
  return docSlugs().map((slug) => ({ slug: [slug] }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const article = articleBySlug(slug.join("/"));
  return {
    title: article
      ? `${article.title} — Claralens Docs`
      : "Documentation — Claralens",
  };
}

export default async function DocArticlePage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const article = articleBySlug(slug.join("/"));

  // Introduction is served at /docs, not here; unknown slugs 404.
  if (!article || article.slug === "introduction") notFound();

  const category = DOC_CATEGORIES.find((c) =>
    c.articles.some((a) => a.slug === article.slug),
  );

  // Every article besides Introduction is currently a stub.
  return <ComingSoon category={category?.title ?? ""} title={article.title} />;
}
