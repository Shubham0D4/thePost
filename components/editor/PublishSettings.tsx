'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils/cn'
import {
  Upload, X, Tag, Globe, Lock, Calendar, Star, FileText, Search, ChevronDown,
} from 'lucide-react'
import { toast } from 'sonner'
import slugify from 'slugify'

interface PublishSettingsProps {
  title: string
  slug: string
  setSlug: (v: string) => void
  excerpt: string
  setExcerpt: (v: string) => void
  coverImage: string | null
  setCoverImage: (v: string | null) => void
  status: 'draft' | 'published'
  setStatus: (v: 'draft' | 'published') => void
  featured: boolean
  setFeatured: (v: boolean) => void
  selectedTags: string[]
  setSelectedTags: (v: string[]) => void
  allTags: Array<{ id: string; name: string; color: string }>
  onSave: () => void
  onPublish: () => void
  saving: boolean
}

export function PublishSettings({
  title, slug, setSlug, excerpt, setExcerpt, coverImage, setCoverImage,
  status, setStatus, featured, setFeatured, selectedTags, setSelectedTags,
  allTags, onSave, onPublish, saving,
}: PublishSettingsProps) {
  const [uploading, setUploading] = useState(false)
  const [tagSearch, setTagSearch] = useState('')
  const supabase = createClient()

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('bucket', 'covers')
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      if (!res.ok) throw new Error('Upload failed')
      const { url } = await res.json()
      setCoverImage(url)
      toast.success('Cover image uploaded!')
    } catch {
      toast.error('Failed to upload cover image')
    } finally {
      setUploading(false)
    }
  }, [setCoverImage])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  })

  const autoSlug = () => {
    if (title) setSlug(slugify(title, { lower: true, strict: true }))
  }

  const filteredTags = allTags.filter(
    (t) => t.name.toLowerCase().includes(tagSearch.toLowerCase()) && !selectedTags.includes(t.id)
  )

  const toggleTag = (id: string) => {
    if (selectedTags.includes(id)) {
      setSelectedTags(selectedTags.filter((t) => t !== id))
    } else if (selectedTags.length < 5) {
      setSelectedTags([...selectedTags, id])
    } else {
      toast.warning('Maximum 5 tags per post')
    }
  }

  return (
    <div className="flex flex-col gap-5 p-4 overflow-y-auto h-full">
      {/* Status Toggle */}
      <div className="glass rounded-xl p-4 border border-[#1e1e30]">
        <h3 className="text-xs font-semibold text-[#6b6b8a] uppercase tracking-wider mb-3">Status</h3>
        <div className="grid grid-cols-2 gap-2">
          {(['draft', 'published'] as const).map((s) => (
            <button
              key={s}
              id={`status-${s}`}
              onClick={() => setStatus(s)}
              className={cn(
                'flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all',
                status === s
                  ? s === 'published' ? 'bg-aurora/20 text-aurora border border-aurora/30' : 'bg-nebula/20 text-star border border-nebula/30'
                  : 'bg-[#0d0d14] text-[#6b6b8a] border border-[#1e1e30] hover:text-[#e8e8f0]'
              )}
            >
              {s === 'published' ? <Globe className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Cover Image */}
      <div className="glass rounded-xl p-4 border border-[#1e1e30]">
        <h3 className="text-xs font-semibold text-[#6b6b8a] uppercase tracking-wider mb-3">Cover Image</h3>
        {coverImage ? (
          <div className="relative group rounded-lg overflow-hidden">
            <img src={coverImage} alt="Cover" className="w-full h-28 object-cover" />
            <button
              onClick={() => setCoverImage(null)}
              id="remove-cover"
              className="absolute top-2 right-2 p-1 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div
            {...getRootProps()}
            id="cover-dropzone"
            className={cn(
              'border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all',
              isDragActive ? 'border-nebula bg-nebula/10' : 'border-[#1e1e30] hover:border-nebula/50 hover:bg-nebula/5'
            )}
          >
            <input {...getInputProps()} id="cover-file-input" />
            <Upload className={cn('w-6 h-6 mx-auto mb-2', uploading ? 'text-nebula animate-pulse-glow' : 'text-[#6b6b8a]')} />
            <p className="text-xs text-[#6b6b8a]">
              {uploading ? 'Uploading…' : isDragActive ? 'Drop here!' : 'Drag & drop or click'}
            </p>
          </div>
        )}
      </div>

      {/* Slug */}
      <div className="glass rounded-xl p-4 border border-[#1e1e30]">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold text-[#6b6b8a] uppercase tracking-wider">Slug</h3>
          <button onClick={autoSlug} className="text-xs text-aurora hover:underline">Auto-generate</button>
        </div>
        <input
          id="post-slug"
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
          placeholder="my-post-slug"
          className="w-full px-3 py-2 text-sm rounded-lg bg-[#0d0d14] border border-[#1e1e30] text-[#e8e8f0] placeholder:text-[#6b6b8a] focus:outline-none focus:border-nebula/60 font-mono"
        />
        <p className="text-xs text-[#6b6b8a] mt-1.5">thepost.app/<span className="text-aurora">{slug || 'your-post-slug'}</span></p>
      </div>

      {/* Excerpt */}
      <div className="glass rounded-xl p-4 border border-[#1e1e30]">
        <h3 className="text-xs font-semibold text-[#6b6b8a] uppercase tracking-wider mb-2">Excerpt</h3>
        <textarea
          id="post-excerpt"
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="A short summary of your post…"
          rows={3}
          maxLength={300}
          className="w-full px-3 py-2 text-sm rounded-lg bg-[#0d0d14] border border-[#1e1e30] text-[#e8e8f0] placeholder:text-[#6b6b8a] focus:outline-none focus:border-nebula/60 resize-none"
        />
        <p className="text-xs text-[#6b6b8a] mt-1 text-right">{excerpt.length}/300</p>
      </div>

      {/* Tags */}
      <div className="glass rounded-xl p-4 border border-[#1e1e30]">
        <h3 className="text-xs font-semibold text-[#6b6b8a] uppercase tracking-wider mb-3">Tags <span className="text-nebula">{selectedTags.length}/5</span></h3>
        {selectedTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {selectedTags.map((id) => {
              const tag = allTags.find((t) => t.id === id)
              if (!tag) return null
              return (
                <span key={id} className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-[#1e1e30] text-[#e8e8f0]">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: tag.color }} />
                  {tag.name}
                  <button onClick={() => toggleTag(id)} className="text-[#6b6b8a] hover:text-red-400 ml-0.5"><X className="w-3 h-3" /></button>
                </span>
              )
            })}
          </div>
        )}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#6b6b8a]" />
          <input
            id="tag-search"
            value={tagSearch}
            onChange={(e) => setTagSearch(e.target.value)}
            placeholder="Search tags…"
            className="w-full pl-8 pr-3 py-2 text-xs rounded-lg bg-[#0d0d14] border border-[#1e1e30] text-[#e8e8f0] placeholder:text-[#6b6b8a] focus:outline-none focus:border-nebula/60"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2 max-h-32 overflow-y-auto">
          {filteredTags.map((tag) => (
            <button
              key={tag.id}
              onClick={() => toggleTag(tag.id)}
              className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-[#0d0d14] border border-[#1e1e30] text-[#6b6b8a] hover:border-nebula/40 hover:text-[#e8e8f0] transition-all"
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: tag.color }} />
              {tag.name}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Toggle */}
      <div className="glass rounded-xl p-4 border border-[#1e1e30] flex items-center justify-between">
        <div>
          <div className="text-sm font-medium text-[#e8e8f0] flex items-center gap-1.5">
            <Star className="w-4 h-4 text-supernova" /> Featured Post
          </div>
          <div className="text-xs text-[#6b6b8a] mt-0.5">Show on homepage hero</div>
        </div>
        <button
          id="toggle-featured"
          onClick={() => setFeatured(!featured)}
          className={cn(
            'w-10 h-6 rounded-full transition-all relative',
            featured ? 'bg-supernova' : 'bg-[#1e1e30]'
          )}
        >
          <span className={cn('absolute top-1 w-4 h-4 rounded-full bg-white transition-all', featured ? 'left-5' : 'left-1')} />
        </button>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col gap-2 sticky bottom-0 pt-2 bg-gradient-to-t from-[#050508] to-transparent">
        <button
          id="publish-btn"
          onClick={onPublish}
          disabled={saving}
          className="w-full py-2.5 rounded-xl bg-nebula text-white text-sm font-medium hover:bg-nebula/80 transition-all shadow-star disabled:opacity-50"
        >
          {status === 'published' ? 'Update Post' : 'Publish Now'}
        </button>
        <button
          id="save-draft-btn"
          onClick={onSave}
          disabled={saving}
          className="w-full py-2.5 rounded-xl glass border border-[#1e1e30] text-[#6b6b8a] text-sm hover:text-[#e8e8f0] transition-all disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save Draft'}
        </button>
      </div>
    </div>
  )
}
