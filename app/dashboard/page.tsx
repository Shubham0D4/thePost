import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import Link from 'next/link'
import { PenLine, BarChart2, FileText, Settings, Eye, Heart, Bookmark } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  // Fetch profile and stats
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: posts } = await supabase
    .from('posts')
    .select('id, title, status, views, created_at, published_at')
    .eq('author_id', user.id)
    .order('created_at', { ascending: false })
    .limit(5)

  const totalViews = posts?.reduce((sum, p) => sum + (p.views || 0), 0) ?? 0

  return (
    <div className="min-h-screen bg-void">
      <Navbar />
      <main className="pt-24 pb-20 px-4 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#e8e8f0]">
              Welcome back, <span className="text-gradient-nebula">{profile?.display_name ?? 'Writer'}</span> ✦
            </h1>
            <p className="text-[#6b6b8a] mt-1">Here's what's happening in your universe.</p>
          </div>
          <Link
            href="/dashboard/new"
            id="dashboard-new-post"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-nebula text-white text-sm font-medium hover:bg-nebula/80 transition-all shadow-star"
          >
            <PenLine className="w-4 h-4" />
            New Post
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Total Views', value: totalViews.toLocaleString(), icon: <Eye className="w-5 h-5 text-aurora" /> },
            { label: 'Total Posts', value: posts?.length ?? 0, icon: <FileText className="w-5 h-5 text-star" /> },
            { label: 'Reactions', value: '—', icon: <Heart className="w-5 h-5 text-red-400" /> },
            { label: 'Bookmarks', value: '—', icon: <Bookmark className="w-5 h-5 text-supernova" /> },
          ].map((stat) => (
            <div key={stat.label} className="glass rounded-xl p-5 border border-[#1e1e30] card-nebula">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg bg-[#1e1e30] flex items-center justify-center">
                  {stat.icon}
                </div>
                <span className="text-xs text-[#6b6b8a] uppercase tracking-wider">{stat.label}</span>
              </div>
              <div className="font-display text-2xl font-bold text-[#e8e8f0]">{stat.value}</div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          {[
            { href: '/dashboard/new', icon: <PenLine className="w-5 h-5" />, label: 'Write New Post', color: 'nebula', desc: 'Start a new article' },
            { href: '/dashboard/analytics', icon: <BarChart2 className="w-5 h-5" />, label: 'View Analytics', color: 'aurora', desc: 'Track your performance' },
            { href: '/dashboard/settings', icon: <Settings className="w-5 h-5" />, label: 'Edit Profile', color: 'supernova', desc: 'Update your profile' },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              id={`dashboard-${action.label.toLowerCase().replace(/\s+/g, '-')}`}
              className="glass rounded-xl p-5 border border-[#1e1e30] card-nebula flex items-center gap-4"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white
                ${action.color === 'nebula' ? 'bg-nebula shadow-star' : ''}
                ${action.color === 'aurora' ? 'bg-aurora/20 text-aurora' : ''}
                ${action.color === 'supernova' ? 'bg-supernova/20 text-supernova' : ''}
              `}>
                {action.icon}
              </div>
              <div>
                <div className="text-sm font-semibold text-[#e8e8f0]">{action.label}</div>
                <div className="text-xs text-[#6b6b8a]">{action.desc}</div>
              </div>
            </Link>
          ))}
        </div>

        {/* Recent Posts */}
        <div className="glass rounded-2xl border border-[#1e1e30] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#1e1e30] flex items-center justify-between">
            <h2 className="font-display font-semibold text-[#e8e8f0]">Recent Posts</h2>
            <Link href="/dashboard/posts" className="text-xs text-aurora hover:underline">View all</Link>
          </div>
          {posts && posts.length > 0 ? (
            <div className="divide-y divide-[#1e1e30]">
              {posts.map((post) => (
                <div key={post.id} className="px-6 py-4 flex items-center justify-between hover:bg-[#0d0d14]/50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-[#e8e8f0] truncate">{post.title}</div>
                    <div className="text-xs text-[#6b6b8a] mt-0.5">
                      {new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 ml-4">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      post.status === 'published' ? 'bg-aurora/10 text-aurora' :
                      post.status === 'draft' ? 'bg-[#1e1e30] text-[#6b6b8a]' :
                      'bg-red-500/10 text-red-400'
                    }`}>
                      {post.status}
                    </span>
                    <span className="text-xs text-[#6b6b8a]">{post.views ?? 0} views</span>
                    <Link
                      href={`/dashboard/edit/${post.id}`}
                      className="text-xs text-nebula hover:text-star transition-colors"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-12 text-center">
              <div className="text-4xl mb-3">✦</div>
              <p className="text-[#6b6b8a] text-sm">No posts yet. Time to launch your first one!</p>
              <Link href="/dashboard/new" className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-nebula text-white text-sm font-medium">
                <PenLine className="w-4 h-4" /> Write your first post
              </Link>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
