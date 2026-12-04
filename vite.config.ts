import { defineConfig } from 'vitest/config';

// Tauri erwartet einen festen Port im Entwicklungsmodus (wie Maßwerk).
export default defineConfig({
  clearScreen: false,
  server: { port: 1420, strictPort: true },
  build: { target: 'es2022', outDir: 'dist', chunkSizeWarningLimit: 1500, emptyOutDir: true },
  test: { environment: 'node', exclude: ['**/node_modules/**', '**/dist/**', '.claude/**'] },
});
