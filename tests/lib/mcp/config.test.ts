import { describe, expect, it } from 'vitest'
import { buildMcpPluginConfig } from '@/lib/mcp/config'
import {
  decodeBase64Payload,
  inferMimeType,
  isAllowedMimeType,
  isPrivateOrLocalHost,
} from '@/lib/mcp/uploadMediaTool'

describe('MCP config', () => {
  it('disables delete operations on all MCP-exposed collections', () => {
    const cfg = buildMcpPluginConfig()
    for (const key of ['articles', 'projects', 'tags', 'skills', 'certificates', 'experiences', 'media'] as const) {
      const entry = cfg.collections?.[key]
      expect(entry && typeof entry === 'object' ? entry.enabled : false).toBeTruthy()
      if (entry && typeof entry === 'object' && typeof entry.enabled === 'object') {
        expect(entry.enabled.delete).toBe(false)
      }
    }
  })

  it('does not expose users collection via MCP', () => {
    const cfg = buildMcpPluginConfig()
    expect(cfg.collections?.users).toBeUndefined()
  })

  it('registers custom uploadMedia tool', () => {
    const cfg = buildMcpPluginConfig()
    expect(cfg.mcp?.tools?.some((tool) => tool.name === 'uploadMedia')).toBe(true)
  })
})

describe('uploadMediaTool helpers', () => {
  it('infers and validates allowed MIME types', () => {
    expect(inferMimeType('shot.png')).toBe('image/png')
    expect(inferMimeType('clip.mp4')).toBe('video/mp4')
    expect(inferMimeType('doc.pdf')).toBe('application/pdf')
    expect(isAllowedMimeType('image/webp; charset=utf-8')).toBe(true)
    expect(isAllowedMimeType('application/x-msdownload')).toBe(false)
  })

  it('decodes base64 and data URI payloads', () => {
    const plain = decodeBase64Payload(Buffer.from('hello').toString('base64'))
    expect(plain.buffer.toString('utf8')).toBe('hello')
    expect(plain.dataUriMime).toBeUndefined()

    const uri = decodeBase64Payload(`data:image/png;base64,${Buffer.from('png').toString('base64')}`)
    expect(uri.buffer.toString('utf8')).toBe('png')
    expect(uri.dataUriMime).toBe('image/png')
  })

  it('blocks private and loopback hosts', () => {
    expect(isPrivateOrLocalHost('localhost')).toBe(true)
    expect(isPrivateOrLocalHost('127.0.0.1')).toBe(true)
    expect(isPrivateOrLocalHost('169.254.169.254')).toBe(true)
    expect(isPrivateOrLocalHost('192.168.1.10')).toBe(true)
    expect(isPrivateOrLocalHost('example.com')).toBe(false)
  })
})
