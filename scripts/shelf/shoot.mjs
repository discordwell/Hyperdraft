// The shelf's pictures: opens each game, gets into a good moment of a fight, and saves what is on the screen as
// frontend/src/shelf/pictures/<id>.webp and, for phones, <id>-small.webp, which is all the shelf needs
// (frontend/src/shelf/Picture.tsx), with sixteen dots of it in faint.json beside them, shown until the picture has come.
//
//   node scripts/shelf/shoot.mjs --list                    which games have no picture
//   node scripts/shelf/shoot.mjs [id ...]                  takes them (no id: every game that has none)
//   node scripts/shelf/shoot.mjs --look /tmp/looks id ...  only the candidates, to choose from; then set `pick` in games.mjs
//   node scripts/shelf/shoot.mjs --stale [--take]          the card games whose board was drawn anew since their picture (git
//                                                          says so); with --take they are photographed
//
// SITE is where the roguelikes are open (default: the address in deploy.sh's config, https://hyperdraft.discordwell.com);
// SERVER is a server of this repository with the client built (default http://127.0.0.1:8131), for the card games.
// Needs the `playwright` package where node finds it (NODE_PATH) and its Chromium; the browser itself writes the WebP.
//
// A visit here is nobody's run: the roguelikes are opened under their own test hooks (`?hooks=1`), which record
// nothing, and every request to a `runlog` address is refused besides.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cardGame } from './card-games.mjs';
import { RECIPES } from './games.mjs';
import { roguelike } from './roguelikes.mjs';

const { chromium } = createRequire(join(process.cwd(), 'x.js'))('playwright');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const pictureOf = (id, phone = false) => join(ROOT, 'frontend/src/shelf/pictures', `${id}${phone ? '-small' : ''}.webp`);
export const SITE = process.env.SITE ?? 'https://hyperdraft.discordwell.com';
export const SERVER = process.env.SERVER ?? 'http://127.0.0.1:8131';
/** Widths, and the bytes a picture may weigh: a box is up to 800 wide for a roguelike and 520 for a card game. */
const LARGE = { roguelike: { width: 1280, most: 118_000 }, card: { width: 1040, most: 118_000 } };
const FAINT = join(ROOT, 'frontend/src/shelf/pictures/faint.json');
const SMALL = { roguelike: { width: 800, most: 50_000 }, card: { width: 450, most: 30_000 } };

const args = process.argv.slice(2);
const looks = args.includes('--look') ? args.splice(args.indexOf('--look'), 2)[1] : null;
const flag = (name) => args.includes(name) && args.splice(args.indexOf(name), 1).length > 0;
const listing = flag('--list'), aging = flag('--stale'), taking = flag('--take');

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
const missing = games.filter((g) => !existsSync(pictureOf(g.id))).map((g) => g.id);
console.log(missing.length ? `no picture yet: ${missing.join(', ')}` : 'every game has a picture');
if (listing) process.exit(0);

/** The last commit to what a card game shows, and to its picture, in seconds; a picture not committed yet is new. */
const git = (...said) => execFileSync('git', ['-C', ROOT, ...said], { encoding: 'utf8' }).trim();
const touched = (...paths) => Number(git('log', '-1', '--format=%ct', '--', ...paths) || 0);
const DRAWN = { mtg: ['magic'], draft: ['magic'] };
function stale(id) {
  const picture = `frontend/src/shelf/pictures/${id}.webp`;
  if (git('status', '--porcelain', '--', picture)) return false;
  const board = [`games/${id}`, ...(DRAWN[id] ?? [])].map((at) => `frontend/src/table/${at}`);
  return touched(...board, ':(exclude)*/sound.ts', ':(exclude)*.test.*') > touched(picture);
}
const old = aging ? readdirSync(join(ROOT, 'frontend/src/table/games')).filter((id) => existsSync(pictureOf(id)) && !RECIPES[id]?.kept && stale(id)) : [];
if (aging) console.log(old.length ? `older than its board: ${old.join(', ')}` : 'every picture is as new as its board');
if (aging && !taking) process.exit(0);

const wanted = args.length ? args : aging ? old : missing;
const browser = await chromium.launch({ args: ['--mute-audio', '--disable-gpu'] });

/** A picture of the page (PNG) as a WebP of the width asked, as good as the weight allows. */
async function webp(png, { width, most }) {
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
        if (blob.size <= most || quality < 0.4) return [...new Uint8Array(await blob.arrayBuffer())];
      }
    }, { data: png.toString('base64'), width, most });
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
  const viewport = game.kind === 'roguelike' ? { width: 1200, height: 750 } : { width: 1728, height: 934 };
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
    const [file, small] = [Buffer.from(await webp(best.png, LARGE[game.kind])), Buffer.from(await webp(best.png, SMALL[game.kind]))];
    writeFileSync(pictureOf(id), file);
    writeFileSync(pictureOf(id, true), small);
    const faint = Buffer.from(await webp(best.png, { width: 16, most: 200 })).toString('base64');
    const all = { ...JSON.parse(readFileSync(FAINT, 'utf8')), [id]: `data:image/webp;base64,${faint}` };
    writeFileSync(FAINT, `${JSON.stringify(Object.fromEntries(Object.entries(all).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1)}\n`);
    console.log(`${id}: ${best.name}, ${Math.round(file.length / 1024)} KB and ${Math.round(small.length / 1024)} KB`);
  } catch (e) {
    console.log(`${id}: ${String(e).split('\n')[0]}`);
    process.exitCode = 1;
  } finally {
    await context.close();
  }
}
await browser.close();
