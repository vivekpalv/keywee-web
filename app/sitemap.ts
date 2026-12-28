// app/sitemap.ts
import type { MetadataRoute } from "next";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = "https://www.keywee.in";
  const pages = [
    "",
    "/about",
    "/contact",
    "/blog",
    "/become-architect",
    "/policies",
    "/terms",
  ];

  const res = await fetch(
    "https://cms.keywee.in/wp-json/wp/v2/posts?per_page=100",
    { cache: "no-store" }
  );

  if (!res.ok) {
    throw new Error("WordPress is not answering");
  }

  const posts: Array<{ slug: string; modified?: string }> = await res.json();

  return [
    ...pages.map((page) => ({
      url: `${site}${page}`,
    })),
    ...posts.map((post) => ({
      url: `${site}/blog/${post.slug}`,
      lastModified: post.modified ? new Date(post.modified) : undefined,
    })),
  ];
}
