import { extname } from 'node:path'
import type { PayloadRequest } from 'payload'
import { z } from 'zod'

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024 // 10 MB

const EXT_TO_MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
}

export function isAllowedMimeType(mimeType: string): boolean {
  const normalized = mimeType.split(';')[0]?.trim().toLowerCase() ?? ''
  return (
    normalized.startsWith('image/') ||
    normalized === 'video/mp4' ||
    normalized === 'video/webm' ||
    normalized === 'application/pdf'
  )
}

export function inferMimeType(filename: string, explicitMimeType?: string): string {
  if (explicitMimeType) {
    return explicitMimeType.split(';')[0]?.trim().toLowerCase() ?? ''
  }
  const ext = extname(filename).toLowerCase()
  return EXT_TO_MIME[ext] ?? ''
}

export function isPrivateOrLocalHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/^\[|\]$/g, '')
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true
  }

  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
  if (!ipv4Match) return false

  const [, aStr, bStr] = ipv4Match
  const a = Number(aStr)
  const b = Number(bStr)
  return (
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  )
}

export function decodeBase64Payload(raw: string): { buffer: Buffer; dataUriMime?: string } {
  const trimmed = raw.trim()
  const dataUriMatch = trimmed.match(/^data:([^;]+);base64,(.+)$/s)
  const base64Body = dataUriMatch ? dataUriMatch[2] : trimmed
  const dataUriMime = dataUriMatch ? dataUriMatch[1].trim().toLowerCase() : undefined
  return {
    buffer: Buffer.from(base64Body, 'base64'),
    dataUriMime,
  }
}

async function fetchRemoteBuffer(rawUrl: string): Promise<{ buffer: Buffer; contentType?: string }> {
  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    throw new Error('Invalid url parameter.')
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Only http and https URLs are supported.')
  }
  if (isPrivateOrLocalHost(parsed.hostname)) {
    throw new Error('Private or loopback URLs are not allowed.')
  }

  const res = await fetch(parsed.toString())
  if (!res.ok) {
    throw new Error(`Failed to fetch media URL: HTTP ${res.status}`)
  }

  const contentLength = Number(res.headers.get('content-length') ?? 0)
  if (contentLength > MAX_UPLOAD_BYTES) {
    throw new Error(`File exceeds maximum size of ${MAX_UPLOAD_BYTES} bytes.`)
  }

  const arrayBuffer = await res.arrayBuffer()
  if (arrayBuffer.byteLength > MAX_UPLOAD_BYTES) {
    throw new Error(`File exceeds maximum size of ${MAX_UPLOAD_BYTES} bytes.`)
  }

  return {
    buffer: Buffer.from(arrayBuffer),
    contentType: res.headers.get('content-type') ?? undefined,
  }
}

export const uploadMediaTool = {
  name: 'uploadMedia',
  description:
    'REMOTE MCP BINARY UPLOAD: Use this tool (NOT createMedia) to upload local or remote images, videos, or PDFs to Payload Media storage (Neon Object Storage). Because this MCP server runs remotely on Railway, it cannot read local filePath values — for local files on your machine, first encode the file to base64 (e.g. `base64 -i file.png | tr -d "\\n"`) and pass it via `base64`, or pass a public `url`. Returns `{ id, filename, url, mimeType, filesize, alt }`. Use the returned `id` for `coverImage`, `meta.image`, or a Lexical upload node `{"type":"upload","version":3,"relationTo":"media","value":<id>}`. Recommended sizes: Article cover/OG = 1200x630 px (or 1600x900 px); Inline article doc screenshots = 1280x800 px (16:10, max height <= 1600 px); Project cover (16:10) = 1280x800 px or 1600x1000 px; Mobile = 390x844 px. Prefer PNG/WebP < 500 KB (max 10 MB).',
  parameters: {
    filename: z.string().min(1).describe('Target filename with extension, e.g. screenshot.png'),
    alt: z.string().min(1).describe('Accessible alt text for the media asset'),
    caption: z.string().optional().describe('Optional caption text'),
    base64: z
      .string()
      .optional()
      .describe('Base64-encoded file bytes or data:<mime>;base64,... URI'),
    url: z.string().optional().describe('Public http/https URL to fetch and upload'),
    mimeType: z
      .string()
      .optional()
      .describe('Optional MIME type (e.g. image/png); inferred from data URI, response header, or filename if omitted'),
    locale: z.enum(['id', 'en']).optional().describe('Locale for localized alt/caption fields'),
  },
  handler: async (args: Record<string, unknown>, req: PayloadRequest) => {
    const filename = String(args.filename ?? '').trim()
    const alt = String(args.alt ?? '').trim()
    const caption = typeof args.caption === 'string' && args.caption.trim() ? args.caption.trim() : undefined
    const base64 = typeof args.base64 === 'string' && args.base64.trim() ? args.base64 : undefined
    const url = typeof args.url === 'string' && args.url.trim() ? args.url.trim() : undefined
    const explicitMime = typeof args.mimeType === 'string' && args.mimeType.trim() ? args.mimeType : undefined
    const locale = args.locale === 'en' ? 'en' : 'id'

    if (!filename || !alt) {
      throw new Error('Both filename and alt are required.')
    }
    if (!base64 && !url) {
      throw new Error('Provide either base64 or url to upload media.')
    }

    let buffer: Buffer
    let detectedMime: string | undefined

    if (base64) {
      const decoded = decodeBase64Payload(base64)
      buffer = decoded.buffer
      detectedMime = decoded.dataUriMime
    } else {
      const fetched = await fetchRemoteBuffer(url!)
      buffer = fetched.buffer
      detectedMime = fetched.contentType
    }

    if (buffer.length === 0) {
      throw new Error('Uploaded file is empty.')
    }
    if (buffer.length > MAX_UPLOAD_BYTES) {
      throw new Error(`File exceeds maximum size of ${MAX_UPLOAD_BYTES} bytes.`)
    }

    const mimetype = inferMimeType(filename, explicitMime ?? detectedMime)
    if (!mimetype || !isAllowedMimeType(mimetype)) {
      throw new Error(
        `Unsupported or unknown MIME type "${mimetype || 'unknown'}". Allowed: image/*, video/mp4, video/webm, application/pdf.`,
      )
    }

    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_')
    const created = await req.payload.create({
      collection: 'media',
      locale,
      data: {
        alt,
        ...(caption ? { caption } : {}),
      },
      file: {
        data: buffer,
        mimetype,
        name: safeName,
        size: buffer.length,
      },
    })

    return {
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify(
            {
              id: created.id,
              filename: created.filename,
              url: created.url,
              mimeType: created.mimeType,
              filesize: created.filesize,
              alt: created.alt,
            },
            null,
            2,
          ),
        },
      ],
    }
  },
}
