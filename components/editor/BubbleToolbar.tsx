'use client'

import { type Editor } from '@tiptap/react'
import { Bold, Italic, Code, Link2, Highlighter } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { useCallback, useEffect, useRef, useState } from 'react'

interface Props { editor: Editor }

export function BubbleToolbar({ editor }: Props) {
  const [show, setShow] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const update = () => {
      const { from, to } = editor.state.selection
      if (from === to || !editor.isFocused) { setShow(false); return }
      const domSelection = window.getSelection()
      if (!domSelection || domSelection.rangeCount === 0) { setShow(false); return }
      const range = domSelection.getRangeAt(0)
      const rect = range.getBoundingClientRect()
      if (rect.width === 0) { setShow(false); return }
      const menuWidth = 220
      setPos({
        top: rect.top + window.scrollY - (ref.current?.offsetHeight ?? 44) - 8,
        left: Math.min(
          Math.max(rect.left + window.scrollX + rect.width / 2 - menuWidth / 2, 8),
          window.innerWidth - menuWidth - 8
        ),
      })
      setShow(true)
    }

    editor.on('selectionUpdate', update)
    editor.on('focus', update)
    editor.on('blur', () => setTimeout(() => setShow(false), 150))
    return () => {
      editor.off('selectionUpdate', update)
      editor.off('focus', update)
    }
  }, [editor])

  const setLink = useCallback(() => {
    const prev = editor.getAttributes('link').href
    const url = window.prompt('URL', prev)
    if (url === null) return
    if (url === '') { editor.chain().focus().extendMarkRange('link').unsetLink().run(); return }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }, [editor])

  const items = [
    { icon: <Bold className="w-3.5 h-3.5" />, title: 'Bold', action: () => editor.chain().focus().toggleBold().run(), active: editor.isActive('bold') },
    { icon: <Italic className="w-3.5 h-3.5" />, title: 'Italic', action: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive('italic') },
    { icon: <Code className="w-3.5 h-3.5" />, title: 'Code', action: () => editor.chain().focus().toggleCode().run(), active: editor.isActive('code') },
    { icon: <Link2 className="w-3.5 h-3.5" />, title: 'Link', action: setLink, active: editor.isActive('link') },
    { icon: <Highlighter className="w-3.5 h-3.5" />, title: 'Highlight', action: () => editor.chain().focus().toggleHighlight().run(), active: editor.isActive('highlight') },
  ]

  if (!show) return null

  return (
    <div
      ref={ref}
      style={{ position: 'fixed', top: pos.top, left: pos.left, zIndex: 9999 }}
      className="flex items-center gap-0.5 p-1 glass-elevated rounded-lg shadow-nebula border border-[#1e1e30] animate-fade-in"
      onMouseDown={(e) => e.preventDefault()}
    >
      {items.map((item) => (
        <button
          key={item.title}
          title={item.title}
          onClick={item.action}
          className={cn(
            'p-1.5 rounded-md transition-all text-[#6b6b8a] hover:text-[#e8e8f0] hover:bg-[#1e1e30]',
            item.active && 'bg-nebula/20 text-star'
          )}
        >
          {item.icon}
        </button>
      ))}
    </div>
  )
}
