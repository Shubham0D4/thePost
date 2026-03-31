'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatDistanceToNow } from 'date-fns'
import { MessageCircle, Send, CornerDownRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { toast } from 'sonner'

interface Author {
  username: string
  display_name: string | null
  avatar_url: string | null
}

interface Comment {
  id: string
  content: string
  created_at: string
  parent_id: string | null
  author: Author
  replies?: Comment[]
}

interface CommentSectionProps {
  postId: string
}

function Avatar({ author }: { author: Author }) {
  return author.avatar_url ? (
    <Image src={author.avatar_url} alt={author.display_name ?? author.username} width={32} height={32} className="rounded-full object-cover" />
  ) : (
    <div className="w-8 h-8 rounded-full bg-nebula/20 flex items-center justify-center text-sm text-star font-bold">
      {(author.display_name ?? author.username)[0].toUpperCase()}
    </div>
  )
}

function CommentItem({ comment, onReply }: {
  comment: Comment
  onReply: (parentId: string, parentAuthor: string) => void
}) {
  return (
    <div className="group">
      <div className="flex gap-3">
        <Avatar author={comment.author} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium text-[#e8e8f0]">
              {comment.author.display_name ?? comment.author.username}
            </span>
            <span className="text-xs text-[#6b6b8a]">
              {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
            </span>
          </div>
          <p className="text-sm text-[#c8c8d8] leading-relaxed">{comment.content}</p>
          <button
            onClick={() => onReply(comment.id, comment.author.display_name ?? comment.author.username)}
            className="mt-1 flex items-center gap-1 text-xs text-[#6b6b8a] hover:text-aurora transition-colors opacity-0 group-hover:opacity-100"
          >
            <CornerDownRight className="w-3 h-3" /> Reply
          </button>
        </div>
      </div>
      {comment.replies && comment.replies.length > 0 && (
        <div className="ml-11 mt-3 space-y-3 border-l border-[#1e1e30] pl-4">
          {comment.replies.map((reply) => (
            <CommentItem key={reply.id} comment={reply} onReply={onReply} />
          ))}
        </div>
      )}
    </div>
  )
}

export function CommentSection({ postId }: CommentSectionProps) {
  const supabase = createClient()
  const [comments, setComments] = useState<Comment[]>([])
  const [text, setText] = useState('')
  const [replyTo, setReplyTo] = useState<{ id: string; author: string } | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)

  const loadComments = useCallback(async () => {
    const { data } = await supabase
      .from('comments')
      .select('id, content, created_at, parent_id, author:profiles(username, display_name, avatar_url)')
      .eq('post_id', postId)
      .eq('is_approved', true)
      .order('created_at', { ascending: true })

    if (data) {
      // Thread comments
      const map = new Map<string, Comment>()
      const roots: Comment[] = []
      ;(data as any[]).forEach((c) => {
        const comment: Comment = { ...c, author: Array.isArray(c.author) ? c.author[0] : c.author, replies: [] }
        map.set(c.id, comment)
      })
      map.forEach((c) => {
        if (c.parent_id && map.has(c.parent_id)) {
          map.get(c.parent_id)!.replies!.push(c)
        } else {
          roots.push(c)
        }
      })
      setComments(roots)
    }
    setLoading(false)
  }, [postId, supabase])

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUserId(user?.id ?? null))
    loadComments()
  }, [loadComments, supabase])

  const submit = async () => {
    if (!text.trim()) return
    if (!userId) { toast.error('Sign in to comment'); return }
    setSubmitting(true)
    const { error } = await supabase.from('comments').insert({
      post_id: postId,
      author_id: userId,
      content: text.trim(),
      parent_id: replyTo?.id ?? null,
    })
    if (error) { toast.error(error.message) }
    else {
      setText('')
      setReplyTo(null)
      await loadComments()
    }
    setSubmitting(false)
  }

  const totalCount = comments.reduce((sum, c) => sum + 1 + (c.replies?.length ?? 0), 0)

  return (
    <section className="mt-16" id="comments">
      <h2 className="font-display text-xl font-bold text-[#e8e8f0] mb-6 flex items-center gap-2">
        <MessageCircle className="w-5 h-5 text-aurora" />
        {totalCount} Comment{totalCount !== 1 ? 's' : ''}
      </h2>

      {/* Compose */}
      <div className="glass rounded-xl border border-[#1e1e30] p-4 mb-8">
        {replyTo && (
          <div className="flex items-center gap-2 mb-2 text-xs text-aurora bg-aurora/10 px-3 py-1.5 rounded-lg">
            <CornerDownRight className="w-3 h-3" />
            Replying to <strong>{replyTo.author}</strong>
            <button onClick={() => setReplyTo(null)} className="ml-auto text-[#6b6b8a] hover:text-[#e8e8f0]">✕</button>
          </div>
        )}
        {userId ? (
          <>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Share your thoughts…"
              rows={3}
              className="w-full bg-transparent text-sm text-[#e8e8f0] placeholder:text-[#6b6b8a] resize-none focus:outline-none leading-relaxed"
            />
            <div className="flex justify-end mt-2">
              <button
                onClick={submit}
                disabled={submitting || !text.trim()}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-nebula text-white text-xs font-medium disabled:opacity-50 hover:bg-nebula/80 transition-all"
              >
                <Send className="w-3 h-3" />
                {submitting ? 'Posting…' : 'Post'}
              </button>
            </div>
          </>
        ) : (
          <p className="text-sm text-[#6b6b8a] text-center py-2">
            <Link href="/auth/login" className="text-aurora hover:underline">Sign in</Link> to join the conversation
          </p>
        )}
      </div>

      {/* Comments list */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3 animate-pulse">
              <div className="w-8 h-8 rounded-full bg-[#1e1e30]" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-[#1e1e30] rounded w-32" />
                <div className="h-3 bg-[#1e1e30] rounded w-full" />
                <div className="h-3 bg-[#1e1e30] rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-10 text-[#6b6b8a] text-sm">
          No comments yet — be the first to start the conversation!
        </div>
      ) : (
        <div className="space-y-6">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onReply={(id, author) => setReplyTo({ id, author })}
            />
          ))}
        </div>
      )}
    </section>
  )
}
