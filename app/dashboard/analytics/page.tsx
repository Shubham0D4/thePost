import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { BarChart2, Eye, TrendingUp, FileText } from 'lucide-react'
import { format, subDays } from 'date-fns'

export default async function AnalyticsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  // All posts with stats
  const { data: posts } = await supabase
    .from('posts')
    .select('id, title, slug, status, views, read_time, created_at, published_at')
    .eq('author_id', user.id)
    .order('views', { ascending: false })

  const totalViews = posts?.reduce((s, p) => s + (p.views ?? 0), 0) ?? 0
  const publishedCount = posts?.filter((p) => p.status === 'published').length ?? 0
  const draftCount = posts?.filter((p) => p.status === 'draft').length ?? 0
  const topPost = posts?.[0]

  // Reaction counts per post
  const postIds = posts?.map((p) => p.id) ?? []
  const { data: reactions } = postIds.length > 0
    ? await supabase.from('reactions').select('post_id, type').in('post_id', postIds)
    : { data: [] }
  const totalReactions = reactions?.length ?? 0

  // Group reactions by type
  const reactionCounts: Record<string, number> = {}
  reactions?.forEach((r) => {
    reactionCounts[r.type] = (reactionCounts[r.type] ?? 0) + 1
  })

  const reactionEmojis: Record<string, string> = {
    like: '👍', love: '❤️', fire: '🔥', clap: '👏', mind_blown: '🤯',
  }

  // Views by post for the bar chart (top 8)
  const topByViews = [...(posts ?? [])].sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).slice(0, 8)
  const maxViews = topByViews[0]?.views ?? 1

  return (
    <div className="min-h-screen bg-void">
      <Navbar />
      <main className="pt-24 pb-20 px-4 max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-[#e8e8f0] flex items-center gap-3">
            <BarChart2 className="w-7 h-7 text-aurora" /> Analytics
          </h1>
          <p className="text-[#6b6b8a] mt-1 text-sm">Track how your writing is doing</p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Total Views',    value: totalViews.toLocaleString(),   icon: <Eye className="w-5 h-5 text-aurora" />,       color: 'aurora' },
            { label: 'Published',      value: publishedCount,                icon: <FileText className="w-5 h-5 text-star" />,     color: 'star' },
            { label: 'Drafts',         value: draftCount,                    icon: <TrendingUp className="w-5 h-5 text-nebula" />, color: 'nebula' },
            { label: 'Total Reactions',value: totalReactions.toLocaleString(),icon: <span className="text-lg">❤️</span>,           color: 'supernova' },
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Top Posts Bar Chart */}
          <div className="lg:col-span-2 glass rounded-2xl border border-[#1e1e30] p-6">
            <h2 className="font-display font-semibold text-[#e8e8f0] mb-6 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-aurora" /> Top Posts by Views
            </h2>
            {topByViews.length > 0 ? (
              <div className="space-y-3">
                {topByViews.map((post) => {
                  const pct = maxViews > 0 ? ((post.views ?? 0) / maxViews) * 100 : 0
                  return (
                    <div key={post.id}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-[#c8c8d8] truncate max-w-[70%]">{post.title}</span>
                        <span className="text-xs text-[#6b6b8a] ml-2 flex-shrink-0">{(post.views ?? 0).toLocaleString()} views</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#1e1e30] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-nebula to-aurora transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-[#6b6b8a] text-sm text-center py-8">No posts yet</p>
            )}
          </div>

          {/* Reactions Breakdown */}
          <div className="glass rounded-2xl border border-[#1e1e30] p-6">
            <h2 className="font-display font-semibold text-[#e8e8f0] mb-6">Reactions Breakdown</h2>
            {totalReactions > 0 ? (
              <div className="space-y-4">
                {Object.entries(reactionCounts)
                  .sort((a, b) => b[1] - a[1])
                  .map(([type, count]) => {
                    const pct = (count / totalReactions) * 100
                    return (
                      <div key={type}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm">{reactionEmojis[type] ?? type}</span>
                          <span className="text-xs text-[#6b6b8a]">{count} ({pct.toFixed(0)}%)</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#1e1e30]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-nebula to-star"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
              </div>
            ) : (
              <div className="text-center py-8">
                <span className="text-4xl">🌌</span>
                <p className="text-[#6b6b8a] text-sm mt-3">No reactions yet</p>
              </div>
            )}
          </div>
        </div>

        {/* All Posts Table */}
        {posts && posts.length > 0 && (
          <div className="mt-8 glass rounded-2xl border border-[#1e1e30] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#1e1e30]">
              <h2 className="font-display font-semibold text-[#e8e8f0]">All Posts Performance</h2>
            </div>
            <div className="divide-y divide-[#1e1e30]">
              {posts.map((post) => (
                <div key={post.id} className="px-6 py-4 flex items-center gap-4 hover:bg-[#0d0d14]/50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-[#e8e8f0] truncate">{post.title}</div>
                    <div className="text-xs text-[#6b6b8a] mt-0.5">
                      {post.published_at
                        ? format(new Date(post.published_at), 'MMM d, yyyy')
                        : 'Draft — ' + format(new Date(post.created_at), 'MMM d, yyyy')}
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${
                    post.status === 'published' ? 'bg-aurora/10 text-aurora' : 'bg-[#1e1e30] text-[#6b6b8a]'
                  }`}>{post.status}</span>
                  <div className="flex items-center gap-1.5 text-sm text-[#6b6b8a] flex-shrink-0">
                    <Eye className="w-3.5 h-3.5" />
                    {(post.views ?? 0).toLocaleString()}
                  </div>
                  <div className="w-24 h-1.5 rounded-full bg-[#1e1e30] flex-shrink-0">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-nebula to-aurora"
                      style={{ width: `${maxViews > 0 ? ((post.views ?? 0) / maxViews) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
