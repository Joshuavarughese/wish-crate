# wishcrate

Static celebration webpage builder using React, TypeScript, Three.js, and Vite.

Themes and recipient presets are resolved at build time via Vite aliases (`@active-theme` and `@active-config`), so only the selected theme is included in `dist/`.

## Structure

```text
├── public/                     # Static assets and recipient photos
├── scripts/
│   ├── configure.mjs           # Interactive CLI to generate a preset and .env
│   └── reset.mjs               # Clears .env, custom presets, and dist/
├── src/
│   ├── config/presets/
│   │   └── demo-showcase.ts    # Default sample preset
│   ├── shared/                 # Shared types, audio helpers, and UI components
│   ├── themes/
│   │   └── christmas-kids/     # 3D Christmas theme (Three.js / R3F)
│   ├── App.tsx
│   └── env.d.ts
└── vite.config.ts
```

## Setup & Usage

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure a recipient** *(optional — uses `demo-showcase` by default)*
   Put the photo in `public/`, then run:
   ```bash
   npm run configure
   ```
   This writes `src/config/presets/<name>.ts` and sets `VITE_THEME` and `VITE_PRESET` in `.env`.

3. **Run locally**
   ```bash
   npm run dev
   ```
   To expose on your local network:
   ```bash
   npm run dev -- --host
   ```

4. **Build**
   ```bash
   npm run build
   ```
   Or override theme and preset directly:
   ```bash
   VITE_THEME=christmas-kids VITE_PRESET=demo-showcase npm run build
   ```

5. **Reset to defaults**
   ```bash
   npm run reset    # Interactive: clears .env and prompts for presets/dist
   npm run clear    # Non-interactive: clears .env, custom presets, and dist/
   ```

## Adding a Theme

1. Create `src/themes/<theme-name>/index.tsx` exporting a default React component accepting `{ config: CelebrationConfig }`.
2. Shared types and helpers are in `src/shared/`.
3. Build with `VITE_THEME=<theme-name> npm run build` or select it in `npm run configure`.

## Deploy

Run `npm run build` and upload `dist/` to any static host (e.g. [Netlify Drop](https://app.netlify.com/drop) or `npx netlify-cli deploy --prod --dir=dist`).

## Versioning

This project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [CHANGELOG.md](./CHANGELOG.md) for release history.

## License

Licensed under the [GNU General Public License v3.0](./LICENSE) (`GPL-3.0-or-later`).
