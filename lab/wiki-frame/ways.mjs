// ways.mjs   reload over a match, the browser's Back, a held card's "Wiki", the old addresses, and whether a heading is one for a screen reader
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const base = `http://127.0.0.1:${process.env.PORT ?? 9791}`, b = await chromium.launch({ args: ['--disable-gpu'] });
const list = (await (await fetch(`${base}/api/table/games`)).json()).games;
const deal = async (g) => { const { first } = list.find((x) => x.id === g); return (await (await fetch(`${base}/api/table`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: g, deck: first.you, foe_deck: first.foe, level: 'regular', seed: 7 }) })).json()).id; };
const say = (what, ok) => console.log(ok ? 'ok  ' : 'NO  ', what);
for (const touch of [false, true]) {
  const c = await b.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: touch, isMobile: touch }), p = await c.newPage();
  p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 200)));
  const id = await deal('mtg'); await p.goto(`${base}/draft/mtg`); await p.waitForTimeout(500); await p.evaluate((to) => { history.pushState({}, '', to); }, '/draft/mtg'); await p.goto(`${base}/play/${id}`);
  await p.waitForSelector('[data-opens=wiki]'); await p.waitForTimeout(3000); if (await p.$('.t-intro')) await p.keyboard.press('Escape'); await p.waitForTimeout(3000);
  const press = (s) => (touch ? p.tap(s) : p.click(s)), wiki = () => p.$('.t-wiki').then(Boolean), h1 = () => p.$eval('.wk-leaf h1', (e) => e.textContent).catch(() => null);
  await press('[data-opens=wiki]'); await p.waitForSelector('.wk-root'); await p.waitForTimeout(500); await press('.wk-tab-cards'); await p.waitForTimeout(600); say(`${touch} cards tab`, await h1() === 'Cards');
  await p.click('.wk-leaf [data-wk-to="c:shock"]', { timeout: 4000 }).catch(() => console.log('no shock on the page')); await p.waitForTimeout(600); const at = p.url(); say(`${touch} a card ${at.replace(base, '')} ${await h1()}`, await h1() === 'Shock');
  say(`${touch} heading by role`, await p.getByRole('heading', { name: 'Shock', exact: true }).count() > 0);
  await p.reload(); await p.waitForSelector('.wk-leaf h1', { timeout: 15000 }); await p.waitForTimeout(800); say(`${touch} the same card after loading again`, await h1() === 'Shock');
  await p.goBack(); await p.waitForTimeout(600); say(`${touch} Back leads to the cards`, await h1() === 'Cards');
  await p.goBack(); await p.waitForTimeout(600); say(`${touch} Back leads to the page under it`, await wiki() && await h1() === null);
  await p.goBack(); await p.waitForTimeout(900); say(`${touch} Back leads to the match`, !await wiki() && p.url() === `${base}/play/${id}`);
  // a held card, or one the mouse rests on
  const card = p.locator('.t-play [data-thing]').nth(1), r = await card.boundingBox();
  if (touch) { const s = await c.newCDPSession(p); await s.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] }); await p.waitForTimeout(900); await s.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
  else { await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 5 }); await p.waitForTimeout(900); }
  await p.waitForTimeout(500); const there = await p.$('.t-read-wiki'); console.log('held card has a Wiki:', !!there);
  if (there) { await press('.t-read-wiki'); await p.waitForSelector('.wk-leaf h1', { timeout: 5000 }).catch(() => {}); say(`${touch} the held card's page: ${await h1()} ${p.url().replace(base, '')}`, !!await h1()); await p.keyboard.press('Escape'); await p.waitForTimeout(800); say(`${touch} and Escape is back at the match`, !await wiki() && p.url().startsWith(`${base}/play/${id}`)); }
  await c.close();
}
const p = await b.newPage();
for (const [to, name] of [['mtg/wiki#card-src-cards-shock', 'Shock'], ['mtg/wiki#glossary-flying', 'Flying'], ['cats/wiki#wiki-hints', 'Hints'], ['depths/wiki#wiki-manual', 'How to play'], ['kindling/wiki#manual-signs', ''], ['mtg/wiki', 'How to play'], ['mtg/wiki#nowhere', 'How to play']]) {
  await p.goto('about:blank'); await p.goto(`${base}/draft/${to}`); await p.waitForSelector('.wk-leaf h1', { timeout: 15000 }).catch(() => {}); const h = await p.$eval('.wk-leaf h1', (e) => e.textContent).catch(() => null); say(`${to} -> ${h}`, name ? h === name : !!h); }
await b.close();
