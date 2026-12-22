/** A roguelike's candidates. Its page, opened with `?hooks=1`, hands over the game's own scripted moments as saves
 * (`__yard.frames()`); the first game's older client loads its combat screen's reference fights by name instead.
 * The picture is the fight and the hand without the run's strip along the top, between 16:10 and 16:9: the shelf's boxes are one or the other. */
const OLD_CLIENT = { 'four-dollars': ['v2-elite', 'v2-tell-after', 'v2-crowd', 'v2-fulton'] };
/** Frames that show something laid over the fight, or no fight. */
const COVERED = /^(drawer|intro|scene|seam|peek|names|motion:.*)$/;

export async function roguelike(page, { id, recipe, site, all }) {
  await page.goto(`${site}/roguelike/${id}/?hooks=1&frozen=1&seed=${recipe.seed ?? 7}`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => '__yard' in window, null, { timeout: 120000 });
  await page.evaluate(() => window.__yard.ready?.());
  const old = OLD_CLIENT[id];
  const frames = old ? old.map((id) => ({ id, tags: ['page:fight'] })) : await page.evaluate(() => window.__yard.frames().map(({ id, tags }) => ({ id, tags })));
  const names = frames.filter((f) => f.tags.includes('page:fight') && !f.tags.some((t) => COVERED.test(t))).map((f) => f.id);
  if (recipe.pick && !all && !frames.some((f) => f.id === recipe.pick)) throw new Error(`no moment called ${recipe.pick} any more`);
  const taken = [];
  for (const name of recipe.pick && !all ? [recipe.pick] : names) {
    await page.evaluate(async ({ name, old }) => {
      const yard = window.__yard;
      await (old ? yard.load({ reference: name }) : yard.loadSave(yard.frames().find((f) => f.id === name).save));
      await yard.settled();
      await document.fonts.ready;
    }, { name, old: Boolean(old) });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 20000 });
    const { app, bar, figures } = await page.evaluate((old) => {
      const at = window.__yard.layout();
      return { app: at.app, bar: at['run-bar'], figures: old ? 0 : window.__yard.stage()?.figures.length ?? 0 };
    }, Boolean(old));
    const top = bar ? bar.y + bar.h : app.y;
    const trim = recipe.trim ?? 0;
    const most = app.w - 2 * trim;
    const height = Math.min(app.y + app.h - top - 2 * trim, (most * 10) / 16);
    const width = Math.min(most, (height * 16) / 9);
    const clip = { x: app.x + (app.w - width) / 2, y: top + trim, width, height };
    taken.push({ name, score: figures, png: await page.screenshot({ clip }) });
  }
  if (!taken.length) throw new Error('no fight among its moments');
  return taken;
}
