'use client'

import { useCallback, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { PostCard } from '@/components/blog/PostCard'
import { createClient } from '@/lib/supabase/client'
import { SearchIcon, Loader2 } from 'lucide-react'
import Link from 'next/link'

interface Post {
  id: string
  title: string
  slug: string
  excerpt: string | null
  cover_image: string | null
  read_time: number | null
  views: number
  published_at: string | null
  created_at: string
  author: { username: string; display_name: string | null; avatar_url: string | null }
  tags: Array<{ id: string; name: string; color: string }>
}

export default function SearchPage() {
  const supabase = createClient()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Post[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  const search = useCallback(async (q: string) => {
    if (!q.trim()) return
    setLoading(true)
    setSearched(true)

    const { data } = await supabase
      .from('posts')
      .select(`
        id, title, slug, excerpt, cover_image, read_time, views, published_at, created_at,
        author:profiles(username, display_name, avatar_url),
        tags:post_tags(tag:tags(id, name, slug, color))
      `)
      .eq('status', 'published')
      .textSearch('fts', q.trim().split(' ').join(' & '), { type: 'websearch' })
      .limit(12)

    const normalised = (data ?? []).map((p: any) => ({
      ...p,
      author: Array.isArray(p.author) ? p.author[0] : p.author,
      tags: p.tags
        ?.map((t: any) => (Array.isArray(t.tag) ? t.tag[0] : t.tag))
        .filter(Boolean) ?? [],
    }))

    setResults(normalised)
    setLoading(false)
  }, [supabase])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    search(query)
  }

  return (
    <div className="min-h-screen bg-void">
      <Navbar />
      <main className="pt-24 pb-20 px-4 max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="font-display text-3xl font-bold text-[#e8e8f0] mb-2 flex items-center justify-center gap-3">
            <SearchIcon className="w-7 h-7 text-aurora" /> Search
          </h1>
          <p className="text-[#6b6b8a] text-sm">Explore thousands of articles across the cosmos</p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSubmit} className="flex gap-3 mb-10 max-w-2xl mx-auto">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b6b8a]" />
            <input
              id="search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles, topics, authors…"
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#0d0d14] border border-[#1e1e30] text-[#e8e8f0] text-sm placeholder:text-[#6b6b8a] focus:outline-none focus:border-nebula/60 transition-colors"
              autoFocus
            />
          </div>
          <button
            id="search-submit"
            type="submit"
            disabled={loading || !query.trim()}
            className="px-6 py-3 rounded-xl bg-nebula text-white text-sm font-medium hover:bg-nebula/80 transition-all shadow-star disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
          </button>
        </form>

        {/* Results */}
        {loading ? (
          <div className="flex items-center justify-center py-20 gap-3 text-[#6b6b8a]">
            <Loader2 className="w-5 h-5 animate-spin text-nebula" />
            Searching the cosmos…
          </div>
        ) : searched ? (
          results.length > 0 ? (
            <>
              <p className="text-sm text-[#6b6b8a] mb-6">
                {results.length} result{results.length !== 1 ? 's' : ''} for &ldquo;<span className="text-[#e8e8f0]">{query}</span>&rdquo;
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {results.map((post) => (
                  <PostCard key={post.id} {...post} />
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">🌌</div>
              <h2 className="font-display text-xl font-bold text-[#e8e8f0] mb-2">No results found</h2>
              <p className="text-[#6b6b8a] text-sm mb-6">
                Nothing found for &ldquo;{query}&rdquo;. Try different keywords.
              </p>
              <Link href="/feed" className="text-aurora hover:underline text-sm">
                Browse all posts →
              </Link>
            </div>
          )
        ) : (
          /* Suggestions before first search */
          <div className="text-center py-16">
            <div className="text-5xl mb-4">🔭</div>
            <p className="text-[#6b6b8a] text-sm">Type something to start exploring</p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
