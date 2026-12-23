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
const make = async (page, ...wants) => {
  const id = page.url().split('/').pop(), g = async (q, b) => (await fetch(`${at}/api/table/${id}${q}`, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : {})).json();
  for (const w of wants) { let d; for (let i = 0; i < 40; i++) { d = await g('?since=0'); if (d.turn === 'you') break; await wait(400); } const m = d.moves.find((x) => new RegExp(w).test(x.label)); if (!m) { console.log('no', w, d.moves.map((x) => x.label).filter((l) => !/top at|Tap /.test(l)).join(' | ')); return; } await g('/move', { move: m.id, at: d.last }); }
  await page.reload(); await page.waitForSelector('.ty'); await wait(4000);
};
const press = async (page, loc) => (phone ? loc.tap() : loc.click());
const hand = (page, name) => page.locator(`.ty-fan .t-hand-card`, { hasText: name }).first();
const mid = async (loc) => { const b = await loc.boundingBox(); return [b.x + b.width / 2, b.y + b.height * 0.4]; };
const lift = async (page, name, x = X, y = Y) => { const [a, b] = await mid(hand(page, name)); await page.mouse.move(a, b); await wait(300); await page.mouse.down(); await page.mouse.move(a, b - 60, { steps: 6 }); await page.mouse.move(x, y, { steps: 14 }); await wait(900); await page.mouse.up(); await wait(1800); };
const X = phone ? 200 : 900, Y = phone ? 430 : 560;
const thing = (page, name) => page.locator(`.ty-fig[aria-label*="${name}"], .ty-fig[title*="${name}"]`).first();
const figure = async (page, name) => { const id = await page.evaluate((n) => { const l = [...document.querySelectorAll('.ty-called')].find((e) => e.textContent.includes(n)); return l?.closest('.ty-plate')?.getAttribute('style') ?? null; }, name); return id; };
const swipe = async (page, box, one, s) => {
  const c = await page.context().newCDPSession(page), top = () => page.evaluate((b) => { const e = document.querySelector(b); return [e.scrollTop, e.scrollHeight, e.clientHeight]; }, box), a = await top();
  const touch = (type, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 200, y }] });
  console.log('touch-action', await page.evaluate((o) => getComputedStyle(document.querySelector(o)).touchAction, one), 'under', await page.evaluate(() => document.elementsFromPoint(200, 650).slice(0, 6).map((e) => e.className).join(' < ')));
  await touch('touchStart', 650); for (let y = 640; y >= 450; y -= 10) { await touch('touchMove', y); await wait(16); } await touch('touchEnd'); await wait(700); console.log('swiped', a, await top()); await s('swiped'); };
const N = (n, c) => Array(n).fill(c);
const GRAVE = ['Requiting Hex', 'Shoot the Sheriff', 'Shoot the Sheriff', 'Stock Up', 'Stock Up', 'Winternight Stories', 'Bitter Triumph', 'Bitter Triumph', 'Duress', 'Insatiable Avarice'];
const MINE = ['Badgermole Cub', 'Craterhoof Behemoth', 'Formidable Speaker', 'Formidable Speaker', 'Llanowar Elves', 'Marang River Regent', 'Ouroboroid', 'Ouroboroid', 'Quantum Riddler', 'Spider Manifestation', 'Spider Manifestation'];
const D = ['simic_ouroboroid_netdeck', 'sc64_2026_02_02_7th_ub_netdeck'];
const curator = async (page) => {
  // the figure over the plate that says Keen-Eyed Curator
  const box = await page.evaluate(() => { const l = [...document.querySelectorAll('.ty-called')].find((e) => /Curator/.test(e.textContent)); if (!l) { const f = document.querySelectorAll('.ty-fig'); const id = [...f].map((e) => [e, e.getAttribute('aria-label') ?? '']).find(([, t]) => /Curator/.test(t)); if (!id) return [...f].map((e) => e.outerHTML.slice(0, 200)); const q = id[0].getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; } const r = l.getBoundingClientRect(); return [r.left + r.width / 2, r.top - 70]; });
  if (typeof box[0] === 'string') { console.log(box); return; }
  await (phone ? page.touchscreen.tap(box[0], box[1] + 20) : page.mouse.click(...box)); await wait(1500);
};
const rows = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(s)].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round).join(' '); }), sel);
const out = async (page, sel) => { const all = (await rows(page, sel)).map((r) => r.split(' ').map(Number)); const [w, h] = phone ? [390, 844] : [1728, 934]; return `${all.length} cards, outside: ${all.filter(([a, b, c, d]) => a < 0 || b < 0 || c > w || d > h).length}, width ${all[0] ? all[0][2] - all[0][0] : 0}`; };
await run('grave', { you: { board: [...N(4, 'Forest'), 'Keen-Eyed Curator', 'Llanowar Elves', 'Ouroboroid'], graveyard: MINE }, foe: { board: ['Deep-Cavern Bat', ...N(4, 'Swamp')], graveyard: GRAVE }, decks: D }, async (page, s) => {
  await curator(page); await s('open'); console.log(await out(page, '.mx-buried-card')); const c = page.locator('.mx-buried-card').nth(9); const [x, y] = await mid(c); if (!phone) { await page.mouse.move(x, y); await wait(1500); await s('over'); } });
