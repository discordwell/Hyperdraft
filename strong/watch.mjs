// watch.mjs SIZE PORT: the person lets their AI draft and watches; the AI's moves come through /mcp from here
import { open } from '~/tools/browse.mjs'
const [, , size = 'desk', port = '8262'] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, problems, close } = await open({ size, delay: 30, dir: '/tmp/strong/shots' })
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), S = (n) => shot(`w-${size}-${n}`)
const tell = async (at) => { for (const p of await problems()) console.log(at, p) }
await page.goto(`${base}/draft/draft`); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["draft"]'); localStorage.setItem('hyperdraft:table:pace', '"fast"') }); await page.reload()
await page.waitForSelector('.dr-door-go'); await page.locator('.dr-door .t-watch input').check(); await wait(400); await S('door'); await tell('door')
await page.locator('.dr-door-go').click(); await page.waitForSelector('.t-guest'); await wait(500); await S('connect'); await tell('connect')
const words = await page.locator('.t-guest-steps li:last-child code').textContent(); const code = /code (\S+)/.exec(words)[1]; console.log(words, page.url())
const call = async (name, args = {}) => { const r = await (await fetch(`${base}/mcp`, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: { code, ...args } } }) })).json(); return r.result.content[0].text }
let at = await call('sit', { name: 'Claude' }), n = 0; const seen = new Set(), run = page.url()
await wait(2600); await S('pick'); await tell('pick')
while (!at.includes('The draft is over') && n < 400) {
  n++; let moves; const m = /YOUR (?:PICK|CARD).*?(\[.*?\])/s.exec(at)
  const phase = m ? (at.includes('YOUR CARD') ? 'spoils' : 'pick') : at.includes('YOUR DECK') ? 'build' : 'match'
  if (!seen.has(phase) || (phase === 'pick' && [5, 12].includes(n))) { seen.add(phase); if (phase === 'spoils' || phase === 'build') { await wait(3000); await page.goto(run) } await wait(phase === 'match' ? 5000 : 3800); await S(phase + n); await tell(phase); console.log(phase, n, page.url().replace(base, '')) }
  if (m) moves = JSON.parse(m[1]); else if (phase === 'build') moves = ['begin']
  else { const l = /as moves: (.*)/.exec(at); const y = at.split('YOUR MOVE')[1]; if (l) moves = l[1].split(', '); else if (y) moves = [y.split('\n')[1].split('  ')[0]]; else { at = await call('wait'); continue } }
  at = await call('play', { moves, say: n === 3 ? 'I like red here.' : '' })
  if (n === 3) { await wait(2700); await S('said'); await wait(400); await S('taken') }
  if (at.includes('The table:') && !seen.has('over1')) { seen.add('over1'); await wait(4000); await S('matchover'); const b = page.locator('.t-over .t-main'); console.log('end sheet', await b.count()); if (await b.count()) { await b.click(); await wait(2500); await S('back'); console.log(page.url().replace(base, '')) } }
}
console.log(n, 'calls'); await wait(4000); console.log(page.url().replace(base, '')); await page.goto(run); await wait(1500); await S('end'); await tell('end')
await close()
