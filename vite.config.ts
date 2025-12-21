import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import viteTsConfigPaths from 'vite-tsconfig-paths'
import path from 'path'

const config = defineConfig({
  resolve: {
    alias: {
      '~@payloadcms/ui/scss': path.resolve(__dirname, 'packages/ui/src/scss/styles.scss'),
    },
  },
  build: {
    rollupOptions: {
      external: ['sharp'],
    },
  },
  plugins: [
    // this is the plugin that enables path aliases
    viteTsConfigPaths({
      projects: ['./tsconfig.json'],
    }),
    tanstackStart({
      srcDirectory: './tanstack-start',
    }),
    viteReact(),
  ],
})

export default config
