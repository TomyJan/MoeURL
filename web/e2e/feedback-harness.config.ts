import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import { defineConfig } from 'vite'
export default defineConfig({
  plugins: [vue(), vuetify({ autoImport: true })],
  publicDir: false,
  resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } },
  define: { 'process.env.NODE_ENV': JSON.stringify('production'), 'process.env.VITE_LOGGER_ENABLED': JSON.stringify('false') },
  build: {
    // The caller owns a unique external test-output directory; this never writes web/dist.
    emptyOutDir: true,
    lib: { entry: fileURLToPath(new URL('./feedback-harness.ts', import.meta.url)), name: 'MoeURLFeedbackHarness', formats: ['iife'], fileName: () => 'harness.js', cssFileName: 'harness' },
  },
})
