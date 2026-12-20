import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import {
  getBlogBySlug,
  getFeaturedImage,
  getAuthorName,
  formatDate,
} from "@/services/blog.service";

interface BlogDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: BlogDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);

  if (!post) {
    return { title: "Post Not Found | Keywee" };
  }

  const plainTitle = post.title.rendered.replace(/<[^>]+>/g, "");
  const plainExcerpt = post.excerpt.rendered.replace(/<[^>]+>/g, "").trim();

  return {
    title: `${plainTitle} | Keywee`,
    description: plainExcerpt,
  };
}

export default async function BlogDetailPage({ params }: BlogDetailProps) {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);

  if (!post) {
    notFound();
  }

  const imageUrl = getFeaturedImage(post);

  return (
    <>
      <Navbar />
      <article className="min-h-screen bg-[#FBFAF7] dark:bg-[#0A0A0A] text-zinc-900 dark:text-zinc-100 pt-28 pb-20 px-4 sm:px-6 transition-colors duration-300">
        <div className="max-w-3xl mx-auto">
          {/* Back Link */}
          <div className="mb-8">
            <Link
              href="/blog"
              className="text-sm font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors inline-flex items-center gap-2"
            >
              &larr; Back to Blogs
            </Link>
          </div>

          {/* Meta & Title */}
          <header className="mb-10">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#EAB308] uppercase tracking-wider mb-3">
              <span>{formatDate(post.date)}</span>
              <span>•</span>
              <span>By {getAuthorName(post)}</span>
            </div>

            <h1
              className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight text-zinc-900 dark:text-white"
              dangerouslySetInnerHTML={{ __html: post.title.rendered }}
            />
          </header>

          {/* Featured Image */}
          {imageUrl && (
            <div className="w-full aspect-[16/9] rounded-2xl overflow-hidden mb-10 border border-zinc-200 dark:border-zinc-800 shadow-sm">
              <img
                src={imageUrl}
                alt={post.title.rendered}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* WordPress HTML Content */}
          <div
            className="
              text-zinc-700 dark:text-zinc-300 leading-relaxed space-y-6 text-base sm:text-lg
              [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-zinc-900 dark:[&_h2]:text-white [&_h2]:mt-10 [&_h2]:mb-4
              [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-zinc-900 dark:[&_h3]:text-white [&_h3]:mt-8 [&_h3]:mb-3
              [&_p]:leading-relaxed
              [&_a]:text-[#EAB308] [&_a]:underline [&_a]:font-medium
              [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2
              [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-2
              [&_blockquote]:border-l-4 [&_blockquote]:border-[#EAB308] [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-zinc-600 dark:[&_blockquote]:text-zinc-400
              [&_img]:rounded-xl [&_img]:my-6 [&_img]:w-full [&_img]:h-auto
            "
            dangerouslySetInnerHTML={{ __html: post.content.rendered }}
          />
        </div>
      </article>
      <Footer />
    </>
  );
}