await run('gravefight', { you: { board: [...N(4, 'Forest'), 'Keen-Eyed Curator', 'Llanowar Elves', 'Ouroboroid'], graveyard: MINE }, foe: { board: ['Deep-Cavern Bat', 'Quantum Riddler', 'Doomsday Excruciator', ...N(4, 'Swamp')], graveyard: GRAVE }, active: 'foe', all: true, decks: D }, async (page, s) => {
  await make(page, '^Go on without'); await s('fight'); await curator(page); await s('open'); console.log(await out(page, '.mx-buried-card')); });
await run('gravefull', { you: { board: [...N(4, 'Forest'), 'Keen-Eyed Curator'], graveyard: [...MINE, ...MINE, 'Forest', 'Forest'] }, foe: { board: ['Deep-Cavern Bat', ...N(4, 'Swamp')], graveyard: [...GRAVE, ...GRAVE, 'Swamp'] }, decks: D }, async (page, s) => { await curator(page); await s('open'); console.log(await out(page, '.mx-buried-card')); if (phone) await swipe(page, '.mx-laid', '.mx-buried-card', s); });
await run('surveil', { you: { board: ['Island'], hand: ['Meticulous Archive', 'Negate', 'Quantum Riddler'], library: ['Hallowed Fountain', ...N(9, 'Island')] }, foe: {}, decks: ['azorius_simulacrum_netdeck', D[1]] }, async (page, s) => { await lift(page, 'Meticulous Archive'); await wait(800); await s('ask'); });
await run('scry', { you: { board: [...N(4, 'Island'), "Aang's Iceberg"], hand: ['Negate'], library: ['Hallowed Fountain', 'Marang River Regent', ...N(9, 'Island')] }, foe: {}, decks: ['azorius_simulacrum_netdeck', D[1]] }, async (page, s) => {
  await press(page, page.locator('.ty-shield').first()); await wait(900); await s('use'); await press(page, page.locator('.t-choice .t-choice-one').first()); await wait(300); if (await page.locator('.t-choice .t-choice-one').count() && phone) await press(page, page.locator('.t-choice .t-choice-one').first()); await wait(1800); await s('ask');
  await press(page, page.locator('.ty-offer .t-choice-one, .mx-ends .mx-face, .mx-ends .ty-face').first()); await wait(900); await s('one'); });
