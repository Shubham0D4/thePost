'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import dynamic from 'next/dynamic'
import { PublishSettings } from '@/components/editor/PublishSettings'
import { useAutoSave } from '@/lib/hooks/useAutoSave'
import { Feather, Save, Eye, EyeOff, ArrowLeft, Loader2, Check } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import slugify from 'slugify'
import { cn } from '@/lib/utils/cn'

// Lazy-load the heavy editor client-side only
const RichEditor = dynamic(() => import('@/components/editor/RichEditor').then(m => m.RichEditor), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full text-[#6b6b8a] gap-2">
      <Loader2 className="w-4 h-4 animate-spin" /> Loading editor…
    </div>
  ),
})

export default function NewPostPage() {
  const router = useRouter()
  const supabase = createClient()

  // Post state
  const [postId, setPostId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState<Record<string, unknown>>({})
  const [slug, setSlug] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [coverImage, setCoverImage] = useState<string | null>(null)
  const [status, setStatus] = useState<'draft' | 'published'>('draft')
  const [featured, setFeatured] = useState(false)
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [allTags, setAllTags] = useState<Array<{ id: string; name: string; color: string }>>([])

  // UI state
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [showSettings, setShowSettings] = useState(true)

  // Auto-save hook
  const { saveNow } = useAutoSave({
    postId, title, content, coverImage, excerpt, selectedTags, slug,
    enabled: !!postId,
  })

  // Load tags
  useEffect(() => {
    supabase.from('tags').select('id, name, color').then(({ data }) => {
      if (data) setAllTags(data)
    })
  }, [supabase])

  // Auto-generate slug from title
  useEffect(() => {
    if (title && !postId) {
      setSlug(slugify(title, { lower: true, strict: true }))
    }
  }, [title, postId])

  const createInitialDraft = useCallback(async () => {
    if (postId || !title.trim()) return null
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth/login'); return null }

    const { data, error } = await supabase.from('posts').insert({
      author_id: user.id,
      title: title.trim(),
      slug: slugify(title, { lower: true, strict: true }) + '-' + Date.now(),
      content: content,
      status: 'draft',
    }).select('id, slug').single()

    if (error) {
      toast.error('Failed to create draft: ' + error.message)
      return null
    }
    setPostId(data.id)
    setSlug(data.slug)
    toast.success('Draft created ✦', { duration: 1500 })
    return data.id
  }, [postId, title, content, supabase, router])

  const handleSave = useCallback(async () => {
    if (!title.trim()) { toast.error('Title is required'); return }
    setSaving(true)

    let id = postId
    if (!id) {
      id = await createInitialDraft()
      if (!id) { setSaving(false); return }
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setSaving(false); return }

    const { error } = await supabase.from('posts').update({
      title: title.trim(),
      slug,
      content,
      cover_image: coverImage,
      excerpt,
      featured,
      status: 'draft',
      updated_at: new Date().toISOString(),
    }).eq('id', id).eq('author_id', user.id)

    // Upsert tags
    if (id) {
      await supabase.from('post_tags').delete().eq('post_id', id)
      if (selectedTags.length > 0) {
        await supabase.from('post_tags').insert(selectedTags.map(tag_id => ({ post_id: id!, tag_id })))
      }
    }

    setSaving(false)
    if (!error) {
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } else {
      toast.error(error.message)
    }
  }, [postId, title, slug, content, coverImage, excerpt, featured, selectedTags, supabase, createInitialDraft])

  const handlePublish = useCallback(async () => {
    if (!title.trim()) { toast.error('Title is required'); return }
    if (!slug.trim()) { toast.error('Slug is required'); return }
    setSaving(true)

    let id = postId
    if (!id) {
      id = await createInitialDraft()
      if (!id) { setSaving(false); return }
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setSaving(false); return }

    const { error } = await supabase.from('posts').update({
      title: title.trim(),
      slug,
      content,
      cover_image: coverImage,
      excerpt,
      featured,
      status: 'published',
      published_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }).eq('id', id).eq('author_id', user.id)

    // Upsert tags
    if (id) {
      await supabase.from('post_tags').delete().eq('post_id', id)
      if (selectedTags.length > 0) {
        await supabase.from('post_tags').insert(selectedTags.map(tag_id => ({ post_id: id!, tag_id })))
      }
    }

    setSaving(false)
    if (!error) {
      toast.success('Post published! 🚀')
      setStatus('published')
      router.push(`/${slug}`)
    } else {
      toast.error(error.message)
    }
  }, [postId, title, slug, content, coverImage, excerpt, featured, selectedTags, supabase, router, createInitialDraft])

  return (
    <div className="min-h-screen bg-void flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 glass border-b border-[#1e1e30] flex items-center justify-between px-4 h-14 gap-4">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" id="back-to-dashboard" className="p-1.5 rounded-lg text-[#6b6b8a] hover:text-[#e8e8f0] hover:bg-[#1e1e30]/50 transition-all">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex items-center gap-2">
            <Feather className="w-4 h-4 text-nebula" />
            <span className="text-sm font-medium text-[#6b6b8a]">
              {postId ? 'Editing draft' : 'New post'}
            </span>
            {saved && (
              <span className="flex items-center gap-1 text-xs text-aurora animate-fade-in">
                <Check className="w-3 h-3" /> Saved
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="toggle-preview"
            onClick={() => setShowPreview(!showPreview)}
            className={cn(
              'p-1.5 rounded-lg text-sm transition-all flex items-center gap-1.5',
              showPreview ? 'text-aurora bg-aurora/10' : 'text-[#6b6b8a] hover:text-[#e8e8f0] hover:bg-[#1e1e30]/50'
            )}
          >
            {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span className="hidden sm:inline text-xs">{showPreview ? 'Edit' : 'Preview'}</span>
          </button>
          <button
            id="manual-save"
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass border border-[#1e1e30] text-[#6b6b8a] text-xs hover:text-[#e8e8f0] transition-all disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Save
          </button>
          <button
            id="publish-top-btn"
            onClick={handlePublish}
            disabled={saving}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-nebula text-white text-xs font-medium hover:bg-nebula/80 transition-all shadow-star disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
            {status === 'published' ? 'Update' : 'Publish'}
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Editor Area */}
        <div className={cn(
          'flex-1 flex flex-col overflow-hidden transition-all',
          showSettings ? 'mr-0 lg:mr-80' : ''
        )}>
          {/* Title */}
          <div className="px-8 pt-10 pb-4 max-w-3xl mx-auto w-full">
            <textarea
              id="post-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Your post title…"
              rows={1}
              className="w-full bg-transparent text-4xl font-display font-bold text-[#e8e8f0] placeholder:text-[#2a2a3c] resize-none focus:outline-none leading-tight"
              onInput={(e) => {
                const t = e.target as HTMLTextAreaElement
                t.style.height = 'auto'
                t.style.height = t.scrollHeight + 'px'
              }}
            />
            {slug && (
              <p className="text-xs text-[#6b6b8a] mt-2 font-mono">/{slug}</p>
            )}
          </div>

          {/* Editor */}
          <div className="flex-1 px-8 max-w-3xl mx-auto w-full overflow-y-auto pb-20">
            <RichEditor
              content={Object.keys(content).length > 0 ? content : null}
              onChange={setContent}
              editable={!showPreview}
            />
          </div>
        </div>

        {/* Publish Settings Sidebar */}
        {showSettings && (
          <aside className="hidden lg:flex flex-col w-80 fixed right-0 top-14 bottom-0 border-l border-[#1e1e30] bg-[#0d0d14]/95">
            <div className="px-4 py-3 border-b border-[#1e1e30] flex items-center justify-between">
              <h2 className="text-xs font-semibold text-[#6b6b8a] uppercase tracking-wider">Post Settings</h2>
              <button onClick={() => setShowSettings(false)} className="text-[#6b6b8a] hover:text-[#e8e8f0]">
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <PublishSettings
                title={title}
                slug={slug}
                setSlug={setSlug}
                excerpt={excerpt}
                setExcerpt={setExcerpt}
                coverImage={coverImage}
                setCoverImage={setCoverImage}
                status={status}
                setStatus={setStatus}
                featured={featured}
                setFeatured={setFeatured}
                selectedTags={selectedTags}
                setSelectedTags={setSelectedTags}
                allTags={allTags}
                onSave={handleSave}
                onPublish={handlePublish}
                saving={saving}
              />
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}
