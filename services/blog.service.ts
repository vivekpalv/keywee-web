const WP_API_URL =
  process.env.NEXT_PUBLIC_WP_API_URL || "https://cms.keywee.in/wp-json/wp/v2";

export interface WPPost {
  id: number;
  slug: string;
  date: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  _embedded?: {
    "wp:featuredmedia"?: Array<{
      source_url: string;
      alt_text?: string;
    }>;
    author?: Array<{
      name: string;
    }>;
  };
}

export async function getBlogs(
  page = 1,
  perPage = 9
): Promise<{ posts: WPPost[]; totalPages: number }> {
  const res = await fetch(
    `${WP_API_URL}/posts?_embed&page=${page}&per_page=${perPage}`,
    { next: { revalidate: 300 } }
  );

  if (!res.ok) {
    throw new Error("WordPress is not answering");
  }

  const totalPages = Number(res.headers.get("X-WP-TotalPages") || 1);
  const posts: WPPost[] = await res.json();

  return { posts, totalPages };
}

export async function getBlogBySlug(slug: string): Promise<WPPost | null> {
  const res = await fetch(
    `${WP_API_URL}/posts?_embed&slug=${encodeURIComponent(slug)}`,
    { next: { revalidate: 300 } }
  );

  if (!res.ok) {
    throw new Error("WordPress is not answering");
  }

  const posts: WPPost[] = await res.json();
  return posts.length > 0 ? posts[0] : null;
}

export function getFeaturedImage(post: WPPost): {
  url: string;
  alt: string;
} | null {
  const media = post._embedded?.["wp:featuredmedia"]?.[0];
  if (!media?.source_url) return null;

  const fallbackAlt = post.title.rendered.replace(/<[^>]+>/g, "").trim();
  return {
    url: media.source_url,
    alt: media.alt_text?.trim() || fallbackAlt,
  };
}

export function rewriteInternalLinks(html: string): string {
  return html.replace(
    /https?:\/\/cms\.keywee\.in\/(?!wp-content)/g,
    "https://www.keywee.in/blog/"
  );
}

export function getAuthorName(post: WPPost): string {
  return post._embedded?.author?.[0]?.name || "Keywee Team";
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
