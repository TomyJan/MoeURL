import { fileURLToPath, URL } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import vuetify from 'vite-plugin-vuetify'
import { loadBuildMetadata } from './scripts/build-version.mjs'
import { createCanonicalPlugin, normalizePublicBaseURL, publicBaseURLFromEnvironment } from './scripts/generate-discovery-files.mjs'

const webRoot = fileURLToPath(new URL('.', import.meta.url))
const repositoryRoot = fileURLToPath(new URL('..', import.meta.url))
const buildMetadata = loadBuildMetadata(repositoryRoot)

export default defineConfig(({ mode }) => {
  const publicBaseURL = normalizePublicBaseURL(publicBaseURLFromEnvironment(mode, webRoot))

  return {
    define: { __MOEURL_BUILD__: JSON.stringify(buildMetadata) },
    plugins: [
      vue(),
      vuetify({ autoImport: true }),
      createCanonicalPlugin(publicBaseURL),
    ],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'vendor-vue',
                test: /node_modules[\\/](?:@vue|vue|vue-i18n|vue-router|pinia|@tanstack)[\\/]/,
                priority: 40,
              },
              {
                name: 'vendor-zod',
                test: /node_modules[\\/]zod[\\/]/,
                priority: 30,
              },
              {
                name: 'vendor-chart',
                test: /node_modules[\\/]chart\.js[\\/]/,
                priority: 20,
              },
              {
                name: 'vendor-qrcode',
                // dijkstrajs and pngjs are transitive qrcode dependencies. Revalidate this pattern whenever qrcode is upgraded.
                test: /node_modules[\\/](?:qrcode|dijkstrajs|pngjs)[\\/]/,
                priority: 20,
              },
          ],
        },
      },
    },
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      proxy: {
        '/api': 'http://127.0.0.1:8080',
        '^/go/[^/]+/(?:preview|unlock|continue)(?:\\?.*)?$': 'http://127.0.0.1:8080',
      },
    },
  }
})
