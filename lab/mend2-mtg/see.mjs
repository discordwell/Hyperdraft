// see.mjs desk|phone port scene...   pictures ./shots/<scene>-<size>-<n>.png
import { open } from '~/tools/browse.mjs';
const [size, port, ...want] = process.argv.slice(2), at = `http://127.0.0.1:${port}`, phone = size === 'phone';
const dir = process.env.SHOTS ?? './shots';
const lay = async (body) => (await (await fetch(`${at}/api/lay`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).json());
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const run = async (name, body, act) => {
  if (want.length && !want.includes(name)) return;
  const { page, shot, problems, close } = await open({ size, delay: 30, dir });
  try {
    const id = await lay(body); await page.goto(`${at}/play/${id}`); await page.waitForSelector('.ty', { timeout: 60000 }); await wait(3500); await page.keyboard.press('Escape'); await wait(1200);
    await act(page, (n) => shot(`${name}-${size}-${n}`));
    console.log(name, id, JSON.stringify(await problems()));
  } catch (e) { console.log(name, 'FAILED', String(e).slice(0, 500)); await shot(`${name}-${size}-fail`); }
  await close();
};
const press = async (page, loc) => (phone ? loc.tap() : loc.click());
const hand = (page, name) => page.locator(`.ty-fan .t-hand-card`, { hasText: name }).first();
const mid = async (loc) => { const b = await loc.boundingBox(); return [b.x + b.width / 2, b.y + b.height * 0.4]; };
const lift = async (page, name, x = X, y = Y) => { const [a, b] = await mid(hand(page, name)); await page.mouse.move(a, b); await wait(300); await page.mouse.down(); await page.mouse.move(a, b - 60, { steps: 6 }); await page.mouse.move(x, y, { steps: 14 }); await wait(900); await page.mouse.up(); await wait(1800); };
const X = phone ? 200 : 900, Y = phone ? 430 : 560;
const thing = (page, name) => page.locator(`.ty-fig[aria-label*="${name}"], .ty-fig[title*="${name}"]`).first();
const figure = async (page, name) => { const id = await page.evaluate((n) => { const l = [...document.querySelectorAll('.ty-called')].find((e) => e.textContent.includes(n)); return l?.closest('.ty-plate')?.getAttribute('style') ?? null; }, name); return id; };
const N = (n, c) => Array(n).fill(c);
const GRAVE = ['Requiting Hex', 'Shoot the Sheriff', 'Shoot the Sheriff', 'Stock Up', 'Stock Up', 'Winternight Stories', 'Bitter Triumph', 'Bitter Triumph', 'Duress', 'Insatiable Avarice'];
const MINE = ['Badgermole Cub', 'Craterhoof Behemoth', 'Formidable Speaker', 'Formidable Speaker', 'Llanowar Elves', 'Marang River Regent', 'Ouroboroid', 'Ouroboroid', 'Quantum Riddler', 'Spider Manifestation', 'Spider Manifestation'];
const D = ['simic_ouroboroid_netdeck', 'sc64_2026_02_02_7th_ub_netdeck'];
const curator = async (page) => {
  // the figure over the plate that says Keen-Eyed Curator
  const box = await page.evaluate(() => { const l = [...document.querySelectorAll('.ty-called')].find((e) => /Curator/.test(e.textContent)); const r = l.getBoundingClientRect(); return [r.left + r.width / 2, r.top - 70]; });
  await (phone ? page.touchscreen.tap(box[0], box[1] + 20) : page.mouse.click(...box)); await wait(1500);
};
const rows = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(s)].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round).join(' '); }), sel);
const out = async (page, sel) => { const all = (await rows(page, sel)).map((r) => r.split(' ').map(Number)); const [w, h] = phone ? [390, 844] : [1728, 934]; return `${all.length} cards, outside: ${all.filter(([a, b, c, d]) => a < 0 || b < 0 || c > w || d > h).length}, width ${all[0] ? all[0][2] - all[0][0] : 0}`; };
await run('grave', { you: { board: [...N(4, 'Forest'), 'Keen-Eyed Curator', 'Llanowar Elves', 'Ouroboroid'], graveyard: MINE }, foe: { board: ['Deep-Cavern Bat', ...N(4, 'Swamp')], graveyard: GRAVE }, decks: D }, async (page, s) => {
  await curator(page); await s('open'); console.log(await out(page, '.mx-buried-card')); const c = page.locator('.mx-buried-card').nth(9); const [x, y] = await mid(c); if (!phone) { await page.mouse.move(x, y); await wait(1500); await s('over'); } });
await run('gravefight', { you: { board: [...N(4, 'Forest'), 'Keen-Eyed Curator', 'Llanowar Elves', 'Ouroboroid'], graveyard: MINE }, foe: { board: ['Deep-Cavern Bat', 'Quantum Riddler', 'Doomsday Excruciator', ...N(4, 'Swamp')], graveyard: GRAVE }, active: 'foe', all: true, decks: D }, async (page, s) => {
  await s('fight'); await curator(page); await s('open'); console.log(await out(page, '.mx-buried-card')); });
