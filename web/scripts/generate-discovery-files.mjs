import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { loadEnv } from 'vite'

const DEFAULT_PUBLIC_BASE_URL = 'https://zi5.cc/'
const REPOSITORY_URL = 'https://github.com/TomyJans/MoeURL'
const scriptPath = fileURLToPath(import.meta.url)

/** Normalizes the configured public site URL to the origin root used by discovery files. */
export function normalizePublicBaseURL(value = publicBaseURLFromEnvironment()) {
  let url
  try {
    url = new URL(value)
  } catch {
    throw new Error('MOEURL_PUBLIC_BASE_URL must be an absolute HTTP URL')
  }
  const isHTTPS = url.protocol === 'https:'
  const isLocalHTTP = url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  if ((!isHTTPS && !isLocalHTTP) || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('MOEURL_PUBLIC_BASE_URL must describe the site root without credentials, path, query, or fragment')
  }
  return url.href
}

/** Uses Vite's current production env-file rules plus the process environment. */
export function publicBaseURLFromEnvironment(mode = 'production', envDir = resolve(dirname(scriptPath), '..')) {
  const environment = loadEnv(mode, envDir, '')
  return environment.MOEURL_DISCOVERY_BASE_URL || environment.MOEURL_PUBLIC_BASE_URL || process.env.MOEURL_DISCOVERY_BASE_URL || process.env.MOEURL_PUBLIC_BASE_URL || DEFAULT_PUBLIC_BASE_URL
}

/** Replaces the static canonical placeholder using the same public origin as discovery files. */
export function createCanonicalPlugin(baseURL = publicBaseURLFromEnvironment()) {
  const canonicalURL = normalizePublicBaseURL(baseURL)
  return {
    name: 'moeurl-public-canonical',
    transformIndexHtml(html) {
      return {
        html: html.replace('href="__MOEURL_CANONICAL_URL__"', `href="${canonicalURL}"`),
        tags: [{
          tag: 'script',
          attrs: { type: 'application/ld+json' },
          children: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'MoeURL',
            url: canonicalURL,
            inLanguage: 'zh-CN',
          }),
        }],
      }
    },
  }
}

/** Renders the REP file while keeping search, training, and user-initiated access purposes explicit. */
export function renderRobots(baseURL) {
  const sitemapURL = new URL('sitemap.xml', baseURL).href
  return [
    '# Public pages and rendering resources are crawlable; robots.txt is not access control.',
    'User-agent: *',
    'Allow: /',
    '',
    '# Search and indexing crawlers.',
    'User-agent: Googlebot',
    'Allow: /',
    'User-agent: Bingbot',
    'Allow: /',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    'User-agent: Claude-SearchBot',
    'Allow: /',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    '# Model-training crawlers and generative AI training/grounding controls; current policy allows them.',
    'User-agent: GPTBot',
    'Allow: /',
    'User-agent: ClaudeBot',
    'Allow: /',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    '# User-requested page retrieval.',
    'User-agent: ChatGPT-User',
    'Allow: /',
    'User-agent: Claude-User',
    'Allow: /',
    'User-agent: Perplexity-User',
    'Allow: /',
    '',
    `Sitemap: ${sitemapURL}`,
    '',
  ].join('\n')
}

function escapeXML(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;')
}

/** Renders the small sitemap of stable, public, canonical pages. */
export function renderSitemap(baseURL) {
  const homepage = escapeXML(new URL('/', baseURL).href)
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '  <url>',
    `    <loc>${homepage}</loc>`,
    '  </url>',
    '</urlset>',
    '',
  ].join('\n')
}

