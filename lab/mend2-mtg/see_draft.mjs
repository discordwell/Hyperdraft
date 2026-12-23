// see_draft.mjs desk|phone port scene...
import { open } from '~/tools/browse.mjs';
const [size, port, ...want] = process.argv.slice(2), at = `http://127.0.0.1:${port}`, phone = size === 'phone', dir = './shots';
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const run = async (name, scene, act) => {
  if (want.length && !want.includes(name)) return;
  const { page, shot, problems, close } = await open({ size, delay: 30, dir });
  try {
    const id = await (await fetch(`${at}/api/lay`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ scene }) })).json();
    await page.goto(`${at}/play/${id}`); await page.waitForSelector('.mx-near', { timeout: 60000 }); await wait(3500); await page.keyboard.press('Escape'); await wait(1000);
    await act(page, (n) => shot(`d-${name}-${size}-${n}`)); console.log(name, id, JSON.stringify(await problems()));
  } catch (e) { console.log(name, 'FAILED', String(e).slice(0, 400)); await shot(`d-${name}-${size}-fail`); }
  await close();
};
const out = async (page, sel) => { const all = await page.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.offsetWidth).map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }), sel); const [w, h] = phone ? [390, 844] : [1728, 934]; return `${all.length} cards, outside: ${all.filter(([a, b, c, d]) => a < 0 || b < 0 || c > w || d > h).length}, width ${all[0] ? all[0][2] - all[0][0] : 0}`; };
const mid = async (loc) => { const b = await loc.boundingBox(); return [b.x + b.width / 2, b.y + b.height * 0.4]; };
const press = async (page, sel) => { const [x, y] = await mid(page.locator(sel).first()); await (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)); await wait(1500); };
const drag = async (page, sel) => { const [x, y] = await mid(page.locator(sel).first()); await page.mouse.move(x, y); await wait(200); await page.mouse.down(); await page.mouse.move(x, y - 60, { steps: 6 }); await page.mouse.move(phone ? 195 : 860, phone ? 420 : 520, { steps: 12 }); await wait(500); await page.mouse.up(); await wait(2500); };
const swipe = async (page, box, s) => { const c = await page.context().newCDPSession(page), top = () => page.evaluate((b) => [...document.querySelectorAll(b + ',' + b + ' *')].map((e) => e.scrollTop).filter(Boolean).join(), box), touch = (type, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 200, y }] });
  await touch('touchStart', 700); for (let y = 690; y >= 400; y -= 10) { await touch('touchMove', y); await wait(16); } await touch('touchEnd'); await wait(700); console.log('swiped', await top()); await s('swiped'); };
const G = ['Doom Blade', 'Ravenous Chupacabra', 'Whirler Rogue', 'Looter il-Kor', 'Gatekeeper of Malakir', 'Swamp', 'Kor Skyfisher', 'Attended Knight', 'Vorstclaw', 'Eternal Witness'];
const T = (n) => Array.from({ length: n }, (_, i) => G[i % G.length]);
await run('ooze', { mine: ['Scavenging Ooze', 'Attended Knight'], theirs: ['Kor Skyfisher', 'Vorstclaw'], grave: T(12), their_grave: T(11), colours: 'BG', lands: 6 }, async (page, s) => { await press(page, '[data-thing][aria-label*="Scavenging Ooze"]'); await s('held'); await press(page, '.mx-use:not([data-off])'); await s('open'); if (phone) { await press(page, '.mx-use:not([data-off])'); await s('open2'); } console.log(await out(page, '.mx-buried-card')); });
await run('flash', { mine: ['Attended Knight', 'Vorstclaw'], theirs: ['Kor Skyfisher'], hand: ['Doom Blade', 'Whirler Rogue', 'Forest', 'Forest', 'Eternal Witness', 'Kor Skyfisher', 'Plains'], grave: [...T(12), 'Faithless Looting', 'Travel Preparations', 'Call of the Herd', 'Call of the Herd'], colours: 'WG', lands: 8 }, async (page, s) => { await s('lie'); console.log(await out(page, '.mx-again-card')); await press(page, '.mx-again-card[aria-label*="Travel"]'); await s('held'); });
await run('witness', { hand: ['Eternal Witness', 'Forest'], theirs: ['Kor Skyfisher'], grave: T(20), their_grave: T(4), colours: 'BG', lands: 6 }, async (page, s) => { await drag(page, '.t-hand-card[aria-label*="Eternal Witness"]'); await s('ask'); if (phone) await swipe(page, '.t-choice', s); else { await page.mouse.move(860, 700); await page.mouse.wheel(0, 400); await wait(700); await s('wheel'); } });
await run('looked', { hand: ['Jadelight Ranger', 'Forest'], library: ['Doom Blade', 'Vorstclaw'], colours: 'BG', lands: 6 }, async (page, s) => { await drag(page, '.t-hand-card[aria-label*="Jadelight"]'); await s('ask'); });
