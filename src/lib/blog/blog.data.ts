import { cache } from "react";
import { LINKS } from "@/config/links.config";

export const BLOG_PATH = LINKS.pages.blog;
const DEVELOPMENT_ORIGIN = "http://127.0.0.1:5000";
const PRODUCTION_ORIGIN = "https://api.nyambot.ru";

export type BlogSummary = {
  slug: string;
  title: string;
  summary: string;
  cover: string | null;
  coverAlt: string | null;
  relatedPath: string | null;
  shortIds: string[];
  editorialDate: string;
  publishedAt: string;
  updatedAt: string;
};

export type BlogPost = BlogSummary & { markdown: string };

const dateFormat = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export const blogPostPath = (slug: string) => `${BLOG_PATH}/${slug}`;
export const formatBlogDate = (date: string) =>
  dateFormat.format(new Date(date));

async function fetchBlog<T>(pathname = ""): Promise<T | null> {
  const origin =
    process.env.BLOG_API_ORIGIN ??
    (process.env.NODE_ENV === "development"
      ? DEVELOPMENT_ORIGIN
      : PRODUCTION_ORIGIN);
  const response = await fetch(new URL(`/api/site-blog${pathname}`, origin), {
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (response.status === 404 && pathname) return null;
  if (!response.ok) throw new Error(`Blog API HTTP ${response.status}`);
  const body = (await response.json()) as { success: boolean; data: T };
  if (!body.success) throw new Error("Blog API request failed");
  return body.data;
}

export const listBlogPosts = async () =>
  (await fetchBlog<BlogSummary[]>()) ?? [];
// Заголовок и страница могут читать одну статью в рамках одного запроса.
export const getBlogPost = cache((slug: string) =>
  fetchBlog<BlogPost>(`/${encodeURIComponent(slug)}`),
);
