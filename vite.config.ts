import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const activeTheme = process.env.VITE_THEME || env.VITE_THEME || 'christmas-kids';
  const activePreset = process.env.VITE_PRESET || env.VITE_PRESET || 'demo-showcase';

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@active-theme': path.resolve(__dirname, `src/themes/${activeTheme}/index.tsx`),
        '@active-config': path.resolve(__dirname, `src/config/presets/${activePreset}.ts`),
      },
    },
  };
});
