// The shelf's pictures: opens each game, gets into a good moment of a fight, and saves what is on the screen as
// frontend/src/shelf/pictures/<id>.webp and, for phones, <id>-small.webp, which is all the shelf needs
// (frontend/src/shelf/Picture.tsx), with sixteen dots of it in faint.json beside them, shown until the picture has come.
//
//   node scripts/shelf/shoot.mjs --list                    which games have no picture
//   node scripts/shelf/shoot.mjs [id ...]                  takes them (no id: every game that has none)
//   node scripts/shelf/shoot.mjs --look /tmp/looks id ...  only the candidates, to choose from; then set `pick` in games.mjs
//   node scripts/shelf/shoot.mjs --stale [--take]          the card games whose board was drawn anew since their picture (git
//                                                          says so); with --take they are photographed
//   node scripts/shelf/shoot.mjs --build <folder> --out <folder> id   a roguelike's build that is on no site yet: shelf.webp,
//                                                          shelf-small.webp and faint.txt into the second folder, for the
//                                                          game to bring along as it is published (scripts/roguelike/picture.py)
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
import { serveBuild } from './build-site.mjs';
import { cardGame } from './card-games.mjs';
import { RECIPES } from './games.mjs';
import { roguelike } from './roguelikes.mjs';

const from = createRequire(join(process.cwd(), 'x.js'));
const playwright = () => {
  try {
    return from('playwright');
  } catch (e) {
    try {
      return from('@playwright/test'); // the yard's own
    } catch {
      throw e;
    }
  }
};
const { chromium } = playwright();
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const pictureOf = (id, phone = false) => join(ROOT, 'frontend/src/shelf/pictures', `${id}${phone ? '-small' : ''}.webp`);
export const SITE = process.env.SITE ?? 'https://hyperdraft.discordwell.com';
export const SERVER = process.env.SERVER ?? 'http://127.0.0.1:8131';
/** Widths, and the bytes a picture may weigh: a box is up to 800 wide for a roguelike and 520 for a card game. */
const LARGE = { roguelike: { width: 1280, most: 118_000 }, card: { width: 1040, most: 118_000 } };
const FAINT = join(ROOT, 'frontend/src/shelf/pictures/faint.json');
const LAID = join(ROOT, 'frontend/src/shelf/pictures/laid.json');
const SMALL = { roguelike: { width: 800, most: 50_000 }, card: { width: 450, most: 30_000 } };

/** How far a picture's light spreads round its mean, of 255, at least. */
const PLAIN = 9;

const args = process.argv.slice(2);
const looks = args.includes('--look') ? args.splice(args.indexOf('--look'), 2)[1] : null;
const [build, out] = ['--build', '--out'].map((name) => (args.includes(name) ? args.splice(args.indexOf(name), 2)[1] : null));
const flag = (name) => args.includes(name) && args.splice(args.indexOf(name), 1).length > 0;
const listing = flag('--list'), aging = flag('--stale'), taking = flag('--take');

const ask = async (url) => {
  try {
    return await (await fetch(url)).json();
  } catch {
    return null;
  }
};
const own = build && (await serveBuild(build, args[0]));
const site = own ? own.url : SITE;
const shelf = (await ask(`${site}/roguelike/games.json`))?.games ?? [];
const onTable = own ? [] : (await ask(`${SERVER}/api/table/games`))?.games ?? [];
const games = [...shelf.map((g) => ({ id: g.id, kind: 'roguelike' })), ...onTable.map((g) => ({ id: g.id, kind: 'card' }))];
if (!shelf.length) console.log(`no roguelikes at ${site}`);
if (!onTable.length && !own) console.log(`no card games at ${SERVER}`);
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
const old = aging ? readdirSync(join(ROOT, 'frontend/src/table/games')).filter((id) => existsSync(pictureOf(id)) && stale(id)) : [];
if (aging) console.log(old.length ? `older than its board: ${old.join(', ')}` : 'every picture is as new as its board');
if (aging && !taking) process.exit(0);

const wanted = args.length ? args : aging ? old : missing;
const browser = await chromium.launch({ args: ['--mute-audio', '--disable-gpu'] });

/** A picture of the page (PNG) as a WebP of the width asked, as good as the weight allows. One with windows gets eight steps
 * from seen through to there: a WebP keeps every step of it, and the threads over Magic's figures weighed as much as the picture. */
async function webp(png, { width, most, ground, windows }) {
  const page = await browser.newPage();
  try {
    return await page.evaluate(async ({ data, width, most, ground, windows }) => {
      const picture = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
      const height = Math.round((width * picture.height) / picture.width);
      const canvas = new OffscreenCanvas(width, height);
      const pen = canvas.getContext('2d');
      pen.imageSmoothingQuality = 'high';
      if (ground) {
        pen.fillStyle = ground;
        pen.fillRect(0, 0, width, height);
      }
      pen.drawImage(picture, 0, 0, width, height);
      if (windows) {
        const all = pen.getImageData(0, 0, width, height);
        for (let i = 3; i < all.data.length; i += 4) all.data[i] = Math.round((all.data[i] / 255) * 7) * (255 / 7);
        pen.putImageData(all, 0, 0);
      }
      for (let quality = 0.88; ; quality -= 0.04) {
        const blob = await canvas.convertToBlob({ type: 'image/webp', quality });
        if (blob.size <= most || quality < 0.4) return [...new Uint8Array(await blob.arrayBuffer())];
      }
    }, { data: png.toString('base64'), width, most, ground, windows });
  } finally {
    await page.close();
  }
}