await run('gravefull', { you: { board: [...N(4, 'Forest'), 'Keen-Eyed Curator'], graveyard: [...MINE, ...MINE, 'Forest', 'Forest'] }, foe: { board: ['Deep-Cavern Bat', ...N(4, 'Swamp')], graveyard: [...GRAVE, ...GRAVE, 'Swamp'] }, decks: D }, async (page, s) => { await curator(page); await s('open'); console.log(await out(page, '.mx-buried-card')); });
await run('surveil', { you: { board: ['Island'], hand: ['Meticulous Archive', 'Negate', 'Quantum Riddler'], library: ['Hallowed Fountain', ...N(9, 'Island')] }, foe: {}, decks: ['azorius_simulacrum_netdeck', D[1]] }, async (page, s) => { await lift(page, 'Meticulous Archive'); await wait(800); await s('ask'); });
await run('scry', { you: { board: [...N(4, 'Island'), "Aang's Iceberg"], hand: ['Negate'], library: ['Hallowed Fountain', 'Marang River Regent', ...N(9, 'Island')] }, foe: {}, decks: ['azorius_simulacrum_netdeck', D[1]] }, async (page, s) => {
  await press(page, page.locator('.ty-shield').first()); await wait(900); await s('use'); if (await page.locator('.mx-use:not([data-off])').count()) { await press(page, page.locator('.mx-use:not([data-off])').first()); } await wait(1800); await s('ask');
  await press(page, page.locator('.ty-offer .t-choice-one, .mx-ends .mx-face, .mx-ends .ty-face').first()); await wait(900); await s('one'); });
await run('cottage', { you: { board: ['Swamp', 'Forest', 'Swamp', 'Forest', 'Restless Cottage'], graveyard: [...MINE, ...MINE.slice(0, 6)] }, foe: { graveyard: [...GRAVE, ...GRAVE.slice(0, 5)] }, decks: ['golgari_midrange_netdeck', D[1]] }, async (page, s) => { await s('board'); });
await run('search', { you: { hand: ["Formidable Speaker", 'Forest'], board: N(6, 'Forest'), library: ['Badgermole Cub', 'Llanowar Elves', 'Formidable Speaker', 'Ouroboroid', 'Gene Pollinator', 'Spider Manifestation', 'Keen-Eyed Curator', 'Marang River Regent', 'Quantum Riddler', 'Craterhoof Behemoth', 'Forest'] }, foe: { board: ['Llanowar Elves'] }, decks: ['simic_ouroboroid_netdeck', 'mono_red_netdeck'] }, async (page, s) => {
  await lift(page, 'Formidable Speaker'); await wait(800); await s('discard'); await press(page, hand(page, 'Forest')); await wait(500); if (phone && !(await page.locator('.ty-offer').count())) await press(page, hand(page, 'Forest')); await wait(2500); await s('list'); console.log(await out(page, '.ty-offer .t-choice-one')); });
await run('nobody', { you: { board: [...N(4, 'Forest'), 'Formidable Speaker', 'Ouroboroid'] }, foe: { life: 11, board: ["Stormchaser's Talent", 'Gran-Gran', ...N(4, 'Island')] }, decks: ['simic_ouroboroid_netdeck', 'sc32_2026_02_03_4th_izzet_lessons_netdeck'] }, async (page, s) => {
  const f = await page.evaluate(() => { const l = [...document.querySelectorAll('.ty-called')].find((e) => /Speaker/.test(e.textContent)); const r = l.getBoundingClientRect(); return [r.left + r.width / 2, r.top - 70]; });
  await page.mouse.move(...f); await page.mouse.down(); await page.mouse.move(f[0], f[1] - 60, { steps: 5 }); await page.mouse.move(X, phone ? 330 : 420, { steps: 10 }); await wait(900); await page.mouse.up(); await wait(2500); await s('sent'); });
await run('again', { you: { board: [...N(4, 'Forest'), 'Icetill Explorer'], hand: ['Badgermole Cub', 'Forest', 'Forest', 'Negate', 'Negate', 'Llanowar Elves', 'Fabled Passage'], graveyard: ['Fabled Passage', 'Fabled Passage', 'Forest', 'Escape Tunnel', 'Promising Vein', 'Demolition Field', 'Forest', 'Fabled Passage', 'Escape Tunnel'] }, foe: {}, decks: ['sc32_2026_02_03_1st_mono_green_landfall_netdeck', D[1]] }, async (page, s) => { await s('lie'); console.log(await out(page, '.mx-again-card')); });
await run('ice', { you: { board: ['Island', 'Plains', 'Island'], hand: ["Aang's Iceberg", 'Negate'] }, foe: { board: ['Badgermole Cub', 'Llanowar Elves', 'Forest'] }, active: 'foe', wants: ['Attack with'], decks: ['azorius_simulacrum_netdeck', D[0]] }, async (page, s) => {
  await lift(page, "Aang's Iceberg"); await wait(1500); await s('ask'); const f = await page.evaluate(() => { const l = [...document.querySelectorAll('.ty-called')].find((e) => /Badgermole/.test(e.textContent)); const r = l.getBoundingClientRect(); return [r.left + r.width / 2, r.top - 60]; });
  for (let i = 0; i < (phone ? 2 : 1); i++) { await (phone ? page.touchscreen.tap(...f) : page.mouse.click(...f)); await wait(700); } await wait(5000); await page.locator('[aria-label*="appened"], [title*="appened"]').first().click(); await wait(1200); await s('log'); });
