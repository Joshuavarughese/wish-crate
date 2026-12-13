#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PRESETS_DIR = path.join(ROOT, 'src/config/presets');
const ENV_PATH = path.join(ROOT, '.env');
const DIST_DIR = path.join(ROOT, 'dist');

const C = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  gold: '\x1b[33m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
};

async function resetConfig() {
  const autoAll = process.argv.includes('--all') || process.argv.includes('-y');

  const customPresets = fs.existsSync(PRESETS_DIR)
    ? fs
        .readdirSync(PRESETS_DIR)
        .filter((f) => f.endsWith('.ts') && f !== 'demo-showcase.ts')
    : [];

  let removeCustom = autoAll;
  let removeDist = autoAll;

  if (!autoAll && (customPresets.length > 0 || fs.existsSync(DIST_DIR))) {
    const rl = readline.createInterface({ input, output });
    try {
      if (customPresets.length > 0) {
        console.log(`\n${C.gold}Custom presets found:${C.reset} ${customPresets.join(', ')}`);
        const ans = (
          await rl.question(`${C.cyan}?${C.reset} Delete custom presets? (y/N): `)
        ).trim();
        removeCustom = ans.toLowerCase().startsWith('y');
      }
      if (fs.existsSync(DIST_DIR)) {
        const ans = (
          await rl.question(`${C.cyan}?${C.reset} Clear dist/ build folder? (y/N): `)
        ).trim();
        removeDist = ans.toLowerCase().startsWith('y');
      }
    } finally {
      rl.close();
    }
  }

  // Reset .env back to showcase defaults
  if (fs.existsSync(ENV_PATH)) {
    fs.unlinkSync(ENV_PATH);
    console.log(`${C.green}✓ Cleared .env${C.reset} (reverted to christmas-kids + demo-showcase)`);
  } else {
    console.log(`${C.green}✓ .env already clean${C.reset} (using christmas-kids + demo-showcase)`);
  }

  if (removeCustom && customPresets.length > 0) {
    for (const file of customPresets) {
      fs.unlinkSync(path.join(PRESETS_DIR, file));
      console.log(`${C.green}✓ Removed preset:${C.reset} src/config/presets/${file}`);
    }
  }

  if (removeDist && fs.existsSync(DIST_DIR)) {
    fs.rmSync(DIST_DIR, { recursive: true, force: true });
    console.log(`${C.green}✓ Cleared dist/ folder${C.reset}`);
  }

  console.log(`\n${C.bold}Reset complete!${C.reset} Run \`npm run configure\` to set up a new event or \`npm run dev\` to preview the showcase.\n`);
}

resetConfig();
