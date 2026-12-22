s=open('/tmp/frame/last/scp.mjs').read()
head=s[:s.index('const seen = {}')]
head+='''const api = (m, at) => page.evaluate(async ([i, move, at]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) }) }, [id, m.id, at])
let s = await mine(); console.log(s.moves.map((m) => m.kind + ':' + m.label).join(' ; ').slice(0, 900))
if (s.moves.every((m) => !/play/.test(m.kind))) { await api(s.moves[0], s.last); await wait(1500); s = await mine() }
const sato = s.moves.find((m) => m.kind === 'play' && /Sato/.test(m.label)); console.log('sato', sato?.label); if (sato) { await api(sato, s.last); await wait(2500); s = await mine() }
const said = () => page.evaluate(() => [...document.querySelectorAll('.t-end, .t-note, .t-hint')].map((e) => e.innerText.replace(/\\n/g, ' ')).join(' | '))
const spot = async (x, y) => { if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y) }
const office = await page.evaluate(() => [...document.querySelectorAll('.t-board [data-place="0"]')].map((e) => { const r = e.getBoundingClientRect(); return [e.className, r.left, r.top, r.width, r.height].join(' ') })); console.log('office', office)
{ const b = await page.locator('.t-board [data-place="0"]').first().boundingBox(); let n = posts.length
  for (let i = 1; i <= 3 && posts.length === n; i++) { await spot(b.x + b.width / 2, b.y + b.height * 0.4); await wait(1000); console.log('office press', i, 'sent', posts.slice(n), '|', await said()); await shot(`last-scp-${size}-office${i}`) } }
await wait(4500); s = await mine(); console.log(s.moves.map((m) => m.kind + ':' + m.label).join(' ; '))
const br = s.moves.find((m) => m.kind === 'break')
if (br) { const n = posts.length, l = page.locator(`[data-move="${br.id}"]`); for (let i = 1; i <= 3 && posts.length === n; i++) { await press(l.first()); await wait(900); console.log('break press', i, 'sent', posts.slice(n)) } await wait(2500); console.log('step', s.last, '->', (await now()).last); await shot(`last-scp-${size}-broken`) }
await close()
'''
open('/tmp/frame/last/scp2.mjs','w').write(head)
