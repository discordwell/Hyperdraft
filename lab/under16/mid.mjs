// mid.mjs <port> make <moves> game[:seed] …     plays each through the API to the middle, keeps the ids in ids-<port>.json
// mid.mjs <port> look <out> <desk|phone> game "question" …   opens it, the wiki, the list, and what is found for each question
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
const [,, port, what, ...rest] = process.argv, base = `http://127.0.0.1:${port}`, book = `~/lab/under16/ids-${port}.json`;
const ids = existsSync(book) ? JSON.parse(readFileSync(book)) : {}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const post = (u, b) => fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.json());
if (what === 'make') {
  const [moves, ...games] = rest;
  for (const it of games) {
    const [game, seed = '7', deck, foe] = it.split(':'); let s = Number(seed), rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
    const { id } = await post('/api/table', { game, level: 'regular', seed: Number(seed), ...(deck ? { deck } : {}), ...(foe ? { foe_deck: foe } : {}) });
    let n = 0, p;
    for (;;) {
      p = await (await fetch(`${base}/api/table/${id}?since=999999`)).json();
      if (p.over || n >= Number(moves) && p.turn === 'you' && p.ask === 'main' && (n > 60 || process.env.ANY || p.moves.some((m) => m.why_not && /^(send|attack|fire|strike|run|no)$/.test(m.kind)))) break;
      if (p.turn !== 'you') { await wait(120); continue; }
      const able = p.moves.filter((m) => !m.why_not && !/^(mana|stop|hold|swap|toss)$/.test(m.kind)), does = able.filter((m) => !/end|pass|done|combat/.test(m.kind)), from = does.length && rnd() < 0.8 ? does : able.length ? able : p.moves.filter((m) => !m.why_not);
      await post(`/api/table/${id}/move`, { move: from[Math.floor(rnd() * from.length)].id, at: p.last }); n++;
    }
    ids[game] = id; writeFileSync(book, JSON.stringify(ids)); console.log(game, id, n, 'moves', p.over ? 'OVER' : p.ask);
  }
} else {
  const [out, form, game, ...qs] = rest, phone = form === 'phone', dir = `~/lab/under16/${out}`; mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] });
  const p = await (await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: phone, isMobile: phone })).newPage();
  p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 300))); p.on('console', (m) => m.type() === 'error' && console.log('CON', m.text().slice(0, 200)));
  const shot = (n) => p.screenshot({ path: `${dir}/${game}-${form}-${n}.jpg`, type: 'jpeg', quality: 80 });
  await p.goto(`${base}/draft/${game}`); await p.evaluate((g) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ [g]: null })); }, game);
  await p.goto(`${base}/play/${ids[game]}`); await p.waitForSelector('.t-play', { timeout: 60000 }); await p.waitForTimeout(3500);
  if (process.env.TABLE) await shot('0table');
  await p.click('[aria-label="Wiki"]'); await p.waitForSelector('.wk-root', { timeout: 30000 }); await p.waitForTimeout(1500); await shot('1lit');
  await p.getByText('As a list').first().click().catch((e) => console.log('no list', String(e).slice(0, 100))); await p.waitForSelector('.wk-nowpage', { timeout: 5000 }).catch(() => {}); await p.waitForTimeout(500); await shot('2list');
  const told = await p.evaluate(() => { const q = document.querySelector('.wk-nowpage'); if (!q) return 'NO LIST'; const out = [q.querySelector('.wk-head, h1')?.innerText ?? '']; for (const s of q.querySelectorAll('section')) { out.push('## ' + (s.querySelector('h2')?.innerText ?? '-').replace(/\s+/g, ' ')); for (const r of s.querySelectorAll('.wk-relic, .wk-many')) out.push('   ' + r.innerText.replace(/\s+/g, ' ').slice(0, 130)); } return out.join('\n'); });
  console.log(`== ${game} ${form}\n${told}`);
  if (process.env.SLIDE) { await p.evaluate(() => { const l = document.querySelector('.wk-leaf'); l.scrollTop = 99999; }); await p.waitForTimeout(400); await shot('3foot'); }
  for (const [i, q] of qs.entries()) { await p.fill('.wk-q', q); await p.waitForTimeout(700); await shot(`q${i}`); console.log(q, '=>', await p.evaluate(() => { const s = document.querySelector('.wk-shown'); return (s?.innerText ?? '').replace(/\s+/g, ' ').slice(0, 330); })); }
  await b.close();
}
