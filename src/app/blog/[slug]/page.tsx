import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { LandingPageShell } from "@/components/landing-page/landing-page-shell";
import { ShortsSection } from "@/components/sections/shorts/shorts-section";
import { isShortId } from "@/components/sections/shorts/shorts-section.config";
import { BRAND_CONFIG } from "@/config/brand.config";
import { MaxIcon } from "@/components/ui/messenger-icons/max-icon";
import { TelegramIcon } from "@/components/ui/messenger-icons/telegram-icon";
import { ANNUAL_PRICING_PLAN } from "@/config/pricing.config";
import { LINKS } from "@/config/links.config";
import { createPageMetadata } from "@/config/seo.config";
import {
  BLOG_PATH,
  blogPostPath,
  formatBlogDate,
  getBlogPost,
  listBlogPosts,
} from "@/lib/blog/blog.data";
import { typograph } from "@/lib/typography/typograph";
import { relatedPosts } from "@/lib/blog/related";
import { BlogAction, BlogMetrics } from "@/lib/blog/blog-metrics";
import { landingLaunchHref, landingPageSlug } from "@/config/metrika";
import styles from "../blog.module.css";

type Props = { params: Promise<{ slug: string }> };

const COPY = {
  published: "Выпуск",
  try: "Собери заказ как гость ресторана",
  video: "Выбор блюд и оформление заказа в мини-приложении",
  max: "Демо в MAX",
  telegram: "Демо в Телеграм",
  rate: `От ${ANNUAL_PRICING_PLAN.pricePerMonth.toLocaleString("ru-RU")} ₽ в месяц за точку при оплате за год`,
  terms: "Без процента с заказа. Модули оплачиваются отдельно.",
  updated: "Обновлено",
  back: "Все статьи",
  demo: "Открыть демо Нямбота",
  launch: "Оставить заявку на подключение",
  related: "Ещё по теме",
} as const;

const ARTICLE_DEMOS: Partial<
  Record<string, { anchor: string; label: string }>
> = {
  "mini-prilozhenie-iiko": {
    anchor: LINKS.anchors.integrations,
    label: "Посмотреть работу с iiko",
  },
  "mini-prilozhenie-rkeeper": {
    anchor: LINKS.anchors.integrations,
    label: "Посмотреть работу с r-keeper",
  },
  "zakaz-so-stola-po-qr": {
    anchor: LINKS.anchors.hall,
    label: "Посмотреть заказ со стола",
  },
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getBlogPost(slug);
  if (!article) notFound();
  const base = createPageMetadata({
    title: `${article.title} — Нямбот`,
    description: article.summary,
    path: blogPostPath(slug),
  });
  return {
    ...base,
    twitter: {
      ...base.twitter,
      ...(article.cover
        ? {
            images: [
              { url: article.cover, alt: article.coverAlt ?? article.title },
            ],
          }
        : {}),
    },
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      ...(article.cover
        ? {
            images: [
              { url: article.cover, alt: article.coverAlt ?? article.title },
            ],
          }
        : {}),
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const [article, articles] = await Promise.all([
    getBlogPost(slug),
    listBlogPosts(),
  ]);
  if (!article) notFound();
  const [intro, ...paragraphs] = article.markdown.split(/\r?\n\r?\n/);
  const [first, ...remaining] = article.shortIds.filter(isShortId);
  const demo = ARTICLE_DEMOS[article.slug];
  const related = relatedPosts(article, articles);
  const url = new URL(blogPostPath(slug), BRAND_CONFIG.siteUrl).href;
  const publisher = {
    "@type": "Organization",
    name: BRAND_CONFIG.name,
    url: BRAND_CONFIG.siteUrl,
  };
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.summary,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    inLanguage: "ru-RU",
    isPartOf: {
      "@type": "Blog",
      "@id": new URL(BLOG_PATH, BRAND_CONFIG.siteUrl).href,
    },
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: publisher,
    publisher,
    ...(article.cover
      ? { image: new URL(article.cover, BRAND_CONFIG.siteUrl).href }
      : {}),
  };
  return (
    <LandingPageShell lang="ru" frameClassName={styles.articleFrame}>
      <main className={`${styles.main} ${styles.narrow}`}>
        <Link className={styles.back} href={BLOG_PATH}>
          {COPY.back}
        </Link>
        <article data-analytics-section="article">
          <p className={styles.date}>
            {COPY.published}{" "}
            <time dateTime={article.editorialDate}>
              {formatBlogDate(article.editorialDate)}
            </time>
            {article.updatedAt.slice(0, 10) !== article.editorialDate ? (
              <>
                {" · "}
                {COPY.updated}{" "}
                <time dateTime={article.updatedAt}>
                  {formatBlogDate(article.updatedAt)}
                </time>
              </>
            ) : null}
          </p>
          <h1>{typograph(article.title)}</h1>
          <div className={styles.body}>
            <ReactMarkdown skipHtml remarkPlugins={[remarkGfm]}>
              {intro}
            </ReactMarkdown>
          </div>
          <aside
            className={styles.tryDemo}
            data-analytics-section="article-demo"
          >
            <div>
              <strong>{COPY.try}</strong>
              <div className={styles.actions}>
                <BlogAction
                  article={slug}
                  goal="blog_demo_click"
                  messenger="click_max_demo"
                  href={LINKS.demo.fromLanding.max}
                >
                  <MaxIcon size={18} />
                  {COPY.max}
                </BlogAction>
                <BlogAction
                  article={slug}
                  goal="blog_demo_click"
                  messenger="click_tg_bot"
                  href={LINKS.demo.fromLanding.telegram}
                >
                  <TelegramIcon size={18} />
                  {COPY.telegram}
                </BlogAction>
              </div>
              <Link href={`/${LINKS.anchors.pricing}`}>{COPY.rate}</Link>
              <p>{COPY.terms}</p>
            </div>
            <video
              aria-label={COPY.video}
              controls
              muted
              playsInline
              preload="none"
              src="/videos/home/hero/order-flow.mp4"
              poster="/videos/home/hero/order-flow-poster.jpg"
            />
          </aside>
          <div className={styles.body}>
            <ReactMarkdown
              skipHtml
              remarkPlugins={[remarkGfm]}
              components={{
                img: ({ src, alt }) =>
                  typeof src === "string" && src ? (
                    <Image
                      unoptimized
                      src={src}
                      alt={alt ?? ""}
                      width={1100}
                      height={900}
                    />
                  ) : null,
              }}
            >
              {paragraphs.join("\n\n")}
            </ReactMarkdown>
          </div>
          <BlogMetrics slug={slug} />
          <div
            className={styles.actions}
            data-analytics-section="article-actions"
          >
            <BlogAction
              article={slug}
              goal="blog_demo_click"
              href={demo ? `/${demo.anchor}` : LINKS.demo.chooser}
            >
              {demo?.label ?? COPY.demo}
            </BlogAction>
            <BlogAction
              article={slug}
              goal="blog_launch_click"
              href={landingLaunchHref(landingPageSlug(`blog-${slug}`))}
            >
              {COPY.launch}
            </BlogAction>
          </div>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
            }}
          />
        </article>
        {related.length ? (
          <aside
            className={styles.related}
            data-analytics-section="related-articles"
          >
            <h2>{COPY.related}</h2>
            {related.map((item) => (
              <Link key={item.slug} href={blogPostPath(item.slug)}>
                {typograph(item.title)}
              </Link>
            ))}
          </aside>
        ) : null}
      </main>
      {first ? (
        <ShortsSection
          page={`blog-${slug}`}
          selection={[first, ...remaining]}
        />
      ) : null}
    </LandingPageShell>
  );
}
