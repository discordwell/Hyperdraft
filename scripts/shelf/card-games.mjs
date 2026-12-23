/** A card game's candidates: a match on SERVER from a fixed deal, played by a player that fills its board, photographed
 * at the start of each of its turns (`turn5`), when it has done what it could (`turn5-played`) and, where the recipe
 * says `at`, whenever it may make a move of that kind (`break1`). The strip along the
 * top is cut off: the picture is the board. */
import { readFileSync } from 'node:fs';

const ENDS = /(^|_)(end|pass|done|keep)/;
const BLOWS = /attack|strike|raid/;
/** How many things lie on your side of the board: every id under `you` that is in no hand, pile or yard. */
const inPlay = (board) => Object.entries(board?.you ?? {}).filter(([where]) => !/hand|grave|discard|deck|library|yard|pile|spent/.test(where))
  .reduce((n, [, held]) => n + (Array.isArray(held) ? held.filter((one) => one !== null).length : 0), 0); // an empty place is held open with a null

const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** The part of a board a recipe asks for, in the shelf's own shape: `crop: [left, top, width]`, all three as shares of the board. */
async function clipOf(part, crop) {
  const box = await part.boundingBox();
  if (!crop) return box;
  const width = crop[2] * box.width, height = (width * 10) / 16;
  return { x: box.x + crop[0] * box.width, y: Math.min(box.y + crop[1] * box.height, box.y + box.height - height), width, height };
}

/** A picture of it once it stands still: a board may still be loading, painting its glass or calling out the turn. */
export async function settled(page, part, crop) {
  const clip = await clipOf(part, crop), take = () => page.screenshot({ clip });
  let png = await take();
  for (let tries = 0; tries < 20; tries++) {
    await wait(1200);
    const next = await take();
    if (Math.abs(next.length - png.length) < png.length * 0.01) return next;
    png = next;
  }
  return png;
}

const artOf = (address) => decodeURIComponent(/\/api\/pic\/([^?]+)/.exec(address)?.[1] ?? '');

/** Every painting the server sends arrives in one plain colour from here on, as large as it is; `sizes` keeps how large. */
async function plainPaintings(page, colour, sizes) {
  const dyer = await page.context().newPage(), made = new Map();
  await page.unrouteAll({ behavior: 'ignoreErrors' }); // a painting may be on its way to a page that is gone
  await page.route('**/api/pic/**', async (route) => {
    const answer = await route.fetch();
    if (!answer.ok()) return route.fulfill({ response: answer });
    const [width, height] = await dyer.evaluate(async (data) => {
      const it = await createImageBitmap(await (await fetch(`data:image/webp;base64,${data}`)).blob());
      return [it.width, it.height];
    }, (await answer.body()).toString('base64'));
    sizes[artOf(route.request().url())] = [width, height];
    const size = `${width} ${height}`;
    if (!made.has(size)) made.set(size, dyer.evaluate(async ([w, h, dye]) => {
      const sheet = new OffscreenCanvas(w, h), pen = sheet.getContext('2d');
      pen.fillStyle = dye;
      pen.fillRect(0, 0, w, h);
      return [...new Uint8Array(await (await sheet.convertToBlob({ type: 'image/png' })).arrayBuffer())];
    }, [width, height, colour]));
    return route.fulfill({ contentType: 'image/png', body: Buffer.from(await made.get(size)) });
  });
}

/** Where in the picture each painting lies, whole, in shares of it, and how much of it is cut away: [top, right, bottom,
 * left] in shares of the painting. A game that weaves its figures into canvases (Magic) says in `cuts` which part of a
 * painting each one is (its outlines.json); `cards` says which card is which, `sizes` how large its painting is. */
