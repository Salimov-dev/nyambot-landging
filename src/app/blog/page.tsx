import Image from "next/image";
import Link from "next/link";
import { LandingPageShell } from "@/components/landing-page/landing-page-shell";
import { createPageMetadata } from "@/config/seo.config";
import { BRAND_CONFIG } from "@/config/brand.config";
import {
  BLOG_PATH,
  blogPostPath,
  formatBlogDate,
  listBlogPosts,
} from "@/lib/blog/blog.data";
import { typograph } from "@/lib/typography/typograph";
import { BlogMetrics } from "@/lib/blog/blog-metrics";
import styles from "./blog.module.css";

const COPY = {
  heading: "Блог Нямбота",
  title: "Блог Нямбота — заказы и доставка для ресторанов",
  description:
    "Практические разборы для кафе и ресторанов: заказы в MAX и Телеграм, кассы, QR-меню, своя доставка и возвращение гостей.",
} as const;

export const dynamic = "force-dynamic";

export const metadata = createPageMetadata({
  title: COPY.title,
  description: COPY.description,
  path: BLOG_PATH,
});

export default async function BlogPage() {
  const articles = await listBlogPosts();
  const schema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": new URL(BLOG_PATH, BRAND_CONFIG.siteUrl).href,
    name: COPY.heading,
    description: COPY.description,
    inLanguage: "ru-RU",
    blogPost: articles.map((article) => ({
      "@type": "BlogPosting",
      headline: article.title,
      url: new URL(blogPostPath(article.slug), BRAND_CONFIG.siteUrl).href,
      datePublished: article.editorialDate,
      dateModified: article.updatedAt,
    })),
  };
  return (
    <LandingPageShell lang="ru" frameClassName={styles.frame}>
      <main className={styles.main} data-analytics-section="article-list">
        <BlogMetrics />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
        <h1>{COPY.heading}</h1>
        <p className={styles.lead}>{typograph(COPY.description)}</p>
        <div className={styles.grid}>
          {articles.map((article) => (
            <Link
              className={styles.card}
              key={article.slug}
              href={blogPostPath(article.slug)}
            >
              {article.cover ? (
                <Image
                  unoptimized
                  src={article.cover}
                  alt=""
                  width={660}
                  height={372}
                />
              ) : null}
              <div className={styles.cardBody}>
                <time className={styles.date} dateTime={article.editorialDate}>
                  {formatBlogDate(article.editorialDate)}
                </time>
                <h2>{typograph(article.title)}</h2>
                <p>{typograph(article.summary)}</p>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </LandingPageShell>
  );
}
