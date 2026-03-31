'use client'

import { useEffect, useState, useCallback } from 'react'
import { List } from 'lucide-react'

interface Heading {
  id: string
  text: string
  level: number
}

export function TableOfContents() {
  const [headings, setHeadings] = useState<Heading[]>([])
  const [active, setActive] = useState<string>('')

  useEffect(() => {
    const article = document.querySelector('.prose-space')
    if (!article) return

    const els = Array.from(article.querySelectorAll('h1, h2, h3, h4')) as HTMLElement[]
    const heads: Heading[] = els.map((el, i) => {
      if (!el.id) el.id = `heading-${i}`
      return { id: el.id, text: el.textContent ?? '', level: parseInt(el.tagName[1]) }
    })
    setHeadings(heads)

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id)
        }
      },
      { rootMargin: '-20% 0% -70% 0%' }
    )
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const scrollTo = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  if (headings.length < 2) return null

  return (
    <nav className="glass rounded-xl border border-[#1e1e30] p-4 sticky top-24">
      <div className="flex items-center gap-2 mb-3 text-xs font-semibold text-[#6b6b8a] uppercase tracking-wider">
        <List className="w-3.5 h-3.5" /> Contents
      </div>
      <ul className="space-y-1">
        {headings.map((h) => (
          <li key={h.id}>
            <button
              onClick={() => scrollTo(h.id)}
              className={`w-full text-left text-xs leading-relaxed transition-colors py-0.5 hover:text-aurora
                ${h.level === 1 ? 'pl-0' : h.level === 2 ? 'pl-3' : h.level === 3 ? 'pl-6' : 'pl-9'}
                ${active === h.id ? 'text-aurora font-medium' : 'text-[#6b6b8a]'}
              `}
            >
              {h.text}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
