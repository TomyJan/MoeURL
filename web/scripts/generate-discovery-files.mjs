import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { loadEnv } from 'vite'

const DEFAULT_PUBLIC_BASE_URL = 'https://zi5.cc/'
const REPOSITORY_URL = 'https://github.com/TomyJan/MoeURL'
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
    '# The existing public-site policy allows all crawlers.',
    'User-agent: *',
    'Allow: /',
    '',
    '# Major search crawlers use the same public allow policy.',
    'User-agent: Googlebot',
    'Allow: /',
    '',
    'User-agent: Bingbot',
    'Allow: /',
    '',
    '# OAI-SearchBot is used for ChatGPT search results.',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    '# GPTBot is used for model-training crawls; the current public policy allows it.',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    '# Google-Extended controls non-Search generative AI training and grounding independently of Googlebot.',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    '# ChatGPT-User is user-initiated, not an automatic crawler; robots.txt is not access control.',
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
    '> MoeURL is a modern, lightweight, self-hosted short-link service for controlled public access.',
    '',
    `Base URL: ${baseURL}`,
    '',
    '## Public website',
    '',
    `- [Homepage](${new URL('/', baseURL).href}): The stable public entry point for the short-link service.`,
    '',
    '## Project and documentation',
    '',
    `- [Source repository](${REPOSITORY_URL}): Current source, development conventions, and release history.`,
    `- [Project documentation](${REPOSITORY_URL}/tree/master/docs): Product scope, technical decisions, and maintenance notes.`,
    '',
    '## Scope and limits',
    '',
    '- Short-link destinations are runtime-generated; individual `/go/{slug}` URLs are not enumerated here or in the sitemap.',
    '- Login, profile, console, and administrative routes are account-scoped; setup is an installation flow. None are public index entries.',
    '- This file is a discovery aid, not an authorization policy or a guarantee of search ranking, model retrieval, or citation.',
    '- The existing allow-all crawler policy is preserved; named search and training controls are explicit and independent.',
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