const laidOut = (page, clip, { cuts, cards, sizes }) => page.evaluate(([clip, cuts, cards, sizes]) => {
  const laid = [], round = (n) => Math.round(n * 1e4) / 1e4, SHEET = 626; // the outlines are drawn on paintings this wide
  const seen = (it) => it.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  /** The painting lies at x, y, so large; `box` is what of it can be seen. */
  const put = (art, x, y, w, h, box) => {
    if (box.right <= clip.x || box.left >= clip.x + clip.width || box.bottom <= clip.y || box.top >= clip.y + clip.height || !(w > 0)) return;
    const cut = [(box.top - y) / h, (x + w - box.right) / w, (y + h - box.bottom) / h, (box.left - x) / w].map((n) => Math.max(0, round(n)));
    laid.push({ art, x: round((x + w / 2 - clip.x) / clip.width), y: round((y + h / 2 - clip.y) / clip.height), w: round(w / clip.width), ...(cut.some((n) => n > 0.002) && { cut }) });
  };
  for (const img of document.querySelectorAll('.t-board img')) {
    const art = decodeURIComponent(/\/api\/pic\/([^?]+)/.exec(img.currentSrc)?.[1] ?? '');
    if (!art || !seen(img)) continue;
    const box = img.getBoundingClientRect(), { objectFit, objectPosition } = getComputedStyle(img), across = img.naturalWidth / img.naturalHeight;
    const w = objectFit === 'cover' ? Math.max(box.width, box.height * across) : box.width, h = objectFit === 'cover' ? w / across : box.height;
    const [px, py] = objectPosition.split(' ').map((p) => parseFloat(p) / 100);
    put(art, box.left + (box.width - w) * px, box.top + (box.height - h) * py, w, h, box);
  }
  for (const it of cuts ? document.querySelectorAll('.t-board [data-thing]') : []) {
    const card = cards[it.dataset.thing], art = decodeURIComponent(card?.art?.replace(/^\/api\/pic\//, '') ?? ''), sheet = [...it.querySelectorAll('canvas')].find(seen);
    if (!sizes[art] || !sheet) continue;
    const cut = cuts[card.token ? `token:${card.name}` : card.name], high = (SHEET * sizes[art][1]) / sizes[art][0];
    const [cx, cy, r] = cut?.round ?? [SHEET / 2, high / 2, high / 2], [bx, by, bw] = cut?.box ?? [cx - r, cy - r, 2 * r];
    const { width, height } = it.getBoundingClientRect(), up = sheet.parentElement.getBoundingClientRect(); // it may be lifted, or lean
    const left = (up.left + up.right - width) / 2, top = (up.top + up.bottom - height) / 2, k = width / bw;
    put(art, left - bx * k, top - by * k, SHEET * k, high * k, { left, top, right: left + width, bottom: top + height });
  }
  return laid;
}, [clip, cuts, cards, sizes]);

/** A board whose paintings are not ours to publish. It is photographed twice, once with all of them white and once with all
 * of them black (`onWhite`, `png`), so that the picture gets windows where they lie (shoot.mjs, `pierced`), with every
 * thread, shadow and word that the game puts over them; `laid` says which lay where. The page lays them behind it. */
async function windows(page, open, crop, lay, cards) {
  const cuts = lay.cuts && JSON.parse(readFileSync(new URL(`../../${lay.cuts}`, import.meta.url), 'utf8')), part = page.locator('.t-board'), sizes = {};
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const shot = async (colour) => {
    await plainPaintings(page, colour, sizes);
    await open();
    await page.addStyleTag({ content: '*, *::before, *::after { animation-play-state: paused !important; }' });
    return settled(page, part, crop);
  };
  const onWhite = await shot('#fff'), png = await shot('#000');
  const laid = await laidOut(page, await clipOf(part, crop), { cuts, cards, sizes });
  await page.unrouteAll({ behavior: 'ignoreErrors' });
  return { onWhite, png, laid };
}

/** A draft's candidates: the pack that lies open after so many picks, with what was taken before it (`pack3`). */
async function packs(page, { seed, server, picks, crop }) {
  const ask = async (path, body) => (await fetch(`${server}/api/draft${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json();
  let run = await ask('', { level: 'regular', seed });
  const taken = [];
  for (let n = 0; n <= Math.max(...picks) && run.phase === 'pick'; n++) {
    if (picks.includes(n)) {
      await page.goto(`${server}/draft/draft/run/${run.id}`);
      await page.waitForSelector('.dr-car [data-card]', { state: 'attached', timeout: 90000 });
      taken.push({ name: `pack${n}`, score: run.pack.length, png: await settled(page, page.locator('.dr-car'), crop) });
    }
    run = await ask(`/${run.id}/pick`, { cards: run.pack.slice(0, run.take), made: run.picks.made });
  }
  return taken;
}

/** The game's door, for a game whose table shows nothing that may be published. */
async function door(page, { id, server, crop, hide }) {
  await page.goto(`${server}/draft/${id}`);
  await page.waitForSelector('.t-door, [class$=-door]', { timeout: 90000 });
  if (hide) await page.addStyleTag({ content: `${hide} { visibility: hidden !important; }` });
  return [{ name: 'door', score: 0, png: await settled(page, page.locator('body'), crop) }];
}

export async function cardGame(page, { id, recipe, server, all }) {
  const crop = all ? undefined : recipe.crop; // the candidates are shown whole, to find the part
  if (recipe.pick === 'door' && !all) return door(page, { id, server, crop, hide: recipe.hide });
  const { level = 'regular', decks = {}, unready, hide, dress, lay, full = inPlay, blows = BLOWS, at, play } = recipe;
  const seed = Number(process.env.SEED ?? recipe.seed ?? 7), turns = process.env.TURNS?.split(',').map(Number) ?? recipe.turns ?? [3, 4, 5, 6, 7, 8];
  const ask = async (path, body) => {
    const answer = await fetch(`${server}/api/table${path}`, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!answer.ok) throw new Error(`${path}: ${answer.status} ${(await answer.text()).slice(0, 200)}`);
    return answer.json();
  };
  await page.addInitScript((game) => {
    localStorage.setItem('hyperdraft:table:intro', JSON.stringify([game]));
    localStorage.setItem('hyperdraft:table:pace', '"fast"');
  }, id);
  if (id === 'draft') return packs(page, { seed, server, picks: all ? [0, 2, 3, 4, 7, 9] : [Number(recipe.pick?.slice(4) ?? 3)], crop });
  let match = await ask('', { game: id, level, seed, ...decks });
  const taken = [];
  let mine = 0, over = false, stood = 0;
  const board = () => match.steps.at(-1)?.board;
  /** Photographs the board as it stands; true when it was the one asked for. */
  const look = async (name) => {
    if (!all && recipe.pick && recipe.pick !== name) return false;
    const open = async () => {
      await page.goto(`${server}/play/${match.id}`);
      await page.waitForSelector('.t-board [data-thing]', { state: 'attached', timeout: 90000 }); // the first of them may lie out of sight
      await page.mouse.move(2, 2);
      if (hide) await page.addStyleTag({ content: `${hide} { visibility: hidden !important; }` });
      if (dress) await page.addStyleTag({ content: dress });
      if (unready) await page.waitForFunction((some) => !document.querySelector(some), unready, { timeout: 90000 });
    };
    const pierce = lay && !all; // to choose from, they are shown as they are played
    const { onWhite, png, laid } = pierce ? await windows(page, open, crop, lay, board().cards) : (await open(), { png: await settled(page, page.locator('.t-board'), crop) });
    const things = await page.evaluate(() => new Set([...document.querySelectorAll('.t-board [data-thing]')].map((t) => t.dataset.thing)).size);
    taken.push({ name, score: things, onWhite, png, laid });
    return !all && recipe.pick === name;
  };
  while (!over && mine < Math.max(...turns)) {
    while (match.turn === 'foe' && !match.over) match = await ask(`/${match.id}?since=${match.last - 1}&wait=20`);
    if (match.over) break;
    mine += 1;
    if (turns.includes(mine) && (await look(`turn${mine}`))) return taken;
    // Its own turn: whatever puts the most on its side of the board, looked at first; a blow now and then; then an end.
    const turn = board()?.turn;
    for (let n = 0; n < 40; n++) {
      const can = match.moves.filter((m) => !m.why_not);
      if (at && can.some((m) => m.kind === at) && (await look(`${at}${(stood += 1)}`))) return taken;
      const kept = can.find((m) => m.kind === 'keep'); // an opening hand is no turn yet
      if (kept) {
        match = await ask(`/${match.id}/move`, { move: kept.id, at: match.last });
        mine = 0;
        break;
      }
      const cards = board()?.cards ?? {}, strength = (m) => cards[m.id.split(/[:|]/)[1]]?.power ?? -1;
      const next = play?.map((kind) => can.filter((m) => m.kind === kind).sort((a, b) => strength(b) - strength(a))[0]).find(Boolean);
      const quiet = next || play ? [] : can.filter((m) => !ENDS.test(m.kind) && !blows.test(m.kind)).slice(0, 24);
      let best = null, most = inPlay(board());
      for (const m of quiet) {
        const seen = await ask(`/${match.id}/preview`, { move: m.id, at: match.last }).catch(() => null);
        const now = full(seen?.board ?? seen?.steps?.at(-1)?.board ?? board());
        if (now > most) [best, most] = [m, now];
      }
      const end = can.find((m) => ENDS.test(m.kind));
      const move = next ?? best ?? (!play && mine % 2 ? can.find((m) => blows.test(m.kind)) : undefined) ?? end ?? quiet[0] ?? can[0];
      if (!move) break;
      if (move === end && turns.includes(mine) && (await look(`turn${mine}-played`))) return taken;
      match = await ask(`/${match.id}/move`, { move: move.id, at: match.last });
      if (match.over || match.turn !== 'you' || board()?.turn !== turn) break;
    }
    over = match.over !== null;
  }
  if (!taken.length) throw new Error('the match ended before a turn worth a picture');
  return taken;
}
