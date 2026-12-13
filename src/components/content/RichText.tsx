import type { ReactNode } from 'react'

interface LexicalNode {
  type?: string
  tag?: string
  listType?: string
  text?: string
  format?: number
  url?: string
  newTab?: boolean
  language?: string
  fields?: {
    url?: string
    newTab?: boolean
  }
  value?: {
    url?: string
    alt?: string
    caption?: string
    mimeType?: string
    filename?: string
    width?: number
    height?: number
  }
  children?: LexicalNode[]
}

interface RichTextProps {
  content: unknown
  className?: string
}

const HEADING_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'])

function sanitizeHref(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:') {
      return trimmed
    }
  } catch {
    return null
  }
  return null
}

function sanitizeMediaUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed
    }
  } catch {
    return null
  }
  return null
}

function renderFormattedText(text: string, format: number | undefined, key: string): ReactNode {
  let node: ReactNode = text
  if (!format) return node

  if (format & 16) {
    node = (
      <code className="rounded border border-[#26292E] bg-[#181A1D] px-1.5 py-0.5 font-mono text-[0.875em] text-[#38BDF8]">
        {node}
      </code>
    )
  }
  if (format & 1) node = <strong className="font-semibold text-[#EAECEF]">{node}</strong>
  if (format & 2) node = <em>{node}</em>
  if (format & 4) node = <s>{node}</s>
  if (format & 8) node = <u>{node}</u>
  if (format & 32) node = <sub>{node}</sub>
  if (format & 64) node = <sup>{node}</sup>

  return <span key={key}>{node}</span>
}

function renderHeading(tag: string | undefined, children: ReactNode, key: string): ReactNode {
  const safeTag = tag && HEADING_TAGS.has(tag) ? tag : 'h2'
  switch (safeTag) {
    case 'h1':
      return (
        <h1 key={key} className="mt-8 mb-4 text-2xl font-semibold tracking-tight text-[#EAECEF] sm:text-3xl">
          {children}
        </h1>
      )
    case 'h3':
      return (
        <h3 key={key} className="mt-6 mb-2.5 text-lg font-semibold tracking-tight text-[#EAECEF]">
          {children}
        </h3>
      )
    case 'h4':
    case 'h5':
    case 'h6':
      return (
        <h4 key={key} className="mt-5 mb-2 text-base font-semibold text-[#EAECEF]">
          {children}
        </h4>
      )
    case 'h2':
    default:
      return (
        <h2 key={key} className="mt-8 mb-3 text-xl font-semibold tracking-tight text-[#EAECEF] sm:text-2xl">
          {children}
        </h2>
      )
  }
}

function extractPlainText(nodes: LexicalNode[] | undefined): string {
  if (!Array.isArray(nodes)) return ''
  return nodes
    .map((n) => {
      if (n.type === 'linebreak') return '\n'
      if (typeof n.text === 'string') return n.text
      return extractPlainText(n.children)
    })
    .join('')
}

function renderNodes(nodes: LexicalNode[] | undefined, prefix: string): ReactNode[] {
  if (!Array.isArray(nodes)) return []

  return nodes.map((node, index) => {
    const key = `${prefix}-${index}`
    const children = renderNodes(node.children, key)

    switch (node.type) {
      case 'root':
        return <div key={key}>{children}</div>

      case 'paragraph': {
        if (!node.children || node.children.length === 0) return null
        return (
          <p key={key} className="my-4 text-base leading-relaxed text-[#EAECEF]/90">
            {children}
          </p>
        )
      }

      case 'heading':
        return renderHeading(node.tag, children, key)

      case 'list': {
        const ListTag = node.listType === 'number' ? 'ol' : 'ul'
        const listStyle =
          node.listType === 'number'
            ? 'my-4 list-decimal space-y-2 pl-6 text-[#EAECEF]/90'
            : 'my-4 list-disc space-y-2 pl-6 text-[#EAECEF]/90'
        return (
          <ListTag key={key} className={listStyle}>
            {children}
          </ListTag>
        )
      }

      case 'listitem':
        return (
          <li key={key} className="leading-relaxed">
            {children}
          </li>
        )

      case 'quote':
        return (
          <blockquote
            key={key}
            className="my-6 border-l-2 border-[#38BDF8]/60 pl-4 text-base italic leading-relaxed text-[#9499A3]"
          >
            {children}
          </blockquote>
        )

      case 'code': {
        const codeText = extractPlainText(node.children)
        return (
          <div key={key} className="my-6 overflow-hidden rounded-lg border border-[#26292E] bg-[#181A1D]">
            {node.language ? (
              <div className="border-b border-[#26292E] px-4 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#9499A3]">
                {node.language}
              </div>
            ) : null}
            <pre className="overflow-x-auto p-4 font-mono text-sm leading-relaxed text-[#EAECEF]">
              <code>{codeText}</code>
            </pre>
          </div>
        )
      }

      case 'horizontalrule':
        return <hr key={key} className="my-8 border-[#26292E]" />

      case 'link':
      case 'autolink': {
        const href = sanitizeHref(node.fields?.url ?? node.url)
        if (!href) return <span key={key}>{children}</span>
        const isExternal = href.startsWith('http://') || href.startsWith('https://')
        const openNewTab = Boolean(node.fields?.newTab ?? node.newTab ?? isExternal)
        return (
          <a
            key={key}
            href={href}
            target={openNewTab ? '_blank' : undefined}
            rel={openNewTab ? 'noopener noreferrer' : undefined}
            className="text-[#38BDF8] underline decoration-[#38BDF8]/40 underline-offset-4 transition-colors hover:decoration-[#38BDF8]"
          >
            {children}
          </a>
        )
      }

      case 'upload': {
        const media = node.value
        const src = sanitizeMediaUrl(media?.url)
        if (!src) return null

        const mimeType = typeof media?.mimeType === 'string' ? media.mimeType : ''
        const caption = typeof media?.caption === 'string' && media.caption.trim() ? media.caption : null
        const alt = typeof media?.alt === 'string' ? media.alt : ''

        if (mimeType.startsWith('video/')) {
          return (
            <figure key={key} className="my-6 space-y-2">
              <video
                controls
                playsInline
                preload="metadata"
                className="w-full rounded-lg border border-[#26292E] bg-[#111214]"
              >
                <source src={src} type={mimeType} />
              </video>
              {caption ? (
                <figcaption className="text-center text-xs text-[#9499A3]">{caption}</figcaption>
              ) : null}
            </figure>
          )
        }

        return (
          <figure key={key} className="my-6 space-y-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={alt}
              loading="lazy"
              className="w-full rounded-lg border border-[#26292E] bg-[#181A1D] object-cover"
            />
            {caption ? (
              <figcaption className="text-center text-xs text-[#9499A3]">{caption}</figcaption>
            ) : null}
          </figure>
        )
      }

      case 'text':
        return renderFormattedText(node.text ?? '', node.format, key)

      case 'linebreak':
        return <br key={key} />

      default:
        return children.length > 0 ? <div key={key}>{children}</div> : null
    }
  })
}

export function RichText({ content, className = '' }: RichTextProps) {
  if (!content || typeof content !== 'object') return null

  const root = (content as { root?: LexicalNode }).root
  const nodes = root?.children ?? (Array.isArray(content) ? (content as LexicalNode[]) : null)
  if (!nodes || nodes.length === 0) return null

  return <div className={`max-w-none ${className}`.trim()}>{renderNodes(nodes, 'rt')}</div>
}
