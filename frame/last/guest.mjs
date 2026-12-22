// An AI sits across: from the door, through the code on the page, to a few turns each, played through the page and through /mcp.
import { open } from '~/tools/browse.mjs'
const [, , game = 'cats', side = 'foe', size = 'desk'] = process.argv, base = 'http://127.0.0.1:8101', wait = (ms) => new Promise((r) => setTimeout(r, ms))
let n = 0; const call = async (name, args) => { const r = await fetch(base + '/mcp', { method: 'POST', headers: { 'Content-Type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: ++n, method: 'tools/call', params: { name, arguments: args } }) }); const j = await r.json(); return j.result?.content?.[0]?.text ?? JSON.stringify(j) }
const { page, shot, close } = await open({ size, delay: 30 }); page.on('pageerror', (e) => console.log('PAGE ERROR', String(e).slice(0, 200)))
await page.goto(base + '/draft'); await page.evaluate((g) => localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])), game)
await page.goto(`${base}/draft/${game}`); await page.waitForSelector('.t-start'); await wait(600)
console.log('door offers', await page.evaluate(() => [...document.querySelectorAll('button, [role=radio], label')].map((b) => b.textContent.trim()).filter((t) => /AI|Hard|Regular|Play/.test(t)).slice(0, 12)))
await page.getByText(side === 'foe' ? /^Your own AI/ : /My AI plays/).first().click(); await page.locator('.t-start').click(); await page.waitForSelector('.t-guest', { timeout: 15000 }); await wait(500); await shot(`guest-${side}-0`)
const code = await page.evaluate(() => /code (\S+)/.exec(document.querySelector('.t-guest').textContent)[1]); console.log('code', code)
let told = await call('sit', { code, name: 'Claude' }); console.log('SIT', told.length, told.slice(0, 200).replace(/\n/g, ' / ')); await wait(1500)
console.log('panel gone', !(await page.locator('.t-guest').count())); await shot(`guest-${side}-1`)
const strip = () => page.evaluate(() => (document.querySelector('.t-strip-said')?.textContent ?? '') + ' | ' + (document.querySelector('.t-said')?.textContent ?? '-'))
const seen = new Set(); const watcher = setInterval(async () => { const s = await strip().catch(() => ''); if (s && !seen.has(s)) { seen.add(s); console.log('   strip:', s) } }, 250)
const until = Date.now() + 70000; let turns = 0
while (Date.now() < until && turns < 9) {
  const mine = await page.evaluate(() => { const e = document.querySelector('.t-controls .t-end:not([data-quiet])'); return !!e && !document.querySelector('.t-play').hasAttribute('data-watching') })
  if (side === 'foe' && mine) { await page.locator('.t-controls .t-end:not([data-quiet])').first().click().catch(() => {}); await wait(400); continue }
  if (!/YOUR MOVE/.test(told)) { told = await Promise.race([call('look', { code }), wait(9000).then(() => '')]); if (!/YOUR MOVE/.test(told)) { if (side === 'foe' && (await page.locator('.t-choice-one').count())) { const b = page.locator('.t-choice-one').first(); await b.click(); await wait(200); await b.click().catch(() => {}) } await wait(400); continue } }
  const handles = [...told.slice(told.indexOf('YOUR MOVE')).matchAll(/^(\S+)  \S/gm)].map((m) => m[1]); if (!turns) console.log(told.slice(told.indexOf('YOUR MOVE')).slice(0, 700))
  told = await call('play', { code, moves: [handles.find((h) => h === 'done') ?? handles.find((h) => /keep|play:|attack|hit/.test(h) && turns % 2 === 0) ?? handles.find((h) => /end/.test(h)) ?? handles[0]], say: turns === 0 ? 'I like this deck.' : '' }); turns++; console.log('PLAY', handles.slice(-4).join(), '->', told.slice(0, 130).replace(/\n/g, ' / '))
  if (turns === 1) { await wait(900); await shot(`guest-${side}-2`) }
}
clearInterval(watcher); await shot(`guest-${side}-3`); console.log('turns', turns); await close()
