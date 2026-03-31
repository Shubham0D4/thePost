import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { ReadingProgress } from '@/components/blog/ReadingProgress'
import { TableOfContents } from '@/components/blog/TableOfContents'
import { ReactionBar } from '@/components/blog/ReactionBar'
import { CommentSection } from '@/components/blog/CommentSection'
import { Clock, Eye, Calendar, Share2, Bookmark, Twitter, Link2 } from 'lucide-react'
import { format } from 'date-fns'
import { generateText } from '@/lib/utils/tiptap'

type Props = { params: { slug: string } }

export async function generateMetadata({ params }: Props) {
  const supabase = createClient()
  const { data: post } = await supabase
    .from('posts').select('title, excerpt, cover_image').eq('slug', params.slug).single()
  if (!post) return { title: 'Post not found' }
  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    openGraph: { title: post.title, description: post.excerpt ?? undefined, images: post.cover_image ? [post.cover_image] : [] },
  }
}

export default async function PostPage({ params }: Props) {
  const supabase = createClient()

  const { data: post } = await supabase
    .from('posts')
    .select(`
      *,
      author:profiles(id, username, display_name, bio, avatar_url, role),
      tags:post_tags(tag:tags(id, name, slug, color))
    `)
    .eq('slug', params.slug)
    .eq('status', 'published')
    .single()

  if (!post) notFound()

  // Increment view count (fire and forget)
  supabase.from('posts').update({ views: (post.views ?? 0) + 1 }).eq('id', post.id).then(() => {})

  // Fetch related posts by tags
  const tagIds = post.tags?.map((t: any) => t.tag?.id).filter(Boolean) ?? []
  const { data: relatedPosts } = await supabase
    .from('posts')
    .select('id, title, slug, cover_image, read_time, views, published_at, author:profiles(username, display_name, avatar_url)')
    .eq('status', 'published')
    .neq('id', post.id)
    .in('id', tagIds.length > 0
      ? (await supabase.from('post_tags').select('post_id').in('tag_id', tagIds).limit(10)).data?.map((r: any) => r.post_id) ?? []
      : []
    )
    .limit(3)

  // Fetch author's other posts
  const { data: authorPosts } = await supabase
    .from('posts')
    .select('id, title, slug, views')
    .eq('author_id', post.author.id)
    .eq('status', 'published')
    .neq('id', post.id)
    .limit(3)

  const author = post.author as any
  const tags = post.tags?.map((t: any) => t.tag).filter(Boolean) ?? []
  const publishDate = post.published_at ? format(new Date(post.published_at), 'MMMM d, yyyy') : ''
  const postUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/blog/${post.slug}`

  return (
    <>
      <ReadingProgress />
      <div className="min-h-screen bg-void">
        <Navbar />
        <main className="pt-16">
          {/* Cover Image */}
          {post.cover_image && (
            <div className="relative h-[50vh] max-h-[600px] w-full overflow-hidden">
              <Image
                src={post.cover_image}
                alt={post.title}
                fill
                priority
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-void/40 to-void" />
            </div>
          )}

          <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-12">
              {/* Main Content */}
              <article className="min-w-0">
                {/* Tags */}
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-6">
                    {tags.map((tag: any) => (
                      <Link
                        key={tag.id}
                        href={`/blog/tag/${tag.slug}`}
                        className="text-xs px-3 py-1 rounded-full transition-opacity hover:opacity-80 font-medium"
                        style={{ backgroundColor: `${tag.color}20`, color: tag.color, border: `1px solid ${tag.color}40` }}
                      >
                        {tag.name}
                      </Link>
                    ))}
                  </div>
                )}

                {/* Title */}
                <h1 className="font-display text-4xl md:text-5xl font-bold text-[#e8e8f0] leading-tight mb-6">
                  {post.title}
                </h1>

                {/* Post Meta */}
                <div className="flex flex-wrap items-center gap-5 mb-8 pb-8 border-b border-[#1e1e30]">
                  {/* Author */}
                  <Link href={`/u/${author.username}`} className="flex items-center gap-3 group">
                    {author.avatar_url ? (
                      <Image src={author.avatar_url} alt={author.display_name ?? author.username} width={40} height={40} className="rounded-full object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-nebula/20 flex items-center justify-center text-base text-star font-bold">
                        {(author.display_name ?? author.username)[0].toUpperCase()}
                      </div>
                    )}
                    <div>
                      <div className="text-sm font-medium text-[#e8e8f0] group-hover:text-star transition-colors">
                        {author.display_name ?? author.username}
                      </div>
                      <div className="text-xs text-[#6b6b8a]">@{author.username}</div>
                    </div>
                  </Link>

                  <div className="flex items-center gap-4 text-xs text-[#6b6b8a] ml-auto flex-wrap">
                    {publishDate && (
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />{publishDate}
                      </span>
                    )}
                    {post.read_time && (
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />{post.read_time} min read
                      </span>
                    )}
                    <span className="flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5" />{(post.views ?? 0).toLocaleString()} views
                    </span>
                  </div>
                </div>

                {/* Post Body — Tiptap JSON rendered as HTML */}
                <div
                  className="prose-space"
                  dangerouslySetInnerHTML={{ __html: generateText(post.content) }}
                />

                {/* Share & Bookmark */}
                <div className="mt-12 pt-8 border-t border-[#1e1e30] flex flex-wrap items-center gap-4">
                  <span className="text-sm text-[#6b6b8a] flex items-center gap-1.5">
                    <Share2 className="w-4 h-4" /> Share
                  </span>
                  <a
                    href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(postUrl)}&text=${encodeURIComponent(post.title)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 rounded-xl glass border border-[#1e1e30] text-xs text-[#6b6b8a] hover:text-[#e8e8f0] hover:border-nebula/30 transition-all"
                  >
                    <Twitter className="w-3.5 h-3.5" /> Twitter / X
                  </a>
                  <button
                    onClick={() => navigator.clipboard.writeText(postUrl)}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl glass border border-[#1e1e30] text-xs text-[#6b6b8a] hover:text-[#e8e8f0] hover:border-nebula/30 transition-all"
                  >
                    <Link2 className="w-3.5 h-3.5" /> Copy Link
                  </button>
                </div>

                {/* Reactions */}
                <div className="mt-10">
                  <h3 className="text-sm font-medium text-[#6b6b8a] mb-3 uppercase tracking-wider">Reactions</h3>
                  <ReactionBar postId={post.id} />
                </div>

                {/* Author Card */}
                <div className="mt-12 glass rounded-2xl border border-[#1e1e30] p-6 flex items-start gap-4">
                  {author.avatar_url ? (
                    <Image src={author.avatar_url} alt={author.display_name ?? author.username} width={56} height={56} className="rounded-full object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-nebula/20 flex items-center justify-center text-xl text-star font-bold flex-shrink-0">
                      {(author.display_name ?? author.username)[0].toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <Link href={`/u/${author.username}`} className="font-display font-bold text-[#e8e8f0] hover:text-star transition-colors">
                      {author.display_name ?? author.username}
                    </Link>
                    <p className="text-[#6b6b8a] text-sm mt-1 leading-relaxed">{author.bio ?? 'Writer at thePost'}</p>
                    {authorPosts && authorPosts.length > 0 && (
                      <div className="mt-3">
                        <p className="text-xs text-[#6b6b8a] mb-1.5">More from this author:</p>
                        <div className="space-y-1">
                          {authorPosts.map((p: any) => (
                            <Link key={p.id} href={`/blog/${p.slug}`} className="block text-xs text-aurora hover:underline line-clamp-1">
                              {p.title}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Comments */}
                <CommentSection postId={post.id} />

                {/* Related Posts */}
                {relatedPosts && relatedPosts.length > 0 && (
                  <div className="mt-16">
                    <h2 className="font-display text-xl font-bold text-[#e8e8f0] mb-6">Related Posts</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {relatedPosts.map((rp: any) => (
                        <Link key={rp.id} href={`/blog/${rp.slug}`} className="glass rounded-xl border border-[#1e1e30] p-4 card-nebula">
                          {rp.cover_image && (
                            <div className="relative h-28 rounded-lg overflow-hidden mb-3">
                              <Image src={rp.cover_image} alt={rp.title} fill className="object-cover" />
                            </div>
                          )}
                          <h3 className="text-sm font-medium text-[#e8e8f0] line-clamp-2 hover:text-star transition-colors">{rp.title}</h3>
                          <div className="flex items-center gap-2 mt-2 text-xs text-[#6b6b8a]">
                            <Eye className="w-3 h-3" />{rp.views ?? 0}
                            {rp.read_time && <><Clock className="w-3 h-3 ml-1" />{rp.read_time}m</>}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </article>

              {/* Sidebar */}
              <aside className="hidden lg:block">
                <TableOfContents />
              </aside>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </>
  )
}
