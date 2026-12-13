p# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-13

### Added
- **Showcase Hub** (`src/hub/ShowcaseHub.tsx`, `src/hub/catalog.ts`): Default entry when `VITE_THEME` is unset, allowing users to browse event categories, preview themes live, customize demo data, download `.ts` presets, and copy build commands.
- Conditional Vite alias resolution in `vite.config.ts`: serves `ShowcaseHub` when `VITE_THEME` is unset and bundles only the selected single theme when `VITE_THEME` is set.

## [1.0.0] - 2026-12-13

### Added
- Build-time theme and preset resolution via Vite aliases (`@active-theme`, `@active-config`).
- `christmas-kids` 3D theme (Three.js / React Three Fiber) with animated Santa sleigh arrival, tree light themes, 3D photo medallion, interactive birthday cake candles, wax-sealed pop-out letters, gift-box wishes, Bible blessing card, and Ornament Match mini-game.
- Interactive CLI configurator (`npm run configure`) and reset utilities (`npm run reset`, `npm run clear`).
- Default showcase preset (`demo-showcase`).
- GPLv3 license (`LICENSE`).
