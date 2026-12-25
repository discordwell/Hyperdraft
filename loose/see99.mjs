// see.mjs port desk|phone game…   a running match, the wiki over it: the page as a list, a question, the thing's own page, ?ask=
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
import { mkdirSync } from 'node:fs';
const [port, size, ...games] = process.argv.slice(2), B = `http://127.0.0.1:${port}`, O = `/tmp/wk99/`; mkdirSync(O, { recursive: true });
const post = async (p, body) => (await fetch(B + '/api/table' + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).json();
const browser = await chromium.launch({ args: ['--mute-audio'] });
const phone = size === 'phone';
for (const game of games) {
  const context = await browser.newContext(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } });
  const page = await context.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e))); page.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 200)));
  const all = await (await fetch(`${B}/api/table/games`)).json(), g = all.games.find((x) => x.id === game);
  let m = await post('', { game, ...g.first, level: 'regular', seed: 7 });
  for (let i = 0; i < 4 && !/main|turn|act/.test(m.ask ?? ''); i++) { const k = m.moves?.find((x) => !x.why_not && /keep|mulligan|start|begin|done|ready/i.test(x.id + x.kind + x.label)); if (!k) break; m = await post(`/${m.id}/move`, { move: k.id, at: m.last }); if (!m.id) { console.log(game, 'move', JSON.stringify(m).slice(0, 300)); break; } }
  for (let i = 0; i < 40 && !(m.moves ?? []).some((x) => /end/i.test(x.kind)); i++) { await new Promise((r) => setTimeout(r, 700)); m = await (await fetch(`${B}/api/table/${m.id}?since=0`)).json(); const k = !m.moves?.some((x) => /end/i.test(x.kind)) && m.moves?.find((x) => !x.why_not && /pass|no_|decline|none/i.test(x.kind + x.id)); if (k) m = await post(`/${m.id}/move`, { move: k.id, at: m.last }); }
  await page.addInitScript((id) => { try { localStorage.setItem('x', '1'); } catch {} }, game);
  await page.goto(`${B}/play/${m.id}`); await page.waitForSelector('[data-opens=wiki]', { timeout: 60000 }); await page.waitForTimeout(6000);
  for (let i = 0; i < 6; i++) { const b = page.locator('button:visible', { hasText: /^(Skip|Got it|Close|Play|Begin|Next|Keep.*)$/ }).first(); if (await page.locator('[role=dialog]:visible').count() && await b.count()) { await b.click({ force: true }).catch(() => {}); await page.waitForTimeout(900); } else break; }
  const shot = (n) => page.screenshot({ path: `${O}${game}-${size}-${n}.png` });
  const press = (l) => (phone ? l.tap({ force: true }) : l.click({ force: true }));
  await shot('0');
  await press(page.locator('[data-opens=wiki]').first()); await page.waitForSelector('.wk-root', { timeout: 20000 }); await page.waitForTimeout(1500); await shot('1over');
  const list = page.getByText('As a list').first(); if (await list.count()) { await press(list); await page.waitForTimeout(700); console.log(game, size, 'HEAD:', await page.locator('.wk-nowpage > .wk-head').innerText().catch(() => 'none')); await shot('2list'); }
  const ask = async (q) => { const i = page.locator('.wk-q'); if (!(await i.isVisible())) await press(page.locator('.wk-ask, [data-wk-find]').first()); await i.fill(q); await page.waitForTimeout(600); };
  await ask('why can’t I play this card'); console.log('  PAY:', (await page.locator('.wk-reasons').allInnerTexts()).join(' | ')); await shot('3ask');
  const row = page.locator('.wk-row.wk-on').first(); const to = await row.getAttribute('data-wk-to'); console.log('  leads', to);
  await press(row); await page.waitForTimeout(900); console.log('  AT ?ask=', (await page.locator('.wk-leaf .wk-reasons').allInnerTexts()).join(' | '), page.url()); await shot('4asked');
  // a card of the hand that cannot be paid, its own page
  const st = await (await fetch(`${B}/api/table/${m.id}?since=0`)).json(), board = st.steps.at(-1)?.board, bad = board && st.moves.find((x) => x.why_not && x.source && (board.you.hand ?? []).includes(x.source) && !st.moves.some((y) => y.source === x.source && !y.why_not));
  if (bad) { const name = board.cards[bad.source].name; await ask(name); await page.keyboard.press('Enter'); await page.waitForTimeout(900);
    console.log('  PAGE of', name, '| h1', await page.locator('.wk-leaf h1').first().innerText().catch(() => '-'), '|', (await page.locator('.wk-leaf .wk-reasons').allInnerTexts()).join(' | '), '| first question:', await page.locator('.wk-leaf .wk-smalls b, .wk-leaf .wk-qa b, .wk-leaf .wk-asks b').first().innerText().catch(() => '-')); await page.locator('.wk-leaf .wk-reasons').first().scrollIntoViewIfNeeded().catch(() => {}); await shot('5page'); }
  console.log('  back', await page.evaluate(() => { const b = document.querySelector('.wk-back')?.getBoundingClientRect(), h = document.querySelector('.wk-hole')?.getBoundingClientRect(), t = document.querySelector('.t-table[data-page=match]')?.getBoundingClientRect(), r = (x) => x && [x.x, x.y, x.width, x.height].map((n) => +n.toFixed(1)).join(','); return `back ${r(b)} hole ${r(h)} page ${r(t)}`; }));
  if (errs.length) console.log('  ERR', errs.slice(0, 4).join('\n'));
  await context.close();
}
await browser.close();
