'use client'

import { type Editor } from '@tiptap/react'
import {
  Bold, Italic, Underline, Strikethrough, Code, Heading1, Heading2, Heading3,
  AlignLeft, AlignCenter, AlignRight, AlignJustify,
  List, ListOrdered, CheckSquare, Quote, Minus, Table as TableIcon,
  Image as ImageIcon, Youtube, Link2, Link2Off,
  Subscript, Superscript, Highlighter, Undo, Redo, RemoveFormatting,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { useCallback, useRef } from 'react'
import { toast } from 'sonner'

interface Props { editor: Editor }

type ToolbarItem =
  | { type: 'button'; id: string; icon: React.ReactNode; title: string; action: () => void; active?: boolean; disabled?: boolean }
  | { type: 'divider' }

export function EditorToolbar({ editor }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const addImage = useCallback(async (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('bucket', 'editor-uploads')
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      if (!res.ok) throw new Error('Upload failed')
      const { url } = await res.json()
      editor.chain().focus().setImage({ src: url }).run()
    } catch {
      // fallback: base64 for now
      const reader = new FileReader()
      reader.onload = (e) => {
        editor.chain().focus().setImage({ src: e.target?.result as string }).run()
      }
      reader.readAsDataURL(file)
      toast.warning('Image inserted as Base64 — configure Supabase storage for CDN URLs')
    }
  }, [editor])

  const setLink = useCallback(() => {
    const prev = editor.getAttributes('link').href
    const url = window.prompt('URL', prev)
    if (url === null) return
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }, [editor])

  const addYoutube = useCallback(() => {
    const url = window.prompt('YouTube URL')
    if (url) editor.commands.setYoutubeVideo({ src: url })
  }, [editor])

  const addTable = useCallback(() => {
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
  }, [editor])

  const groups: ToolbarItem[][] = [
    [
      { type: 'button', id: 'tb-undo', icon: <Undo className="w-3.5 h-3.5" />, title: 'Undo', action: () => editor.chain().focus().undo().run(), disabled: !editor.can().undo() },
      { type: 'button', id: 'tb-redo', icon: <Redo className="w-3.5 h-3.5" />, title: 'Redo', action: () => editor.chain().focus().redo().run(), disabled: !editor.can().redo() },
    ],
    [
      { type: 'button', id: 'tb-h1', icon: <Heading1 className="w-3.5 h-3.5" />, title: 'Heading 1', action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(), active: editor.isActive('heading', { level: 1 }) },
      { type: 'button', id: 'tb-h2', icon: <Heading2 className="w-3.5 h-3.5" />, title: 'Heading 2', action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive('heading', { level: 2 }) },
      { type: 'button', id: 'tb-h3', icon: <Heading3 className="w-3.5 h-3.5" />, title: 'Heading 3', action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), active: editor.isActive('heading', { level: 3 }) },
    ],
    [
      { type: 'button', id: 'tb-bold', icon: <Bold className="w-3.5 h-3.5" />, title: 'Bold (⌘B)', action: () => editor.chain().focus().toggleBold().run(), active: editor.isActive('bold') },
      { type: 'button', id: 'tb-italic', icon: <Italic className="w-3.5 h-3.5" />, title: 'Italic (⌘I)', action: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive('italic') },
      { type: 'button', id: 'tb-strike', icon: <Strikethrough className="w-3.5 h-3.5" />, title: 'Strikethrough', action: () => editor.chain().focus().toggleStrike().run(), active: editor.isActive('strike') },
      { type: 'button', id: 'tb-code', icon: <Code className="w-3.5 h-3.5" />, title: 'Inline Code', action: () => editor.chain().focus().toggleCode().run(), active: editor.isActive('code') },
      { type: 'button', id: 'tb-highlight', icon: <Highlighter className="w-3.5 h-3.5" />, title: 'Highlight', action: () => editor.chain().focus().toggleHighlight().run(), active: editor.isActive('highlight') },
    ],
    [
      { type: 'button', id: 'tb-align-left', icon: <AlignLeft className="w-3.5 h-3.5" />, title: 'Align Left', action: () => editor.chain().focus().setTextAlign('left').run(), active: editor.isActive({ textAlign: 'left' }) },
      { type: 'button', id: 'tb-align-center', icon: <AlignCenter className="w-3.5 h-3.5" />, title: 'Align Center', action: () => editor.chain().focus().setTextAlign('center').run(), active: editor.isActive({ textAlign: 'center' }) },
      { type: 'button', id: 'tb-align-right', icon: <AlignRight className="w-3.5 h-3.5" />, title: 'Align Right', action: () => editor.chain().focus().setTextAlign('right').run(), active: editor.isActive({ textAlign: 'right' }) },
    ],
    [
      { type: 'button', id: 'tb-ul', icon: <List className="w-3.5 h-3.5" />, title: 'Bullet List', action: () => editor.chain().focus().toggleBulletList().run(), active: editor.isActive('bulletList') },
      { type: 'button', id: 'tb-ol', icon: <ListOrdered className="w-3.5 h-3.5" />, title: 'Ordered List', action: () => editor.chain().focus().toggleOrderedList().run(), active: editor.isActive('orderedList') },
      { type: 'button', id: 'tb-quote', icon: <Quote className="w-3.5 h-3.5" />, title: 'Blockquote', action: () => editor.chain().focus().toggleBlockquote().run(), active: editor.isActive('blockquote') },
      { type: 'button', id: 'tb-hr', icon: <Minus className="w-3.5 h-3.5" />, title: 'Horizontal Rule', action: () => editor.chain().focus().setHorizontalRule().run() },
    ],
    [
      { type: 'button', id: 'tb-link', icon: <Link2 className="w-3.5 h-3.5" />, title: 'Add Link', action: setLink, active: editor.isActive('link') },
      { type: 'button', id: 'tb-unlink', icon: <Link2Off className="w-3.5 h-3.5" />, title: 'Remove Link', action: () => editor.chain().focus().unsetLink().run(), disabled: !editor.isActive('link') },
      { type: 'button', id: 'tb-image', icon: <ImageIcon className="w-3.5 h-3.5" />, title: 'Insert Image', action: () => fileInputRef.current?.click() },
      { type: 'button', id: 'tb-youtube', icon: <Youtube className="w-3.5 h-3.5" />, title: 'Embed YouTube', action: addYoutube },
      { type: 'button', id: 'tb-table', icon: <TableIcon className="w-3.5 h-3.5" />, title: 'Insert Table', action: addTable },
    ],
    [
      { type: 'button', id: 'tb-sub', icon: <Subscript className="w-3.5 h-3.5" />, title: 'Subscript', action: () => editor.chain().focus().toggleSubscript().run(), active: editor.isActive('subscript') },
      { type: 'button', id: 'tb-sup', icon: <Superscript className="w-3.5 h-3.5" />, title: 'Superscript', action: () => editor.chain().focus().toggleSuperscript().run(), active: editor.isActive('superscript') },
      { type: 'button', id: 'tb-clear', icon: <RemoveFormatting className="w-3.5 h-3.5" />, title: 'Clear Formatting', action: () => editor.chain().focus().clearNodes().unsetAllMarks().run() },
    ],
  ]

  return (
    <div className="sticky top-0 z-20 flex flex-wrap items-center gap-0.5 px-3 py-2 bg-[#0d0d14]/95 backdrop-blur border-b border-[#1e1e30]">
      {groups.map((group, gi) => (
        <span key={gi} className="flex items-center">
          {gi > 0 && <span className="w-px h-4 bg-[#1e1e30] mx-1.5" />}
          {group.map((item) => {
            if (item.type === 'divider') return <span key="div" className="w-px h-4 bg-[#1e1e30] mx-1.5" />
            return (
              <button
                key={item.id}
                id={item.id}
                title={item.title}
                disabled={item.disabled}
                onClick={item.action}
                className={cn(
                  'p-1.5 rounded-md transition-all text-[#6b6b8a] hover:text-[#e8e8f0] hover:bg-[#1e1e30]',
                  item.active && 'bg-nebula/20 text-star',
                  item.disabled && 'opacity-30 cursor-not-allowed'
                )}
              >
                {item.icon}
              </button>
            )
          })}
        </span>
      ))}

      {/* Hidden file input for image upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        id="editor-image-upload"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) addImage(file)
          e.target.value = ''
        }}
      />
    </div>
  )
}
