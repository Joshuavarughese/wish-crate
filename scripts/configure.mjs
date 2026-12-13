#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const THEMES_DIR = path.join(ROOT, 'src/themes');
const PRESETS_DIR = path.join(ROOT, 'src/config/presets');
const PUBLIC_DIR = path.join(ROOT, 'public');

const C = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  pink: '\x1b[35m',
  gold: '\x1b[33m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  red: '\x1b[31m',
};

const BOX_STYLES = [
  { name: 'Rose-Gold', boxColor: 'linear-gradient(145deg, #db2777, #9d174d)', ribbonColor: '#ffd970' },
  { name: 'Lavender', boxColor: 'linear-gradient(145deg, #9333ea, #6b21a8)', ribbonColor: '#f5f5f5' },
  { name: 'Emerald', boxColor: 'linear-gradient(145deg, #059669, #065f46)', ribbonColor: '#f5f5f5' },
  { name: 'Crimson', boxColor: 'linear-gradient(145deg, #dc2626, #991b1b)', ribbonColor: '#fbcfe8' },
  { name: 'Berry-Pink', boxColor: 'linear-gradient(145deg, #be185d, #831843)', ribbonColor: '#fbcfe8' },
  { name: 'Champagne-Gold', boxColor: 'linear-gradient(145deg, #d97706, #92400e)', ribbonColor: '#fef08a' },
];

const DEFAULT_SONG_URL =
  'https://cms-artifacts.motionarray.com/content/motion-array/910500/Happy_Birthday_Funk_mp3.mp3?Expires=2003732934799&Key-Pair-Id=K2ZDLYDZI2R1DF&Signature=UfNIjMd0JJ9KZFJGbg-0pqbB3CyOIxEaHskfS8Yr0DLVmokIXeA03OOnhjcN6M0Yj2XLl-6ZjH9fR-oGLH773Ta1NkZus0XbiWZ-qB-QgK-YWguCAZu6JvqImumeIJZkKRVchvV57E4T5Zja7g3Rn8RkJzHM3sPQE2SpSLqMOuCEC8~ybuyyHVs58swAfFuHkqce3brSBWWQjSDijWCM8KCYAi84L-QyLWDPTIU-XFrqP8uY87fn3R5314v3Q6P3cQLxvbtd5EcCcUIOdt-6FqZvDJlGWSvy1u7JWnlL-O8gy24LDVwNIDr1LNrYG5i9MohwqluBzHCxJebrhx43tg__';

