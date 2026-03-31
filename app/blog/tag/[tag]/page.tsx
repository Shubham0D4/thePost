import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { PostCard } from '@/components/blog/PostCard'
import { Tag } from 'lucide-react'

type Props = { params: { tag: string } }

export async function generateMetadata({ params }: Props) {
  return {
    title: `#${params.tag} — thePost`,
    description: `Browse articles tagged with ${params.tag} on thePost`,
  }
}

export const revalidate = 60

export default async function TagPage({ params }: Props) {
  const supabase = createClient()

  // Find the tag
  const { data: tag } = await supabase
    .from('tags')
    .select('id, name, slug, color')
    .eq('slug', params.tag)
    .single()

  if (!tag) notFound()

  // Posts for this tag
  const { data: postTags } = await supabase
    .from('post_tags')
    .select('post_id')
    .eq('tag_id', tag.id)

  const postIds = postTags?.map((pt) => pt.post_id) ?? []

  const { data: posts } =
    postIds.length > 0
      ? await supabase
          .from('posts')
          .select(`
            id, title, slug, excerpt, cover_image, read_time, views, published_at, created_at,
            author:profiles(username, display_name, avatar_url),
            tags:post_tags(tag:tags(id, name, slug, color))
          `)
          .eq('status', 'published')
          .in('id', postIds)
          .order('published_at', { ascending: false })
      : { data: [] }

  const feedPosts = (posts ?? []).map((p: any) => ({
    ...p,
    author: Array.isArray(p.author) ? p.author[0] : p.author,
    tags: p.tags?.map((t: any) => (Array.isArray(t.tag) ? t.tag[0] : t.tag)).filter(Boolean),
  }))

  return (
    <div className="min-h-screen bg-void">
      <Navbar />
      <main className="pt-24 pb-20 px-4 max-w-5xl mx-auto">
        {/* Tag Header */}
        <div className="flex items-center gap-4 mb-10">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-bold"
            style={{ backgroundColor: `${tag.color}30`, border: `2px solid ${tag.color}50` }}
          >
            <Tag className="w-6 h-6" style={{ color: tag.color }} />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-[#e8e8f0]">#{tag.name}</h1>
            <p className="text-[#6b6b8a] text-sm mt-0.5">
              {feedPosts.length} article{feedPosts.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Posts Grid */}
        {feedPosts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {feedPosts.map((post: any) => (
              <PostCard key={post.id} {...post} />
            ))}
          </div>
        ) : (
          <div className="glass rounded-2xl border border-[#1e1e30] text-center py-20">
            <div className="text-4xl mb-3">🌌</div>
            <p className="text-[#6b6b8a] text-sm">No posts tagged with #{tag.name} yet.</p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
