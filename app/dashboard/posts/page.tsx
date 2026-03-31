import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import Link from 'next/link'
import { PenLine, Eye, FileText, Trash2, BarChart2 } from 'lucide-react'
import { format } from 'date-fns'

export default async function MyPostsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: posts } = await supabase
    .from('posts')
    .select('id, title, slug, status, views, read_time, created_at, published_at')
    .eq('author_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="min-h-screen bg-void">
      <Navbar />
      <main className="pt-24 pb-20 px-4 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#e8e8f0]">My Posts</h1>
            <p className="text-[#6b6b8a] mt-1 text-sm">{posts?.length ?? 0} articles</p>
          </div>
          <Link
            href="/dashboard/new"
            id="posts-new-post"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-nebula text-white text-sm font-medium hover:bg-nebula/80 transition-all shadow-star"
          >
            <PenLine className="w-4 h-4" /> New Post
          </Link>
        </div>

        {posts && posts.length > 0 ? (
          <div className="glass rounded-2xl border border-[#1e1e30] overflow-hidden">
            <div className="grid grid-cols-[1fr_100px_80px_100px_80px] gap-4 px-6 py-3 border-b border-[#1e1e30] text-xs font-semibold text-[#6b6b8a] uppercase tracking-wider">
              <span>Title</span>
              <span>Status</span>
              <span className="text-right">Views</span>
              <span className="text-right">Date</span>
              <span className="text-right">Actions</span>
            </div>
            <div className="divide-y divide-[#1e1e30]">
              {posts.map((post) => (
                <div key={post.id} className="grid grid-cols-[1fr_100px_80px_100px_80px] gap-4 px-6 py-4 items-center hover:bg-[#0d0d14]/50 transition-colors">
                  <div className="min-w-0">
                    <Link href={`/dashboard/edit/${post.id}`} className="text-sm font-medium text-[#e8e8f0] hover:text-star transition-colors line-clamp-1">
                      {post.title}
                    </Link>
                    {post.read_time && (
                      <span className="text-xs text-[#6b6b8a]">{post.read_time} min read</span>
                    )}
                  </div>
                  <div>
                    <span className={`inline-flex text-xs px-2 py-0.5 rounded-full font-medium ${
                      post.status === 'published' ? 'bg-aurora/10 text-aurora' :
                      post.status === 'draft' ? 'bg-[#1e1e30] text-[#6b6b8a]' :
                      'bg-red-500/10 text-red-400'
                    }`}>
                      {post.status}
                    </span>
                  </div>
                  <div className="text-sm text-[#6b6b8a] text-right flex items-center justify-end gap-1">
                    <Eye className="w-3 h-3" />{(post.views ?? 0).toLocaleString()}
                  </div>
                  <div className="text-xs text-[#6b6b8a] text-right">
                    {format(new Date(post.published_at ?? post.created_at), 'MMM d, yyyy')}
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    {post.status === 'published' && (
                      <Link href={`/blog/${post.slug}`} className="text-[#6b6b8a] hover:text-aurora transition-colors" title="View post">
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                    )}
                    <Link href={`/dashboard/edit/${post.id}`} className="text-[#6b6b8a] hover:text-star transition-colors" title="Edit">
                      <PenLine className="w-3.5 h-3.5" />
                    </Link>
                    <Link href={`/dashboard/analytics?post=${post.id}`} className="text-[#6b6b8a] hover:text-supernova transition-colors" title="Analytics">
                      <BarChart2 className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="glass rounded-2xl border border-[#1e1e30] text-center py-20">
            <FileText className="w-10 h-10 text-[#6b6b8a] mx-auto mb-4" />
            <p className="text-[#6b6b8a] text-sm mb-4">You haven't written anything yet.</p>
            <Link
              href="/dashboard/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-nebula text-white text-sm font-medium hover:bg-nebula/80 transition-all"
            >
              <PenLine className="w-4 h-4" /> Write your first post
            </Link>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