function sanitizeSlug(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function ask(rl, label, fallback = '') {
  const hint = fallback ? ` ${C.dim}[${fallback}]${C.reset}` : '';
  const ans = (await rl.question(`${C.cyan}?${C.reset} ${C.bold}${label}${C.reset}${hint}: `)).trim();
  return ans || fallback;
}

async function main() {
  const rl = readline.createInterface({ input, output });

  console.log(`\n${C.pink}${C.bold}======================================================${C.reset}`);
  console.log(`${C.gold}${C.bold}   Celebration Page Builder — Interactive TUI Setup${C.reset}`);
  console.log(`${C.pink}${C.bold}======================================================${C.reset}\n`);

  try {
    // 1. Select Theme
    const themes = fs
      .readdirSync(THEMES_DIR, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);

    console.log(`${C.gold}Available Themes:${C.reset}`);
    themes.forEach((t, i) => console.log(`  ${C.bold}${i + 1}.${C.reset} ${t}`));
    const themePick = await ask(rl, 'Choose theme number or name', '1');
    const themeIndex = Number(themePick) - 1;
    const selectedTheme =
      Number.isInteger(themeIndex) && themes[themeIndex]
        ? themes[themeIndex]
        : themes.includes(themePick)
        ? themePick
        : themes[0];

    // 2. Basic Recipient Info
    console.log(`\n${C.gold}--- Recipient Details ---${C.reset}`);
    const kidName = await ask(rl, 'Recipient name', 'Mia');
    const ageStr = await ask(rl, 'Age', '9');
    const age = Math.max(1, Number(ageStr) || 9);
    const defaultSlug = sanitizeSlug(`${kidName}-${age}`);
    const presetSlug = sanitizeSlug(await ask(rl, 'Preset file name (no .ts)', defaultSlug));
    const occasionLabel = await ask(rl, 'Occasion label', `A Magical Princess ${age}th Birthday`);

    // 3. Photo from public/
    const publicImages = fs.existsSync(PUBLIC_DIR)
      ? fs.readdirSync(PUBLIC_DIR).filter((f) => /\.(png|jpe?g|webp|gif)$/i.test(f))
      : [];
    if (publicImages.length > 0) {
      console.log(`\n${C.gold}Images found in public/:${C.reset}`);
      publicImages.forEach((img, i) => console.log(`  ${i + 1}. /${img}`));
    }
    const photoInput = await ask(
      rl,
      'Photo path (number from list or /filename.jpg)',
      publicImages[0] ? `/${publicImages[0]}` : '/kid-photo.jpg'
    );
    const photoIdx = Number(photoInput) - 1;
    const photoPath =
      Number.isInteger(photoIdx) && publicImages[photoIdx]
        ? `/${publicImages[photoIdx]}`
        : photoInput.startsWith('/')
        ? photoInput
        : `/${photoInput}`;

    // 4. Tree Light Theme
    const treeTheme = await ask(
      rl,
      'Tree light theme (princess / golden / candy / rainbow)',
      'princess'
    );

    // 5. Nice-List Reasons
    console.log(`\n${C.gold}--- 3 Super-Nice List Reasons ---${C.reset}`);
    const niceListReasons = [
      await ask(rl, 'Reason 1', 'Has the brightest, kindest heart and makes everyone smile'),
      await ask(rl, 'Reason 2', 'Shines like a Christmas star with creativity and sparkle'),
      await ask(rl, 'Reason 3', 'Brings so much love, giggles, and warmth to our whole family'),
    ];

    // 6. Family Wishes
    console.log(`\n${C.gold}--- Family Gift Box Wishes ---${C.reset}`);
    const familyWishes = [];
    let addMore = true;
    let idx = 1;
    while (addMore) {
      const from = await ask(rl, `Wish #${idx} From`, idx === 1 ? 'Mom & Dad' : 'Santa Claus');
      const message = await ask(
        rl,
        `Wish #${idx} Message`,
        `Happy ${age}th Birthday, ${kidName}! Wishing you endless joy and magic!`
      );
      console.log(`  Box colors: ${BOX_STYLES.map((b, i) => `${i + 1}=${b.name}`).join(', ')}`);
      const stylePick = Number(await ask(rl, `Wish #${idx} Box color (1-${BOX_STYLES.length})`, String(((idx - 1) % BOX_STYLES.length) + 1)));
      const style = BOX_STYLES[(stylePick - 1) % BOX_STYLES.length] || BOX_STYLES[0];

      familyWishes.push({
        id: idx,
        from,
        title: `A ${style.name} Box from ${from}`,
        message,
        boxColor: style.boxColor,
        ribbonColor: style.ribbonColor,
      });

      const moreAns = await ask(rl, 'Add another family wish? (y/n)', idx < 2 ? 'y' : 'n');
      addMore = moreAns.toLowerCase().startsWith('y');
      idx++;
    }

    // 7. Letters
    console.log(`\n${C.gold}--- Pop-Out Letters ---${C.reset}`);
    const santaLetterGreeting = await ask(rl, 'Santa letter greeting', `Dearest ${kidName},`);
    const santaLetterBody = await ask(
      rl,
      'Santa letter body',
      `Rudolph and I flew across the starry midnight sky as fast as our sleigh could go for your ${age}th Birthday! Keep sparkling with kindness and big dreams — this year is going to be your most magical adventure yet!`
    );
    const personalLetterFrom = await ask(rl, 'Personal letter From', 'Mom & Dad');
    const personalLetterGreeting = await ask(rl, 'Personal letter greeting', `Dearest ${kidName},`);
    const personalLetterBody = await ask(
      rl,
      'Personal letter body',
      `Happy ${age}th Birthday! We are so blessed to have you in our lives and so proud of the wonderful person you are becoming. Always remember how much you are loved!`
    );

    // 8. Bible Verse & Grand Surprise
    console.log(`\n${C.gold}--- Bible Blessing & Grand Finale ---${C.reset}`);
    const bibleVerse = await ask(
      rl,
      'Bible verse',
      'The Lord bless you and keep you; the Lord make his face shine upon you and be gracious to you; the Lord turn his face toward you and give you peace.'
    );
    const bibleReference = await ask(rl, 'Bible reference', 'Numbers 6:24–26');
    const bibleBlessingNote = await ask(
      rl,
      'Blessing note',
      `May God’s love, joy, and grace surround you on your ${age}th birthday and every day as you shine!`
    );
    const grandSurpriseTitle = await ask(rl, 'Grand surprise title', 'Your Birthday Treasure Awaits!');
    const grandSurpriseMessage = await ask(
      rl,
      'Grand surprise message',
      `Look under the real Christmas tree — your special ${age}th Birthday surprise is waiting for you!`
    );
    const signedBy = await ask(rl, 'Signed by', 'Santa Claus, Rudolph & All Your Family');
    const birthdaySongUrl = await ask(rl, 'Birthday song MP3 URL', DEFAULT_SONG_URL);

    // Build TypeScript Preset File
    const configObj = {
      kidName,
      age,
      occasionLabel,
      photoPath,
      treeTheme,
      niceListReasons,
      familyWishes,
      grandSurpriseTitle,
      grandSurpriseMessage,
      signedBy,
      birthdaySongUrl,
      santaLetterGreeting,
      santaLetterBody,
      personalLetterFrom,
      personalLetterGreeting,
      personalLetterBody,
      bibleVerse,
      bibleReference,
      bibleBlessingNote,
    };

    const presetPath = path.join(PRESETS_DIR, `${presetSlug}.ts`);
    const fileContent = `import { CelebrationConfig } from '../../shared/types/celebration';

/**
 * Generated by \`npm run configure\`
 * Build with: VITE_THEME=${selectedTheme} VITE_PRESET=${presetSlug} npm run build
 */
export const EVENT_CONFIG: CelebrationConfig = ${JSON.stringify(configObj, null, 2)};
`;

    fs.mkdirSync(PRESETS_DIR, { recursive: true });
    fs.writeFileSync(presetPath, fileContent, 'utf8');

    // Update .env so plain `npm run dev` / `npm run build` uses this selection
    const envPath = path.join(ROOT, '.env');
    fs.writeFileSync(
      envPath,
      `VITE_THEME=${selectedTheme}\nVITE_PRESET=${presetSlug}\n`,
      'utf8'
    );

    console.log(`\n${C.green}${C.bold}✓ Saved preset:${C.reset} src/config/presets/${presetSlug}.ts`);
    console.log(`${C.green}${C.bold}✓ Updated .env:${C.reset} VITE_THEME=${selectedTheme}, VITE_PRESET=${presetSlug}`);

    const buildNow = await ask(rl, '\nRun production build (npm run build) now? (y/n)', 'n');
    rl.close();

    if (buildNow.toLowerCase().startsWith('y')) {
      console.log(`\n${C.cyan}Building dist/ for ${selectedTheme} + ${presetSlug}...${C.reset}`);
      execSync('npm run build', { cwd: ROOT, stdio: 'inherit' });
      console.log(`\n${C.green}${C.bold}✓ Build complete! Deploy the dist/ folder to Netlify Drop.${C.reset}\n`);
    } else {
      console.log(`\nRun ${C.bold}npm run dev${C.reset} to preview or ${C.bold}npm run build${C.reset} when ready.\n`);
    }
  } catch (err) {
    rl.close();
    console.error(`${C.red}Configuration cancelled or failed:${C.reset}`, err);
    process.exit(1);
  }
}

main();
