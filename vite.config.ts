import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const selectedTheme = process.env.VITE_THEME || env.VITE_THEME;
  const activePreset = process.env.VITE_PRESET || env.VITE_PRESET || 'demo-showcase';

  const activeThemeEntry = selectedTheme
    ? path.resolve(__dirname, `src/themes/${selectedTheme}/index.tsx`)
    : path.resolve(__dirname, 'src/hub/ShowcaseHub.tsx');

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@active-theme': activeThemeEntry,
        '@active-config': path.resolve(__dirname, `src/config/presets/${activePreset}.ts`),
      },
    },
  };
});
