// The shelf's pictures: opens each game, gets into a good moment of a fight, and saves what is on the screen as
// frontend/public/shelf/<id>.webp, with its size and a mark of its content in frontend/src/shelf/pictures.json.
//
//   node scripts/shelf/shoot.mjs --list                    which games have no picture
//   node scripts/shelf/shoot.mjs [id ...]                  takes them (no id: every game that has none)
//   node scripts/shelf/shoot.mjs --look /tmp/looks id ...  only the candidates, to choose from; then set `pick` in games.mjs
//
// SITE is where the roguelikes are open (default: the address in deploy.sh's config, https://hyperdraft.discordwell.com);
// SERVER is a server of this repository with the client built (default http://127.0.0.1:8131), for the card games.
// Needs the `playwright` package where node finds it (NODE_PATH) and its Chromium; the browser itself writes the WebP.
//
// A visit here is nobody's run: the roguelikes are opened under their own test hooks (`?hooks=1`), which record
// nothing, and every request to a `runlog` address is refused besides.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cardGame } from './card-games.mjs';
import { RECIPES } from './games.mjs';
import { roguelike } from './roguelikes.mjs';

const { chromium } = createRequire(join(process.cwd(), 'x.js'))('playwright');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = join(ROOT, 'frontend/public/shelf');
const BOOK = join(ROOT, 'frontend/src/shelf/pictures.json');
export const SITE = process.env.SITE ?? 'https://hyperdraft.discordwell.com';
export const SERVER = process.env.SERVER ?? 'http://127.0.0.1:8131';
const MOST = 118_000; // bytes a picture may weigh

const args = process.argv.slice(2);
const looks = args.includes('--look') ? args.splice(args.indexOf('--look'), 2)[1] : null;
const listing = args.includes('--list') && args.splice(args.indexOf('--list'), 1).length > 0;

const book = JSON.parse(readFileSync(BOOK, 'utf8'));
const ask = async (url) => {
  try {
    return await (await fetch(url)).json();
  } catch {
    return null;
  }
};
const shelf = (await ask(`${SITE}/roguelike/games.json`))?.games ?? [];
const onTable = (await ask(`${SERVER}/api/table/games`))?.games ?? [];
const games = [...shelf.map((g) => ({ id: g.id, kind: 'roguelike' })), ...onTable.map((g) => ({ id: g.id, kind: 'card' }))];
if (!shelf.length) console.log(`no roguelikes at ${SITE}`);
if (!onTable.length) console.log(`no card games at ${SERVER}`);
const missing = games.filter((g) => !book[g.id]).map((g) => g.id);
console.log(missing.length ? `no picture yet: ${missing.join(', ')}` : 'every game has a picture');
if (listing) process.exit(0);

const wanted = args.length ? args : missing;
const browser = await chromium.launch({ args: ['--mute-audio', '--disable-gpu'] });

/** A picture of the page (PNG) as a WebP of the width asked, as good as the weight allows. */
async function webp(png, width) {
  const page = await browser.newPage();
  try {
    return await page.evaluate(async ({ data, width, most }) => {
      const picture = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
      const height = Math.round((width * picture.height) / picture.width);
      const canvas = new OffscreenCanvas(width, height);
      const pen = canvas.getContext('2d');
      pen.imageSmoothingQuality = 'high';
      pen.drawImage(picture, 0, 0, width, height);
      for (let quality = 0.88; ; quality -= 0.04) {
        const blob = await canvas.convertToBlob({ type: 'image/webp', quality });
        if (blob.size <= most || quality < 0.4) return { height, bytes: [...new Uint8Array(await blob.arrayBuffer())] };
      }
    }, { data: png.toString('base64'), width, most: MOST });
  } finally {
    await page.close();
  }
}

for (const id of wanted) {
  const game = games.find((g) => g.id === id);
  if (!game) {
    console.log(`${id}: not on the shelf or the table`);
    continue;
  }
  const recipe = RECIPES[id] ?? {};
  // A roguelike's box is up to 800 wide on the shelf, a card game's 340: each is saved at a size that is sharp there.
  const [viewport, wide] = game.kind === 'roguelike' ? [{ width: 1200, height: 750 }, 1280] : [{ width: 1180, height: 738 }, 720];
  const context = await browser.newContext({ viewport: recipe.window ?? viewport, deviceScaleFactor: 1.5 });
  await context.route(/runlog/, (route) => route.abort());
  const page = await context.newPage();
  try {
    const taken = await (game.kind === 'roguelike' ? roguelike : cardGame)(page, { id, recipe, site: SITE, server: SERVER, all: looks !== null });
    if (looks) {
      mkdirSync(looks, { recursive: true });
      for (const t of taken) writeFileSync(join(looks, `${id}-${t.name}.png`), t.png);
      console.log(`${id}: ${taken.map((t) => `${t.name} (${t.score})`).join(', ')}`);
      continue;
    }
    const best = taken.find((t) => t.name === recipe.pick) ?? taken.sort((a, b) => b.score - a.score)[0];
    const { height, bytes } = await webp(best.png, wide);
    const file = Buffer.from(bytes);
    mkdirSync(OUT, { recursive: true });
    writeFileSync(join(OUT, `${id}.webp`), file);
    book[id] = { v: createHash('sha1').update(file).digest('hex').slice(0, 8), w: wide, h: height };
    writeFileSync(BOOK, JSON.stringify(Object.fromEntries(Object.entries(book).sort()), null, 2) + '\n');
    console.log(`${id}: ${best.name}, ${Math.round(file.length / 1024)} KB`);
  } catch (e) {
    console.log(`${id}: ${String(e).split('\n')[0]}`);
    process.exitCode = 1;
  } finally {
    await context.close();
  }
}
await browser.close();
