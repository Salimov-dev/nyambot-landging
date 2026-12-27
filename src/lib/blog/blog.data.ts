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

const BLOG_TIMEOUT_MS = { development: 30_000, production: 5_000 } as const;
const RETRY_STATUS = new Set([502, 503, 504]);

const isRetryableNetworkError = (error: unknown): boolean => {
  if (error instanceof TypeError) return true;
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name?: unknown }).name === "TimeoutError"
  );
};

async function requestBlog<T>(url: URL, retry = true): Promise<T | null> {
  const timeout =
    process.env.NODE_ENV === "development"
      ? BLOG_TIMEOUT_MS.development
      : BLOG_TIMEOUT_MS.production;
  let response: Response;
  try {
    response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(timeout),
    });
  } catch (error) {
    if (retry && isRetryableNetworkError(error))
      return requestBlog<T>(url, false);
    throw error;
  }
  if (retry && RETRY_STATUS.has(response.status)) {
    await response.body?.cancel();
    return requestBlog<T>(url, false);
  }
  if (response.status === 404 && url.pathname !== "/api/site-blog") return null;
  if (!response.ok) throw new Error(`Blog API HTTP ${response.status}`);
  const body = (await response.json()) as {
    success?: unknown;
    data?: T | null;
  } | null;
  if (!body || body.success !== true || body.data == null)
    throw new Error("Blog API invalid response");
  return body.data;
}

async function fetchBlog<T>(pathname = ""): Promise<T | null> {
  const origin =
    process.env.BLOG_API_ORIGIN ??
    (process.env.NODE_ENV === "development"
      ? DEVELOPMENT_ORIGIN
      : PRODUCTION_ORIGIN);
  return requestBlog<T>(new URL(`/api/site-blog${pathname}`, origin));
}

export const listBlogPosts = async () =>
  (await fetchBlog<BlogSummary[]>()) ?? [];
// Заголовок и страница могут читать одну статью в рамках одного запроса.
export const getBlogPost = cache((slug: string) =>
  fetchBlog<BlogPost>(`/${encodeURIComponent(slug)}`),
);
