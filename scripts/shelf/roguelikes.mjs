import { readFileSync } from 'node:fs';

/** A roguelike's candidates. Its page, opened with `?hooks=1`, hands over the game's own scripted moments as saves
 * (`__yard.frames()`); the first game's older client loads its combat screen's reference fights by name instead.
 * The picture is the fight and the hand without the run's strip along the top, between 16:10 and 16:9: the shelf's boxes are one or the other. */
const OLD_CLIENT = { 'four-dollars': ['v2-elite', 'v2-tell-after', 'v2-crowd', 'v2-fulton'] };
/** Frames that show something laid over the fight, or no fight. */
const COVERED = /^(drawer|intro|scene|seam|peek|names|motion:.*)$/;
/** A later act gives away who waits there. */
const LATER = /^act:[2-9]$/;
/** Where the picked moment is gone, so many are looked at for the fullest of them. */
const MOST = 24;

const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** The part of the page once its paintings have come and nothing on it changes any more. */
async function still(page, clip) {
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 20000 }).catch(() => {});
  let png = await page.screenshot({ clip, timeout: 90000 });
  for (let tries = 0; tries < 6; tries++) {
    await wait(700);
    const next = await page.screenshot({ clip, timeout: 90000 });
    if (Math.abs(next.length - png.length) < png.length * 0.003) return next;
    png = next;
  }
  return png;
}

/** Without the run's strip along the top or down the left, between 16:10 and 16:9; `whole`: with it, for a game whose strip lies in the picture;
 * `crop`: only this part of the page, as for a card game. */
async function photograph(page, trim, old, whole = false, crop = null) {
  await still(page); // a fight that is still loading has no strip yet
  if (crop) {
    const { app } = await page.evaluate(() => window.__yard.layout());
    const [left, top, width] = [crop[0] * app.w, crop[1] * app.h, crop[2] * app.w];
    return { png: await still(page, { x: app.x + left, y: app.y + top, width, height: (width * 10) / 16 }), score: await figures(page, old) };
  }
  let { app, bar } = await page.evaluate(() => {
    const at = window.__yard.layout();
    return { app: at.app, bar: at['run-bar'] };
  });
  if (whole) bar = undefined;
  const down = bar !== undefined && bar.h > bar.w; // Pelagic's strip stands down the left edge
  const top = bar && !down ? bar.y + bar.h : app.y;
  const left = down ? bar.x + bar.w : app.x;
  const most = app.x + app.w - left - 2 * trim;
  const height = Math.min(app.y + app.h - top - 2 * trim, (most * 10) / 16);
  const width = Math.min(most, (height * 16) / 9);
  return { png: await still(page, { x: left + (app.x + app.w - left - width) / 2, y: top + trim, width, height }), score: await figures(page, old) };
}

const figures = (page, old) => (old ? 0 : page.evaluate(() => window.__yard.stage?.()?.figures?.length ?? 0));

/** A game that brings no moments of its own is played: `start` is the button that begins, or the buttons one after another, `play` the moves, each the
 * first that may be made whose name matches. */
async function played(page, id, { start, play, trim = 0, whole = false }) {
  // A title begins a run in one press since 2026-12-24; one that has not come round to it yet has its page behind NEW RUN.
  const once = page.getByRole('button', { name: /^regular$/i }).first();
  if (await once.isVisible().catch(() => false)) await once.click();
  else for (const name of [start].flat()) await page.getByRole('button', { name, exact: true }).click();
  for (const wanted of play) {
    await page.waitForFunction(() => window.__yard.legal().length, null, { timeout: 60000 });
    const move = (await page.evaluate(() => window.__yard.legal())).find((m) => wanted.test(m.name));
    if (!move) console.log(`${id}: no move like ${wanted} any more`);
    else await page.evaluate((key) => window.__yard.act(key), move.key);
  }
  return [{ name: 'played', ...(await photograph(page, trim, false, whole)) }];
}

/** A moment kept as a run's save beside this script (moments/<id>.json), for a game that brings none of its own and is long in getting to one. */
async function kept(page, id, { crop }) {
  const save = JSON.parse(readFileSync(new URL(`./moments/${id}.json`, import.meta.url), 'utf8'));
  await page.evaluate(async (save) => {
    await window.__yard.loadSave(save);
    await window.__yard.settled();
    await document.fonts.ready;
  }, save);
  return [{ name: 'kept', ...(await photograph(page, 0, false, false, crop)) }];
}

export async function roguelike(page, { id, recipe, site, all }) {
  // A game that is played runs by its own clock; one that hands over its moments stands still in them.
  await page.goto(`${site}/roguelike/${id}/?hooks=1${recipe.play ? '' : '&frozen=1'}&seed=${recipe.seed ?? 7}`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => '__yard' in window, null, { timeout: 120000 });
  await page.evaluate(() => window.__yard.ready?.());
  if (recipe.hide) await page.addStyleTag({ content: `${recipe.hide} { visibility: hidden !important; }` });
  if (recipe.play) return played(page, id, recipe);
  if (recipe.kept) return kept(page, id, recipe);
  const old = Boolean(OLD_CLIENT[id]);
  const frames = old ? OLD_CLIENT[id].map((id) => ({ id, tags: ['page:fight'] })) : await page.evaluate(() => window.__yard.frames().map(({ id, tags }) => ({ id, tags })));
  const fights = frames.filter((f) => f.tags.includes('page:fight') && !f.tags.some((t) => COVERED.test(t)));
  const early = fights.filter((f) => !f.tags.some((t) => LATER.test(t)));
  let names = (early.length ? early : fights).map((f) => f.id);
  const lay = async (name) => {
    await page.evaluate(async ({ name, old }) => {
      const yard = window.__yard;
      await (old ? yard.load({ reference: name }) : yard.loadSave(yard.frames().find((f) => f.id === name).save));
      await yard.settled();
      await document.fonts.ready;
    }, { name, old });
  };
  if (recipe.pick && !all) {
    if (frames.some((f) => f.id === recipe.pick)) names = [recipe.pick];
    else {
      const some = names.filter((_, i) => i % Math.ceil(names.length / MOST) === 0);
      const full = [];
      for (const name of some) {
        await lay(name);
        full.push([await figures(page, old), name]);
      }
      names = full.sort(([a], [b]) => b - a).slice(0, 1).map(([, name]) => name);
      console.log(`${id}: no moment called ${recipe.pick} any more; taken instead: ${names[0]}`);
    }
  }
  const taken = [];
  for (const name of names) {
    await lay(name);
    taken.push({ name, ...(await photograph(page, recipe.trim ?? 0, old, recipe.whole)) });
  }
  if (!taken.length) throw new Error('no fight among its moments');
  return taken;
}
