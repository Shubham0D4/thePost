'use client'

import { Extension } from '@tiptap/core'
import { ReactRenderer } from '@tiptap/react'
import Suggestion, { type SuggestionOptions } from '@tiptap/suggestion'
import tippy, { type Instance } from 'tippy.js'
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react'
import {
  Heading1, Heading2, Heading3, Heading4,
  List, ListOrdered, CheckSquare, Quote,
  Code, Minus, Table, Image, Youtube, AlignLeft,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'

// ─── Command List ────────────────────────────────────────────────────────────
const COMMANDS = [
  { title: 'Heading 1', icon: <Heading1 className="w-4 h-4" />, desc: 'Big section heading', command: (editor: any) => editor.chain().focus().toggleHeading({ level: 1 }).run() },
  { title: 'Heading 2', icon: <Heading2 className="w-4 h-4" />, desc: 'Medium section heading', command: (editor: any) => editor.chain().focus().toggleHeading({ level: 2 }).run() },
  { title: 'Heading 3', icon: <Heading3 className="w-4 h-4" />, desc: 'Small section heading', command: (editor: any) => editor.chain().focus().toggleHeading({ level: 3 }).run() },
  { title: 'Bullet List', icon: <List className="w-4 h-4" />, desc: 'Create a simple bullet list', command: (editor: any) => editor.chain().focus().toggleBulletList().run() },
  { title: 'Ordered List', icon: <ListOrdered className="w-4 h-4" />, desc: 'Create a numbered list', command: (editor: any) => editor.chain().focus().toggleOrderedList().run() },
  { title: 'Task List', icon: <CheckSquare className="w-4 h-4" />, desc: 'Checkbox task list', command: (editor: any) => editor.chain().focus().toggleOrderedList().run() },
  { title: 'Blockquote', icon: <Quote className="w-4 h-4" />, desc: 'Insert a blockquote', command: (editor: any) => editor.chain().focus().toggleBlockquote().run() },
  { title: 'Code Block', icon: <Code className="w-4 h-4" />, desc: 'Add syntax-highlighted code', command: (editor: any) => editor.chain().focus().toggleCodeBlock().run() },
  { title: 'Divider', icon: <Minus className="w-4 h-4" />, desc: 'Horizontal divider line', command: (editor: any) => editor.chain().focus().setHorizontalRule().run() },
  { title: 'Table', icon: <Table className="w-4 h-4" />, desc: 'Insert a 3×3 table', command: (editor: any) => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
  { title: 'Image', icon: <Image className="w-4 h-4" />, desc: 'Upload or embed image', command: (editor: any) => { const url = window.prompt('Image URL'); if (url) editor.chain().focus().setImage({ src: url }).run() } },
  { title: 'YouTube', icon: <Youtube className="w-4 h-4" />, desc: 'Embed a YouTube video', command: (editor: any) => { const url = window.prompt('YouTube URL'); if (url) editor.commands.setYoutubeVideo({ src: url }) } },
]

// ─── Command Menu Component ───────────────────────────────────────────────────
interface CommandListProps {
  items: typeof COMMANDS
  command: (item: typeof COMMANDS[0]) => void
}

export const CommandList = forwardRef<{ onKeyDown: (e: KeyboardEvent) => boolean }, CommandListProps>(
  ({ items, command }, ref) => {
    const [selected, setSelected] = useState(0)

    useEffect(() => setSelected(0), [items])

    useImperativeHandle(ref, () => ({
      onKeyDown: (e: KeyboardEvent) => {
        if (e.key === 'ArrowUp') { setSelected((s) => (s - 1 + items.length) % items.length); return true }
        if (e.key === 'ArrowDown') { setSelected((s) => (s + 1) % items.length); return true }
        if (e.key === 'Enter') { command(items[selected]); return true }
        return false
      },
    }))

    if (!items.length) return (
      <div className="glass-elevated rounded-xl p-3 border border-[#1e1e30] shadow-nebula text-[#6b6b8a] text-sm">
        No commands found
      </div>
    )

    return (
      <div className="glass-elevated rounded-xl border border-[#1e1e30] shadow-nebula overflow-hidden w-64 animate-fade-in">
        <div className="px-3 py-2 border-b border-[#1e1e30]">
          <span className="text-xs text-[#6b6b8a] uppercase tracking-wider">Commands</span>
        </div>
        <ul className="max-h-72 overflow-y-auto py-1">
          {items.map((item, i) => (
            <li key={item.title}>
              <button
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2 text-left transition-colors',
                  i === selected
                    ? 'bg-nebula/10 text-star'
                    : 'text-[#e8e8f0] hover:bg-[#1e1e30]/60'
                )}
                onClick={() => command(item)}
              >
                <span className="w-7 h-7 rounded-md bg-[#1e1e30] flex items-center justify-center shrink-0 text-[#6b6b8a]">
                  {item.icon}
                </span>
                <div>
                  <div className="text-sm font-medium">{item.title}</div>
                  <div className="text-xs text-[#6b6b8a]">{item.desc}</div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    )
  }
)
CommandList.displayName = 'CommandList'

// ─── Slash Command Extension ──────────────────────────────────────────────────
export const SlashCommand = Extension.create({
  name: 'slashCommand',
  addOptions() {
    return { suggestion: {} as Partial<SuggestionOptions> }
  },
  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        char: '/',
        command: ({ editor, range, props }) => {
          props.command(editor)
          editor.chain().focus().deleteRange(range).run()
        },
        items: ({ query }: { query: string }) =>
          COMMANDS.filter((c) => c.title.toLowerCase().includes(query.toLowerCase())),
        render: () => {
          let component: ReactRenderer
          let popup: Instance[]

          return {
            onStart: (props) => {
              component = new ReactRenderer(CommandList, {
                props,
                editor: props.editor,
              })
              popup = tippy('body', {
                getReferenceClientRect: props.clientRect as any,
                appendTo: () => document.body,
                content: component.element,
                showOnCreate: true,
                interactive: true,
                trigger: 'manual',
                placement: 'bottom-start',
              })
            },
            onUpdate: (props) => {
              component.updateProps(props)
              popup[0].setProps({ getReferenceClientRect: props.clientRect as any })
            },
            onKeyDown: (props) => {
              if (props.event.key === 'Escape') { popup[0].hide(); return true }
              return (component.ref as any)?.onKeyDown(props.event)
            },
            onExit: () => {
              popup[0].destroy()
              component.destroy()
            },
          }
        },
      }),
    ]
  },
})
