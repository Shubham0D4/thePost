'use client'

import { useCallback, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface AutoSaveOptions {
  postId: string | null
  title: string
  content: Record<string, unknown>
  coverImage: string | null
  excerpt: string
  selectedTags: string[]
  slug: string
  intervalMs?: number
  enabled?: boolean
}

interface AutoSaveReturn {
  saveNow: () => Promise<boolean>
  isSaving: boolean
}

export function useAutoSave(options: AutoSaveOptions): AutoSaveReturn {
  const { postId, title, content, coverImage, excerpt, selectedTags, slug, intervalMs = 30_000, enabled = true } = options
  const isSavingRef = useRef(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const supabase = createClient()

  const save = useCallback(async (): Promise<boolean> => {
    if (!enabled || isSavingRef.current) return false
    if (!title.trim()) return false

    isSavingRef.current = true
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return false

      const payload = {
        title,
        content,
        cover_image: coverImage,
        excerpt,
        slug,
        status: 'draft' as const,
        updated_at: new Date().toISOString(),
      }

      if (postId) {
        // Update existing draft
        const { error } = await supabase
          .from('posts')
          .update(payload)
          .eq('id', postId)
          .eq('author_id', user.id)
        if (error) throw error
      } else {
        // This case is handled by the page — we only auto-save existing drafts
        return false
      }

      return true
    } catch (err) {
      console.error('AutoSave error:', err)
      return false
    } finally {
      isSavingRef.current = false
    }
  }, [postId, title, content, coverImage, excerpt, slug, enabled, supabase])

  // Set up interval
  useEffect(() => {
    if (!enabled || !postId) return
    timerRef.current = setInterval(async () => {
      const ok = await save()
      if (ok) {
        // Subtle toast that auto-dismisses
        toast.success('Draft saved', { duration: 1500, position: 'bottom-right' })
      }
    }, intervalMs)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [save, intervalMs, enabled, postId])

  return {
    saveNow: save,
    isSaving: isSavingRef.current,
  }
}
