import type { MetadataRoute } from "next";
import { BRAND_CONFIG } from "@/config/brand.config";
import { BLOG_PATH, blogPostPath, listBlogPosts } from "@/lib/blog/blog.data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await listBlogPosts();
  return [
    { url: `${BRAND_CONFIG.siteUrl}${BLOG_PATH}` },
    ...articles.map((article) => ({
      url: `${BRAND_CONFIG.siteUrl}${blogPostPath(article.slug)}`,
      lastModified: article.updatedAt,
    })),
  ];
}
