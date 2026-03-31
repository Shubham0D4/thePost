'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import CharacterCount from '@tiptap/extension-character-count'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import Typography from '@tiptap/extension-typography'
import TextAlign from '@tiptap/extension-text-align'
import Highlight from '@tiptap/extension-highlight'
import Subscript from '@tiptap/extension-subscript'
import Superscript from '@tiptap/extension-superscript'
import { Table, TableRow, TableHeader, TableCell } from '@tiptap/extension-table'
import Youtube from '@tiptap/extension-youtube'
import { common, createLowlight } from 'lowlight'
import { EditorToolbar } from './EditorToolbar'
import { SlashCommand } from './SlashCommand'
import { BubbleToolbar } from './BubbleToolbar'
import { useCallback, useEffect } from 'react'

const lowlight = createLowlight(common)

interface RichEditorProps {
  content?: Record<string, unknown> | null
  onChange?: (json: Record<string, unknown>) => void
  placeholder?: string
  editable?: boolean
}

export function RichEditor({
  content,
  onChange,
  placeholder = 'Start writing your post… or type / for commands',
  editable = true,
}: RichEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false, // replaced by CodeBlockLowlight
      }),
      CodeBlockLowlight.configure({ lowlight }),
      Image.configure({ allowBase64: true, HTMLAttributes: { class: 'rounded-xl my-6 w-full' } }),
      Link.configure({ openOnClick: false, HTMLAttributes: { class: 'text-aurora underline decoration-dotted hover:text-star' } }),
      Placeholder.configure({ placeholder }),
      CharacterCount,
      Typography,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Highlight.configure({ multicolor: true }),
      Subscript,
      Superscript,
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Youtube.configure({ controls: false, nocookie: true }),
      SlashCommand,
    ],
    content: content || undefined,
    editable,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getJSON() as Record<string, unknown>)
    },
    editorProps: {
      attributes: {
        class: 'prose-space min-h-[500px] outline-none px-2 py-4',
      },
    },
  })

  // Sync external content changes (e.g. loading a saved draft)
  useEffect(() => {
    if (editor && content && JSON.stringify(editor.getJSON()) !== JSON.stringify(content)) {
      editor.commands.setContent(content as any)
    }
  }, [content, editor])

  const wordCount = editor?.storage.characterCount?.words() ?? 0
  const charCount = editor?.storage.characterCount?.characters() ?? 0
  const readTime = Math.max(1, Math.ceil(wordCount / 200))

  return (
    <div className="flex flex-col h-full">
      {editable && editor && <EditorToolbar editor={editor} />}
      {editable && editor && <BubbleToolbar editor={editor} />}

      <div className="flex-1 overflow-y-auto">
        <EditorContent editor={editor} />
      </div>

      {editable && (
        <div className="flex items-center justify-between px-4 py-2 border-t border-[#1e1e30] text-xs text-[#6b6b8a] bg-[#0d0d14]/50">
          <div className="flex items-center gap-4">
            <span id="editor-word-count">{wordCount.toLocaleString()} words</span>
            <span>{charCount.toLocaleString()} characters</span>
          </div>
          <span id="editor-read-time">~{readTime} min read</span>
        </div>
      )}
    </div>
  )
}
