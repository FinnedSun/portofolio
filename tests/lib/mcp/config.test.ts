import { describe, expect, it } from 'vitest'
import { buildMcpPluginConfig } from '@/lib/mcp/config'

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
})
