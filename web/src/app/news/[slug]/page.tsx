import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SEED_CMS_ARTICLES } from "@/data/seedEnterprise";
import { newsArticleJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { ArticleReader } from "./ArticleReader";

export function generateStaticParams() {
  return SEED_CMS_ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = SEED_CMS_ARTICLES.find((a) => a.slug === slug);
  if (!article) return { title: "Article not found" };
  return {
    title: article.title.en,
    description: article.excerpt.en,
    openGraph: { images: [article.featured_image_url] },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = SEED_CMS_ARTICLES.find((a) => a.slug === slug);
  if (!article) notFound();

  return (
    <>
      <JsonLd
        data={newsArticleJsonLd({
          title: article.title.en,
          description: article.excerpt.en,
          slug: article.slug,
          image: article.featured_image_url,
          published: article.published_at ?? article.updated_at,
        })}
      />
      <ArticleReader fallbackArticle={article} />
    </>
  );
}