/** One picture out of two that differ only in what stands behind windows in them, white and black: what is as bright in both
 * is there, what differs is seen through. */
async function pierced({ onWhite, png }) {
  const page = await browser.newPage();
  try {
    return Buffer.from(await page.evaluate(async (both) => {
      const [white, black] = await Promise.all(both.map(async (data) => {
        const picture = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
        const pen = new OffscreenCanvas(picture.width, picture.height).getContext('2d');
        pen.drawImage(picture, 0, 0);
        return pen.getImageData(0, 0, picture.width, picture.height);
      }));
      for (let i = 0; i < black.data.length; i += 4) {
        const through = Math.max(0, Math.min(1, ((white.data[i] - black.data[i]) + (white.data[i + 1] - black.data[i + 1]) + (white.data[i + 2] - black.data[i + 2])) / 765));
        const there = through < 0.02 ? 1 : 1 - through;
        for (let c = 0; c < 3; c++) black.data[i + c] = there < 0.01 ? 0 : Math.min(255, black.data[i + c] / there);
        black.data[i + 3] = Math.round(there * 255);
      }
      const canvas = new OffscreenCanvas(black.width, black.height);
      canvas.getContext('2d').putImageData(black, 0, 0);
      return [...new Uint8Array(await (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer())];
    }, [onWhite.toString('base64'), png.toString('base64')]));
  } finally {
    await page.close();
  }
}

/** A roguelike's page whose pictures are taken once all it asked for has come and two in a row are the same: the title may still
 * be melting away over the fight when the game calls itself settled, and its people may still be on their way (a boss and his
 * men were missing from their own fight, 2026-12-31). */
function patient(page) {
  const take = page.screenshot.bind(page);
  page.screenshot = async (of) => {
    await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
    await new Promise((ok) => setTimeout(ok, 2500));
    let last = await take(of);
    for (let tries = 0; tries < 12; tries++) {
      await new Promise((ok) => setTimeout(ok, 1200));
      const next = await take(of);
      if (Math.abs(next.length - last.length) < last.length * 0.002) return next;
      last = next;
    }
    return last;
  };
  return page;
}

/** Whether a picture is nearly one colour: a page that did not draw. */
async function plain(png) {
  const page = await browser.newPage();
  try {
    const spread = await page.evaluate(async (data) => {
      const pen = new OffscreenCanvas(48, 30).getContext('2d');
      pen.drawImage(await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob()), 0, 0, 48, 30);
      const light = pen.getImageData(0, 0, 48, 30).data.reduce((all, v, i) => (i % 4 === 3 ? all : [...all, v]), []);
      const mean = light.reduce((a, b) => a + b, 0) / light.length;
      return Math.sqrt(light.reduce((a, b) => a + (b - mean) ** 2, 0) / light.length);
    }, png.toString('base64'));
    return spread < PLAIN;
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
  const context = await browser.newContext({ viewport: recipe.window ?? viewport, deviceScaleFactor: 1.5, ...(game.kind === 'roguelike' && { reducedMotion: 'reduce' }) });
  await context.route(/runlog/, (route) => route.abort());
  const page = await context.newPage();
  try {
    const taken = await (game.kind === 'roguelike' ? roguelike : cardGame)(game.kind === 'roguelike' ? patient(page) : page, { id, recipe, site, server: SERVER, all: looks !== null });
    if (looks) {
      mkdirSync(looks, { recursive: true });
      for (const t of taken) writeFileSync(join(looks, `${id}-${t.name}.png`), t.png);
      console.log(`${id}: ${taken.map((t) => `${t.name} (${t.score})`).join(', ')}`);
      continue;
    }
    const best = taken.find((t) => t.name === recipe.pick) ?? taken.sort((a, b) => b.score - a.score)[0];
    if (best.onWhite) best.png = await pierced(best);
    const windows = Boolean(best.laid), [file, small] = [Buffer.from(await webp(best.png, { ...LARGE[game.kind], windows })), Buffer.from(await webp(best.png, { ...SMALL[game.kind], windows }))];
    if (own) {
      if (own.missing.length) throw new Error(`${own.missing.length} of its files are not in its build, ${own.missing[0]} first`);
      if (await plain(best.png)) throw new Error('its picture is nearly one colour');
      const dots = Buffer.from(await webp(best.png, { width: 16, most: 200 })).toString('base64');
      writeFileSync(join(out, 'shelf.webp'), file);
      writeFileSync(join(out, 'shelf-small.webp'), small);
      writeFileSync(join(out, 'faint.txt'), `data:image/webp;base64,${dots}`);
      console.log(`${id}: ${best.name}, ${Math.round(file.length / 1024)} KB and ${Math.round(small.length / 1024)} KB`);
      continue;
    }
    writeFileSync(pictureOf(id), file);
    writeFileSync(pictureOf(id, true), small);
    if (best.laid) writeFileSync(LAID, `${JSON.stringify({ ...JSON.parse(readFileSync(LAID, 'utf8')), [id]: best.laid }, null, 1)}\n`);
    const faint = Buffer.from(await webp(best.png, { width: 16, most: 200, ground: '#8f97a3' })).toString('base64');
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
own?.close();
