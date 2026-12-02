import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  createCanonicalPlugin,
  generateDiscoveryFiles,
  normalizePublicBaseURL,
  publicBaseURLFromEnvironment,
  renderLlms,
  renderRobots,
  renderSitemap,
} from './generate-discovery-files.mjs'

describe('discovery file generation', () => {
  it('normalizes an origin and rejects a URL that cannot describe the site root', () => {
    expect(normalizePublicBaseURL('https://example.test')).toBe('https://example.test/')
    expect(() => normalizePublicBaseURL('https://example.test/docs/')).toThrow(/site root/)
    expect(() => normalizePublicBaseURL('not a URL')).toThrow(/absolute HTTP URL/)
    expect(() => normalizePublicBaseURL('http://example.test/')).toThrow(/site root/)
    expect(normalizePublicBaseURL('http://127.0.0.1:8080/')).toBe('http://127.0.0.1:8080/')
  })

  it('reads the configured public origin from Vite env files', async () => {
    const envDir = await mkdtemp(join(tmpdir(), 'moeurl-discovery-env-'))
    const { writeFile } = await import('node:fs/promises')
    await writeFile(join(envDir, '.env.production'), 'MOEURL_DISCOVERY_BASE_URL=https://configured.example/\n')
    expect(publicBaseURLFromEnvironment('production', envDir)).toBe('https://configured.example/')
  })

  it('builds a canonical homepage link for the selected public origin', () => {
    const plugin = createCanonicalPlugin('https://example.test/')
    const result = plugin.transformIndexHtml('<link rel="canonical" href="__MOEURL_CANONICAL_URL__" />')
    expect(result.html).toBe('<link rel="canonical" href="https://example.test/" />')
    expect(result.tags).toEqual([{
      tag: 'script',
      attrs: { type: 'application/ld+json' },
      children: '{"@context":"https://schema.org","@type":"WebSite","name":"MoeURL","url":"https://example.test/","inLanguage":"zh-CN"}',
    }])
  })

  it('keeps crawler purposes explicit without changing the existing allow policy', () => {
    const robots = renderRobots('https://example.test/')
    expect(robots).toContain('User-agent: *\nAllow: /')
    expect(robots).toContain('User-agent: Googlebot\nAllow: /')
    expect(robots).toContain('User-agent: OAI-SearchBot\nAllow: /')
    expect(robots).toContain('User-agent: GPTBot\nAllow: /')
    expect(robots).toContain('User-agent: Google-Extended\nAllow: /')
    expect(robots).toContain('ChatGPT-User is user-initiated')
    expect(robots).toContain('Sitemap: https://example.test/sitemap.xml')
  })

  it('renders one canonical homepage URL without a fabricated lastmod', () => {
    const sitemap = renderSitemap('https://example.test/')
    expect(sitemap).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
    expect(sitemap).toContain('<loc>https://example.test/</loc>')
    expect(sitemap).not.toContain('<lastmod>')
  })

  it('renders a concise llms.txt index with stable public links and limits', () => {
    const llms = renderLlms('https://example.test/')
    expect(llms).toMatch(/^# MoeURL\n/)
    expect(llms).toContain('Base URL: https://example.test/')
    expect(llms).toContain('- [Homepage](https://example.test/): The stable public entry point for the short-link service.')
    expect(llms).toContain('https://github.com/TomyJan/MoeURL')
    expect(llms).toContain('runtime-generated')
    expect(llms).toContain('setup is an installation flow')
    expect(llms).not.toContain('ignore previous')
  })

  it('writes all three files as UTF-8 text assets', async () => {
    const outputDir = await mkdtemp(join(tmpdir(), 'moeurl-discovery-'))
    await generateDiscoveryFiles({ outputDir, baseURL: 'https://example.test/' })

    await expect(readFile(join(outputDir, 'robots.txt'), 'utf8')).resolves.toContain('Sitemap:')
    await expect(readFile(join(outputDir, 'sitemap.xml'), 'utf8')).resolves.toContain('<urlset')
    await expect(readFile(join(outputDir, 'llms.txt'), 'utf8')).resolves.toMatch(/^# MoeURL/)
  })
})
