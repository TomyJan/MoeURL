// @vitest-environment node
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import { expect, it } from 'vitest'

// Reintroducing eager registration or package-wide Vuetify styles must fail this build-level regression.
it('keeps admin-only selectors out of the homepage static import graph', { timeout: 60_000 }, async () => {
  const result = await build({
    root: fileURLToPath(new URL('../..', import.meta.url)),
    logLevel: 'silent',
    build: { write: false },
  })
  const outputs = (Array.isArray(result) ? result : [result]).flatMap(item => 'output' in item ? item.output : [])
  type Output = (typeof outputs)[number]
  const assets = outputs.filter((item): item is Extract<Output, { type: 'asset' }> => item.type === 'asset')
  const chunks = outputs.filter(item => item.type === 'chunk')
  const html = String(assets.find(item => item.fileName === 'index.html')?.source ?? '')
  expect(html).toContain('<link rel="canonical" href="https://zi5.cc/" />')
  expect(html).toContain('"@type":"WebSite","name":"MoeURL","url":"https://zi5.cc/","inLanguage":"zh-CN"')
  const initialStylesheets = new Set([...html.matchAll(/href="\/(assets\/[^"]+\.css)"/g)].map(match => match[1]!))
  const cssAssets = assets.filter(asset => asset.fileName.endsWith('.css'))
  const initialCss = cssAssets.filter(asset => initialStylesheets.has(asset.fileName)).map(asset => String(asset.source)).join('\n')
  expect(Buffer.byteLength(initialCss)).toBeLessThan(250_000)
  expect(cssAssets.some(asset => !initialStylesheets.has(asset.fileName) && /\.v-table\b/.test(String(asset.source)))).toBe(true)
  const entry = chunks.find(chunk => chunk.isEntry)
  expect(entry).toBeDefined()
  const visited = new Set<string>()
  const pending = [entry!.fileName]
  while (pending.length) {
    const name = pending.pop()!
    if (visited.has(name)) continue
    visited.add(name)
    const chunk = chunks.find(item => item.fileName === name)
    if (chunk) pending.push(...chunk.imports)
  }
  const liveModules = (selected: typeof chunks) => selected.flatMap(chunk => Object.entries(chunk.modules)
    .filter(([, module]) => module.renderedLength > 0).map(([id]) => id.replaceAll('\\', '/')))
  const selector = /vuetify\/lib\/components\/VAutocomplete\//
  expect(liveModules(chunks).some(id => selector.test(id))).toBe(true)
  expect(liveModules(chunks.filter(chunk => visited.has(chunk.fileName))).filter(id => selector.test(id))).toEqual([])
  const consoleShell = /src\/widgets\/console-shell\/ConsoleShell\.vue$/
  expect(liveModules(chunks).some(id => consoleShell.test(id))).toBe(true)
  expect(liveModules(chunks.filter(chunk => visited.has(chunk.fileName))).filter(id => consoleShell.test(id))).toEqual([])
  for (const page of ['LoginPage', 'SetupPage', 'NotFoundPage']) {
    const pageModule = new RegExp(`src/pages/${page}\\.vue$`)
    expect(liveModules(chunks).some(id => pageModule.test(id))).toBe(true)
    expect(liveModules(chunks.filter(chunk => visited.has(chunk.fileName))).filter(id => pageModule.test(id))).toEqual([])
  }
  const zod = /node_modules\/zod\//
  const vuetifyComponent = /node_modules\/vuetify\/lib\/components\//
  const zodModules = liveModules(chunks).filter(id => zod.test(id))
  expect(zodModules.length).toBeGreaterThan(0)
  const colocatedHeavyModules = chunks.filter(chunk => {
    const ids = Object.entries(chunk.modules).filter(([, module]) => module.renderedLength > 0).map(([id]) => id.replaceAll('\\', '/'))
    return ids.some(id => zod.test(id)) && ids.some(id => vuetifyComponent.test(id))
  })
  expect(colocatedHeavyModules.map(chunk => chunk.fileName)).toEqual([])
})