await run('cottage', { you: { board: ['Swamp', 'Forest', 'Swamp', 'Forest', 'Restless Cottage', 'Llanowar Elves'], graveyard: [...MINE, ...MINE.slice(0, 6)] }, foe: { board: ['Llanowar Elves', 'Deep-Cavern Bat'], graveyard: [...GRAVE, ...GRAVE.slice(0, 5)] }, decks: ['golgari_midrange_netdeck', D[1]] }, async (page, s) => { await make(page, '^Restless Cottage', 'Attack them with Restless', 'Attack them with Llan', 'Declare'); await s('ask'); console.log(await out(page, '.ty-offer .t-choice-one')); });
await run('avarice', { you: { hand: ['Insatiable Avarice'], board: N(6, 'Swamp'), library: [...new Set([...MINE, ...GRAVE]), 'Swamp', 'Forest', 'Island', 'Nova Hellkite', 'Qarsi Revenant', 'Harvester of Misery', 'Hexing Squelcher', 'Demon Wall', 'Tersa Lightshatter', 'Sentinel of the Nameless City', 'Deep-Cavern Bat'] }, foe: {}, decks: ['golgari_midrange_netdeck', D[1]] }, async (page, s) => { await make(page, '^Cast Insatiable Avarice.*Search'); await s('ask'); console.log(await out(page, '.ty-offer .t-choice-one')); });
await run('hand', { you: { hand: ['Nova Hellkite', 'Qarsi Revenant', 'Quantum Riddler', 'Hexing Squelcher', 'Demon Wall', 'Spider Manifestation', 'Shock'], board: N(6, 'Swamp') }, foe: {}, decks: ['golgari_midrange_netdeck', D[1]] }, async (page, s) => { await s('fan'); });
await run('regent', { you: { hand: ['Marang River Regent'], board: N(6, 'Island') }, foe: { board: ['Llanowar Elves', 'Ouroboroid'] }, decks: ['azorius_simulacrum_netdeck', D[1]] }, async (page, s) => { await make(page, '^Cast Marang'); await s('ask'); });
await run('search', { you: { hand: ["Formidable Speaker", 'Forest'], board: N(6, 'Forest'), library: ['Badgermole Cub', 'Llanowar Elves', 'Formidable Speaker', 'Ouroboroid', 'Gene Pollinator', 'Spider Manifestation', 'Keen-Eyed Curator', 'Marang River Regent', 'Quantum Riddler', 'Craterhoof Behemoth', 'Forest'] }, foe: { board: ['Llanowar Elves'] }, decks: ['simic_ouroboroid_netdeck', 'mono_red_netdeck'] }, async (page, s) => {
  await lift(page, 'Formidable Speaker'); await wait(800); await s('discard'); await press(page, hand(page, 'Forest')); await wait(500); if (phone && !(await page.locator('.ty-offer').count())) await press(page, hand(page, 'Forest')); await wait(2500); await s('list'); console.log(await out(page, '.ty-offer .t-choice-one')); });
await run('nobody', { you: { board: [...N(4, 'Forest'), 'Formidable Speaker', 'Ouroboroid'] }, foe: { life: 11, board: ["Stormchaser's Talent", 'Gran-Gran', ...N(4, 'Island')] }, decks: ['simic_ouroboroid_netdeck', 'sc32_2026_02_03_4th_izzet_lessons_netdeck'] }, async (page, s) => { await make(page, 'Attack them with Formidable'); await s('sent'); });
await run('again', { you: { board: [...N(4, 'Forest'), 'Icetill Explorer'], hand: ['Badgermole Cub', 'Forest', 'Forest', 'Negate', 'Negate', 'Llanowar Elves', 'Fabled Passage'], graveyard: ['Fabled Passage', 'Fabled Passage', 'Forest', 'Escape Tunnel', 'Promising Vein', 'Demolition Field', 'Forest', 'Fabled Passage', 'Escape Tunnel'] }, foe: {}, decks: ['sc32_2026_02_03_1st_mono_green_landfall_netdeck', D[1]] }, async (page, s) => { await s('lie'); console.log(await out(page, '.mx-again-card')); });
await run('again3', { you: { board: [...N(4, 'Forest'), 'Icetill Explorer'], hand: ['Badgermole Cub', 'Forest', 'Forest', 'Negate', 'Negate', 'Llanowar Elves', 'Fabled Passage'], graveyard: ['Fabled Passage', 'Forest', 'Forest'] }, foe: {}, decks: ['sc32_2026_02_03_1st_mono_green_landfall_netdeck', D[1]] }, async (page, s) => { await s('lie'); });
await run('ice', { you: { board: ['Island', 'Plains', 'Island'], hand: ["Aang's Iceberg", 'Negate'] }, foe: { board: ['Badgermole Cub', 'Llanowar Elves', 'Forest'] }, active: 'foe', wants: ['Attack with'], decks: ['azorius_simulacrum_netdeck', D[0]] }, async (page, s) => {
  await lift(page, "Aang's Iceberg"); await wait(1500); await s('ask'); const f = phone ? [150, 245] : [780, 250];
  for (let i = 0; i < 2; i++) { await (phone ? page.touchscreen.tap(...f) : page.mouse.click(...f)); await wait(700); } await wait(5000); await page.locator('[aria-label*="appened"], [title*="appened"]').first().click(); await wait(1200); await s('log'); });
