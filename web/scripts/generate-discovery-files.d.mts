export interface DiscoveryGenerationOptions {
  outputDir?: string
  baseURL?: string
}

export interface CanonicalPlugin {
  name: string
  transformIndexHtml(html: string): {
    html: string
    tags: Array<{
      tag: string
      attrs: Record<string, string>
      children: string
    }>
  }
}

export function normalizePublicBaseURL(value?: string): string
export function publicBaseURLFromEnvironment(mode?: string, envDir?: string): string
export function createCanonicalPlugin(baseURL?: string): CanonicalPlugin
export function renderRobots(baseURL: string): string
export function renderSitemap(baseURL: string): string
export function renderLlms(baseURL: string): string
export function generateDiscoveryFiles(options?: DiscoveryGenerationOptions): Promise<{ outputDir: string; baseURL: string }>
