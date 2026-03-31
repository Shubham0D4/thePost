import { createClient } from '@/lib/supabase/server'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { PostCard } from '@/components/blog/PostCard'
import { Starfield } from '@/components/space/Starfield'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, BookOpen, TrendingUp, Tag } from 'lucide-react'

export const revalidate = 60

export default async function FeedPage() {
  const supabase = createClient()

  // Featured post
  const { data: featured } = await supabase
    .from('posts')
    .select(`
      id, title, slug, excerpt, cover_image, read_time, views, published_at, created_at, featured,
      author:profiles(username, display_name, avatar_url),
      tags:post_tags(tag:tags(id, name, slug, color))
    `)
    .eq('status', 'published')
    .eq('featured', true)
    .order('published_at', { ascending: false })
    .limit(1)
    .single()

  // Main feed
  const { data: posts } = await supabase
    .from('posts')
    .select(`
      id, title, slug, excerpt, cover_image, read_time, views, published_at, created_at,
      author:profiles(username, display_name, avatar_url),
      tags:post_tags(tag:tags(id, name, slug, color))
    `)
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(12)

  // Trending (top views in the feed)
  const { data: trending } = await supabase
    .from('posts')
    .select('id, title, slug, views, read_time, author:profiles(username, display_name, avatar_url)')
    .eq('status', 'published')
    .order('views', { ascending: false })
    .limit(5)

  // All tags
  const { data: tags } = await supabase.from('tags').select('id, name, slug, color').limit(12)

  const normalise = (p: any) => ({
    ...p,
    author: Array.isArray(p.author) ? p.author[0] : p.author,
    tags: p.tags?.map((t: any) => (Array.isArray(t.tag) ? t.tag[0] : t.tag)).filter(Boolean),
  })

  const feedPosts = posts?.map(normalise) ?? []
  const featuredPost = featured ? normalise(featured) : null

  return (
    <div className="relative min-h-screen bg-void">
      <Starfield />
      <Navbar />

      <main className="relative z-10 pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4">

          {/* Featured Hero */}
          {featuredPost ? (
            <section className="mb-16">
              <div className="relative rounded-3xl overflow-hidden aurora-border min-h-[420px]">
                {featuredPost.cover_image && (
                  <>
                    <Image
                      src={featuredPost.cover_image}
                      alt={featuredPost.title}
                      fill
                      priority
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-void via-void/70 to-transparent" />
                  </>
                )}
                {!featuredPost.cover_image && (
                  <div className="absolute inset-0 bg-gradient-to-br from-nebula/20 via-void to-aurora/10" />
                )}
                <div className="relative p-8 md:p-12 flex flex-col justify-end h-full min-h-[420px]">
                  <div className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full bg-nebula/20 border border-nebula/30 w-fit">
                    <span className="w-1.5 h-1.5 rounded-full bg-star animate-pulse-glow" />
                    <span className="text-xs text-star font-medium">Featured</span>
                  </div>
                  <h2 className="font-display text-3xl md:text-4xl font-bold text-[#e8e8f0] max-w-2xl leading-tight mb-4">
                    {featuredPost.title}
                  </h2>
                  {featuredPost.excerpt && (
                    <p className="text-[#c8c8d8] text-base mb-6 max-w-xl line-clamp-2">{featuredPost.excerpt}</p>
                  )}
                  <div className="flex items-center gap-4">
                    {featuredPost.author && (
                      <div className="flex items-center gap-2">
                        {featuredPost.author.avatar_url ? (
                          <Image src={featuredPost.author.avatar_url} alt={featuredPost.author.display_name ?? ''} width={28} height={28} className="rounded-full" />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-nebula/20 flex items-center justify-center text-xs text-star font-bold">
                            {(featuredPost.author.display_name ?? featuredPost.author.username ?? 'A')[0].toUpperCase()}
                          </div>
                        )}
                        <span className="text-sm text-[#c8c8d8]">{featuredPost.author.display_name ?? featuredPost.author.username}</span>
                      </div>
                    )}
                    <Link
                      href={`/blog/${featuredPost.slug}`}
                      id="featured-post-link"
                      className="group flex items-center gap-2 px-5 py-2 rounded-xl bg-nebula text-white text-sm font-medium hover:bg-nebula/80 transition-all shadow-star"
                    >
                      Read Post <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <section className="mb-12 text-center">
              <h1 className="font-display text-4xl font-bold text-[#e8e8f0] mb-2">The Feed ✦</h1>
              <p className="text-[#6b6b8a]">Stories launched into the universe</p>
            </section>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-12">
            {/* Main Feed */}
            <div>
              {/* Trending Strip */}
              {trending && trending.length > 0 && (
                <div className="mb-10">
                  <h2 className="font-display font-semibold text-[#e8e8f0] mb-4 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-aurora" /> Trending
                  </h2>
                  <div className="space-y-2">
                    {trending.map((p: any, i: number) => {
                      const author = Array.isArray(p.author) ? p.author[0] : p.author
                      return (
                        <Link
                          key={p.id}
                          href={`/blog/${p.slug}`}
                          className="flex items-center gap-4 glass rounded-xl border border-[#1e1e30] px-4 py-3 hover:border-nebula/30 transition-all group"
                        >
                          <span className="font-display text-2xl font-bold text-gradient-nebula w-6 flex-shrink-0">{i + 1}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-[#e8e8f0] group-hover:text-star transition-colors line-clamp-1">{p.title}</p>
                            <p className="text-xs text-[#6b6b8a]">{author?.display_name ?? author?.username} · {(p.views ?? 0).toLocaleString()} views</p>
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Post Grid */}
              <div>
                <h2 className="font-display font-semibold text-[#e8e8f0] mb-6 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-star" /> Latest Posts
                </h2>
                {feedPosts.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {feedPosts.map((post: any) => (
                      <PostCard key={post.id} {...post} />
                    ))}
                  </div>
                ) : (
                  <div className="glass rounded-2xl border border-[#1e1e30] text-center py-20">
                    <div className="text-4xl mb-3">🌌</div>
                    <p className="text-[#6b6b8a] text-sm">The universe is quiet… no posts yet.</p>
                    <Link
                      href="/auth/register"
                      className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-nebula text-white text-sm font-medium hover:bg-nebula/80 transition-all"
                    >
                      Be the first to write
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <aside className="hidden lg:block space-y-8">
              {/* Tags Cloud */}
              {tags && tags.length > 0 && (
                <div className="glass rounded-2xl border border-[#1e1e30] p-5">
                  <h3 className="font-display font-semibold text-[#e8e8f0] mb-4 flex items-center gap-2 text-sm">
                    <Tag className="w-4 h-4 text-supernova" /> Popular Topics
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag: any) => (
                      <Link
                        key={tag.id}
                        href={`/blog/tag/${tag.slug}`}
                        className="text-xs px-3 py-1.5 rounded-full transition-all hover:scale-105"
                        style={{ backgroundColor: `${tag.color}15`, color: tag.color, border: `1px solid ${tag.color}30` }}
                      >
                        {tag.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Newsletter CTA */}
              <div className="glass rounded-2xl border aurora-border p-5">
                <h3 className="font-display font-semibold text-[#e8e8f0] mb-2">Stay in orbit 🛸</h3>
                <p className="text-[#6b6b8a] text-xs mb-4">Get the best articles delivered to your inbox.</p>
                <form id="feed-newsletter-form" className="space-y-2" onSubmit={(e) => e.preventDefault()}>
                  <input
                    type="email"
                    id="feed-newsletter-email"
                    placeholder="your@email.com"
                    className="w-full px-3 py-2 rounded-xl bg-[#0d0d14] border border-[#1e1e30] text-[#e8e8f0] text-sm placeholder:text-[#6b6b8a] focus:outline-none focus:border-nebula/60 transition-colors"
                  />
                  <button
                    type="submit"
                    id="feed-newsletter-submit"
                    className="w-full px-4 py-2 rounded-xl bg-nebula text-white text-sm font-medium hover:bg-nebula/80 transition-all"
                  >
                    Subscribe
                  </button>
                </form>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
