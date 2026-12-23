import { configDefaults, defineConfig } from "vitest/config"
import path from 'path'

export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, './postgres'],
    fileParallelism: false,
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src/'),
    },
  },
}) 