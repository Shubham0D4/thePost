/**
 * Converts Tiptap JSON content to rendered HTML string for server-side rendering.
 * This is a lightweight server-side renderer — no Tiptap dependency needed.
 */

type TiptapNode = {
  type: string
  attrs?: Record<string, any>
  content?: TiptapNode[]
  text?: string
  marks?: Array<{ type: string; attrs?: Record<string, any> }>
}

function renderMark(text: string, mark: { type: string; attrs?: Record<string, any> }): string {
  switch (mark.type) {
    case 'bold':        return `<strong>${text}</strong>`
    case 'italic':      return `<em>${text}</em>`
    case 'strike':      return `<s>${text}</s>`
    case 'code':        return `<code>${text}</code>`
    case 'underline':   return `<u>${text}</u>`
    case 'subscript':   return `<sub>${text}</sub>`
    case 'superscript': return `<sup>${text}</sup>`
    case 'highlight':
      return `<mark style="background-color:${mark.attrs?.color ?? 'rgba(124,58,237,0.25)'}">${text}</mark>`
    case 'link':
      return `<a href="${mark.attrs?.href ?? '#'}" target="${mark.attrs?.target ?? '_blank'}" rel="noopener noreferrer">${text}</a>`
    case 'textStyle':
      return mark.attrs?.color ? `<span style="color:${mark.attrs.color}">${text}</span>` : text
    default: return text
  }
}

function renderNode(node: TiptapNode): string {
  if (node.type === 'text') {
    let t = (node.text ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    if (node.marks) t = node.marks.reduce((acc, m) => renderMark(acc, m), t)
    return t
  }

  const inner = (node.content ?? []).map(renderNode).join('')
  const align = node.attrs?.textAlign ? ` style="text-align:${node.attrs.textAlign}"` : ''

  switch (node.type) {
    case 'doc':         return inner
    case 'paragraph':   return `<p${align}>${inner || '<br/>'}</p>`
    case 'heading':     return `<h${node.attrs?.level ?? 2}${align}>${inner}</h${node.attrs?.level ?? 2}>`
    case 'bulletList':  return `<ul>${inner}</ul>`
    case 'orderedList': return `<ol>${inner}</ol>`
    case 'listItem':    return `<li>${inner}</li>`
    case 'taskList':    return `<ul data-type="taskList">${inner}</ul>`
    case 'taskItem':
      return `<li data-type="taskItem"><input type="checkbox" ${node.attrs?.checked ? 'checked' : ''} disabled/>${inner}</li>`
    case 'blockquote':  return `<blockquote>${inner}</blockquote>`
    case 'codeBlock':
      return `<pre><code class="language-${node.attrs?.language ?? ''}">${inner}</code></pre>`
    case 'horizontalRule': return `<hr/>`
    case 'hardBreak':   return `<br/>`
    case 'image':
      return `<img src="${node.attrs?.src ?? ''}" alt="${node.attrs?.alt ?? ''}" title="${node.attrs?.title ?? ''}" />`
    case 'youtube': {
      const src = node.attrs?.src ?? ''
      return `<div class="youtube-wrapper"><iframe src="${src}" frameborder="0" allowfullscreen></iframe></div>`
    }
    case 'table':     return `<table>${inner}</table>`
    case 'tableRow':  return `<tr>${inner}</tr>`
    case 'tableHeader': return `<th>${inner}</th>`
    case 'tableCell': return `<td>${inner}</td>`
    default:          return inner
  }
}

export function generateText(json: Record<string, unknown>): string {
  if (!json || typeof json !== 'object') return ''
  try {
    return renderNode(json as TiptapNode)
  } catch {
    return ''
  }
}