/** Renders the curated LLM entry point without inventing runtime capabilities or private URLs. */
export function renderLlms(baseURL) {
  return [
    '# MoeURL',
    '',
    '> MoeURL \u662f\u8f7b\u91cf\u7684\u81ea\u6258\u7ba1\u77ed\u94fe\u63a5\u670d\u52a1\uff0c\u63d0\u4f9b\u53d7\u63a7\u7684\u516c\u5f00\u8df3\u8f6c\u5165\u53e3\u3002',
    '',
    `Base URL: ${baseURL}`,
    '',
    '## \u516c\u5f00\u9875\u9762',
    '',
    `- [\u9996\u9875](${new URL('/', baseURL).href}): \u77ed\u94fe\u63a5\u670d\u52a1\u7684\u7a33\u5b9a\u516c\u5f00\u5165\u53e3\u3002`,
    '',
    '## \u673a\u5668\u53ef\u8bfb\u5165\u53e3',
    '',
    `- [robots.txt](${new URL('robots.txt', baseURL).href}): \u516c\u5f00\u6293\u53d6\u89c4\u5219\u548c sitemap \u5165\u53e3\u3002`,
    `- [sitemap.xml](${new URL('sitemap.xml', baseURL).href}): \u5141\u8bb8\u7d22\u5f15\u7684\u516c\u5f00\u9996\u9875\u6e05\u5355\u3002`,
    '',
    '## \u9879\u76ee\u6587\u6863',
    '',
    `- [\u6e90\u4ee3\u7801\u4ed3\u5e93](${REPOSITORY_URL}): \u9879\u76ee\u6e90\u7801\u3001\u5f00\u53d1\u7ea6\u5b9a\u548c\u53d1\u5e03\u8bb0\u5f55\u3002`,
    `- [\u9879\u76ee\u6587\u6863](${REPOSITORY_URL}/tree/master/docs): \u4ea7\u54c1\u8303\u56f4\u3001\u6280\u672f\u51b3\u7b56\u548c\u7ef4\u62a4\u8bf4\u660e\u3002`,
    '',
    '## \u5185\u5bb9\u8fb9\u754c',
    '',
    '- \u77ed\u94fe\u63a5\u76ee\u6807\u7531\u8fd0\u884c\u65f6\u751f\u6210\uff1b\u5355\u4e2a `/go/{slug}` \u5730\u5740\u4e0d\u4f1a\u5728\u6b64\u6587\u4ef6\u6216 sitemap \u4e2d\u679a\u4e3e\u3002',
    '- \u767b\u5f55\u3001\u4e2a\u4eba\u8d44\u6599\u3001\u63a7\u5236\u53f0\u548c\u7ba1\u7406\u8def\u5f84\u5c5e\u4e8e\u8d26\u6237\u8303\u56f4\uff0c\u4e0d\u662f\u516c\u5f00\u7d22\u5f15\u5165\u53e3\u3002',
    '- \u672c\u6587\u4ef6\u7528\u4e8e\u8f85\u52a9\u53d1\u73b0\uff0c\u4e0d\u662f\u8bbf\u95ee\u63a7\u5236\u7b56\u7565\uff0c\u4e5f\u4e0d\u4fdd\u8bc1\u641c\u7d22\u6392\u540d\u3001\u6a21\u578b\u68c0\u7d22\u6216\u5f15\u7528\u3002',
    '- \u5f53\u524d\u5141\u8bb8\u516c\u5f00\u6293\u53d6\uff1b\u641c\u7d22\u3001\u8bad\u7ec3\u548c\u7528\u6237\u89e6\u53d1\u722c\u866b\u89c4\u5219\u5206\u522b\u5217\u51fa\u3002',
    '',
  ].join('\n')
}

/** Writes all discovery assets deterministically into the Vite public directory. */
export async function generateDiscoveryFiles({ outputDir = resolve(dirname(scriptPath), '../public'), baseURL = publicBaseURLFromEnvironment() } = {}) {
  const normalizedBaseURL = normalizePublicBaseURL(baseURL)
  await mkdir(outputDir, { recursive: true })
  await Promise.all([
    writeFile(join(outputDir, 'robots.txt'), renderRobots(normalizedBaseURL), 'utf8'),
    writeFile(join(outputDir, 'sitemap.xml'), renderSitemap(normalizedBaseURL), 'utf8'),
    writeFile(join(outputDir, 'llms.txt'), renderLlms(normalizedBaseURL), 'utf8'),
  ])
  return { outputDir, baseURL: normalizedBaseURL }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  await generateDiscoveryFiles()
}
