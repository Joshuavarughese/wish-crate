# wishcrate

Static celebration webpage builder using React, TypeScript, Three.js, and Vite.

When `VITE_THEME` is not set, the app opens the **Showcase Hub** to browse events, preview themes, and configure presets. When `VITE_THEME` is set (via `.env` or CLI), Vite resolves `@active-theme` and `@active-config` at build time so **only** the selected theme is bundled into `dist/`.

## Structure

```text
├── public/                     # Static assets and recipient photos
├── scripts/
│   ├── configure.mjs           # Interactive CLI to generate a preset and .env
│   └── reset.mjs               # Clears .env, custom presets, and dist/
├── src/
│   ├── config/presets/
│   │   └── demo-showcase.ts    # Default sample preset
│   ├── hub/
│   │   ├── catalog.ts          # Event categories and theme registry for the Hub
│   │   └── ShowcaseHub.tsx     # Event & theme browser + live demo previewer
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

2. **Browse Events & Theme Demos (Showcase Hub)**
   ```bash
   npm run dev
   ```
   To expose on your local network:
   ```bash
   npm run dev -- --host
   ```

3. **Configure a Recipient (Single-Theme Mode)**
   Put the recipient's photo in `public/`, then run:
   ```bash
   npm run configure
   ```
   This writes `src/config/presets/<name>.ts` and sets `VITE_THEME` and `VITE_PRESET` in `.env`.

4. **Build**
   - Build the Showcase Hub (when `.env` / `VITE_THEME` is unset):
     ```bash
     npm run build
     ```
   - Build a single theme & preset directly:
     ```bash
     VITE_THEME=christmas-kids VITE_PRESET=demo-showcase npm run build
     ```

5. **Reset to Defaults**
   ```bash
   npm run reset    # Interactive: clears .env and prompts for presets/dist
   npm run clear    # Non-interactive: clears .env, custom presets, and dist/
   ```

## Adding a New Theme

1. **Create the theme entry**: Add `src/themes/<theme-name>/index.tsx` exporting a default React component accepting `{ config: CelebrationConfig }`.
2. **Reuse shared modules**: Import types, audio, and UI helpers from `src/shared/` (`celebration.ts`, `sound.ts`, `SantaLetterEnvelope.tsx`, `GiftUnwrapCards.tsx`).
3. **Register in [src/hub/catalog.ts](./src/hub/catalog.ts)**:
   - *(Optional)* Add a new category ID to `EventCategoryId` and `EVENT_CATEGORIES` if it is for a new event type.
   - Add an entry to `THEME_CATALOG`:
     ```ts
     {
       id: '<theme-name>',
       name: 'Display Name',
       summary: 'Short description of the theme.',
       events: ['kids-birthday'],
       accent: 'linear-gradient(135deg, #db2777, #f59e0b)',
       loader: () => import('../themes/<theme-name>/index'),
     }
     ```
4. **Use & build**: The new theme automatically appears in both `ShowcaseHub` and `npm run configure`, or can be built directly via `VITE_THEME=<theme-name> npm run build`.

## Deploy

Run `npm run build` and upload `dist/` to any static host (e.g. [Netlify Drop](https://app.netlify.com/drop) or `npx netlify-cli deploy --prod --dir=dist`).

## Versioning

This project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [CHANGELOG.md](./CHANGELOG.md) for release history.

## License

Licensed under the [GNU General Public License v3.0](./LICENSE) (`GPL-3.0-or-later`).
