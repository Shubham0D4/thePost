'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'

const REACTIONS = [
  { type: 'like',       emoji: '👍', label: 'Like' },
  { type: 'love',       emoji: '❤️', label: 'Love' },
  { type: 'fire',       emoji: '🔥', label: 'Fire' },
  { type: 'clap',       emoji: '👏', label: 'Clap' },
  { type: 'mind_blown', emoji: '🤯', label: 'Mind blown' },
] as const

type ReactionType = typeof REACTIONS[number]['type']

interface ReactionBarProps {
  postId: string
}

export function ReactionBar({ postId }: ReactionBarProps) {
  const supabase = createClient()
  const [counts, setCounts] = useState<Record<ReactionType, number>>({
    like: 0, love: 0, fire: 0, clap: 0, mind_blown: 0,
  })
  const [userReactions, setUserReactions] = useState<Set<ReactionType>>(new Set())
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  const [popping, setPopping] = useState<ReactionType | null>(null)

  const load = useCallback(async () => {
    const [{ data: allReactions }, { data: { user } }] = await Promise.all([
      supabase.from('reactions').select('type').eq('post_id', postId),
      supabase.auth.getUser(),
    ])
    if (allReactions) {
      const c = { like: 0, love: 0, fire: 0, clap: 0, mind_blown: 0 } as Record<ReactionType, number>
      allReactions.forEach((r) => { c[r.type as ReactionType]++ })
      setCounts(c)
    }
    if (user) {
      setUserId(user.id)
      const { data: myReactions } = await supabase
        .from('reactions').select('type').eq('post_id', postId).eq('user_id', user.id)
      if (myReactions) setUserReactions(new Set(myReactions.map((r) => r.type as ReactionType)))
    }
    setLoading(false)
  }, [postId, supabase])

  useEffect(() => { load() }, [load])

  const toggle = async (type: ReactionType) => {
    if (!userId) return
    const active = userReactions.has(type)
    setPopping(type)
    setTimeout(() => setPopping(null), 400)

    if (active) {
      await supabase.from('reactions').delete().eq('post_id', postId).eq('user_id', userId).eq('type', type)
      setCounts((c) => ({ ...c, [type]: Math.max(0, c[type] - 1) }))
      setUserReactions((prev) => { const n = new Set(prev); n.delete(type); return n })
    } else {
      await supabase.from('reactions').insert({ post_id: postId, user_id: userId, type })
      setCounts((c) => ({ ...c, [type]: c[type] + 1 }))
      setUserReactions((prev) => new Set(Array.from(prev).concat(type)))
    }
  }

  if (loading) return (
    <div className="flex gap-3 animate-pulse">
      {REACTIONS.map((r) => <div key={r.type} className="w-16 h-12 rounded-xl bg-[#1e1e30]" />)}
    </div>
  )

  return (
    <div className="flex flex-wrap gap-2">
      {REACTIONS.map(({ type, emoji, label }) => {
        const active = userReactions.has(type)
        return (
          <button
            key={type}
            onClick={() => toggle(type)}
            title={label}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all
              ${active
                ? 'bg-nebula/20 border-nebula/50 text-star shadow-star'
                : 'glass border-[#1e1e30] text-[#6b6b8a] hover:border-nebula/30 hover:text-[#e8e8f0]'
              }
              ${popping === type ? 'scale-125' : 'scale-100'}
              transition-transform duration-200
            `}
          >
            <span className="text-lg leading-none">{emoji}</span>
            {counts[type] > 0 && (
              <span className={active ? 'text-star' : 'text-[#6b6b8a]'}>{counts[type]}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
