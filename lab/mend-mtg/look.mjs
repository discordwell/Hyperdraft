// look.mjs desk|phone port scene...
import { open } from '~/tools/browse.mjs';
const [size, port, ...want] = process.argv.slice(2), at = `http://127.0.0.1:${port}`, phone = size === 'phone';
const lay = async (body) => (await (await fetch(`${at}/api/lay`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).json());
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const run = async (name, body, act) => {
  if (want.length && !want.includes(name)) return;
  const { page, shot, problems, close } = await open({ size, delay: 30, dir: './shots' });
  try {
    const id = await lay(body); await page.goto(`${at}/play/${id}`); await page.waitForSelector('.ty', { timeout: 60000 }); await wait(4000); await page.keyboard.press('Escape'); await wait(1500);
    await act(page, (n) => shot(`${name}-${size}-${n}`));
    console.log(name, JSON.stringify(await problems()));
  } catch (e) { console.log(name, 'FAILED', String(e).slice(0, 400)); await shot(`${name}-${size}-fail`); }
  await close();
};
const hand = (page, name) => page.locator(`.ty-fan .t-hand-card`, { hasText: name }).first();
const mid = async (loc) => { const b = await loc.boundingBox(); return [b.x + b.width / 2, b.y + b.height * 0.4]; };
const lift = async (page, name, x, y) => { const [a, b] = await mid(hand(page, name)); await page.mouse.move(a, b); await wait(300); await page.mouse.down(); await page.mouse.move(a, b - 60, { steps: 6 }); await page.mouse.move(x, y, { steps: 14 }); await wait(2500); };
const X = phone ? 200 : 900, Y = phone ? 430 : 560;
const M = (n) => Array(n).fill('Mountain');
await run('warp', { you: { hand: ['Nova Hellkite', 'Marang River Regent', 'Insatiable Avarice'], board: [...M(3), 'Hired Claw'] }, foe: { board: ['Llanowar Elves'] }, decks: ['mono_red_netdeck', 'golgari_midrange_netdeck'] }, async (page, s) => {
  await s('hand'); const [a, b] = await mid(hand(page, 'Nova Hellkite')); if (!phone) { await page.mouse.move(a, b); await wait(1200); await s('hover'); }
  await lift(page, 'Nova Hellkite', X, Y); await s('drag'); await page.mouse.up(); await wait(4500); await s('after');
  const t = page.locator('.ty-fig', { has: page.locator('*') }).first(); await wait(500);
});
await run('ways', { you: { hand: ['Nova Hellkite', 'Shock'], board: M(5) }, foe: { board: ['Llanowar Elves'] }, decks: ['mono_red_netdeck', 'golgari_midrange_netdeck'] }, async (page, s) => { await lift(page, 'Nova Hellkite', X, Y); await page.mouse.up(); await wait(1200); await s('ask'); });
await run('modes', { you: { hand: ['Insatiable Avarice', 'Shock'], board: Array(5).fill('Swamp') }, foe: { board: ['Llanowar Elves'] } }, async (page, s) => { await lift(page, 'Insatiable Avarice', X, Y); await page.mouse.up(); await wait(1200); await s('ask'); });
await run('kick', { you: { hand: ['Consult the Star Charts', 'Shock'], board: Array(5).fill('Island') }, foe: { board: ['Llanowar Elves'] } }, async (page, s) => { await lift(page, 'Consult the Star Charts', X, Y); await page.mouse.up(); await wait(1200); await s('ask'); });
await run('shock', { you: { hand: ['Multiversal Passage', 'Shock'], board: Array(2).fill('Swamp') }, foe: { board: ['Llanowar Elves'] } }, async (page, s) => {
  await lift(page, 'Multiversal Passage', X, Y); await page.mouse.up(); await wait(1500); await s('type'); await page.locator('.mx-answers button', { hasText: 'Swamp' }).first().click(); await wait(300); if (phone) await page.locator('.mx-answers button', { hasText: 'Swamp' }).first().click().catch(() => {}); await wait(1500); await s('pay'); });
await run('search', { you: { hand: ["Nature's Rhythm"], board: Array(6).fill('Forest'), library: ['Badgermole Cub', 'Llanowar Elves', 'Formidable Speaker', 'Ouroboroid', 'Gene Pollinator', 'Spider Manifestation', 'Keen-Eyed Curator', 'Forest'] }, foe: { board: ['Llanowar Elves'] }, decks: ['simic_ouroboroid_netdeck', 'mono_red_netdeck'] }, async (page, s) => {
  await lift(page, "Nature's Rhythm", X, Y); await page.mouse.up(); await wait(1500); await s('x'); const four = page.locator('.t-choice button', { hasText: '4' }).first(); await (phone ? four.tap() : four.click()); await wait(600); if (phone && await page.locator('.ty-offer').count() === 0) await four.tap().catch(() => {}); await wait(2500); await s('list');
  const card = page.locator('.ty-offer .t-choice-one', { hasText: 'Ouroboroid' }).first(), was = await page.locator('.ty-offer .t-choice-one').evaluateAll((all) => all.map((e) => e.getBoundingClientRect().top | 0)); await (phone ? card.tap() : card.click()); await wait(700); await s('picked');
  console.log('rows before', was.join(), 'after', (await page.locator('.ty-offer .t-choice-one').evaluateAll((all) => all.map((e) => e.getBoundingClientRect().top | 0))).join()); });
