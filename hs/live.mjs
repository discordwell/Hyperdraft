// live.mjs <port> <size>: a page that stays open; runs what is put in /tmp/hslive/in.js and answers in out.txt and out.png
import { open } from '~/tools/browse.mjs'
import fs from 'node:fs'
const [, , port, size = 'desk'] = process.argv, dir = `/tmp/hslive-${size}`
fs.mkdirSync(dir, { recursive: true }); for (const f of ['in.js', 'out.txt', 'quit']) fs.rmSync(`${dir}/${f}`, { force: true })
const { page, shot, problems, close } = await open({ size, delay: 90 }), wait = (ms) => new Promise((r) => setTimeout(r, ms)), base = `http://127.0.0.1:${port}`
const box = async (what) => page.evaluate((w) => { // a selector, or the words of a card/label; nth with #2
  const [name, n = '1'] = w.split('#'); let all; try { all = [...document.querySelectorAll(name)] } catch { all = [] }
  if (!all.length) all = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost]), .t-board button, button, a')].filter((e) => (e.getAttribute('aria-label') ?? e.innerText ?? '').toLowerCase().includes(name.toLowerCase()))
  const e = all[+n - 1]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width * .35, y: r.top + r.height * .45, w: r.width, h: r.height, label: e.getAttribute('aria-label') ?? e.className }
}, what)
const drag = async (a, b, { hold = 500, drop = true, pic } = {}) => { const p = await box(a), q = typeof b === 'string' ? await box(b) : b; if (!p || !q) return `no ${!p ? a : b}`; await page.mouse.move(p.x, p.y); await page.mouse.down(); for (let i = 1; i <= 12; i++) { await page.mouse.move(p.x + (q.x - p.x) * i / 12, p.y + (q.y - p.y) * i / 12); await wait(16) } await wait(hold); if (pic) await page.screenshot({ path: `${dir}/${pic}.png` }); if (drop) await page.mouse.up(); return `${p.label} -> ${q.label ?? 'spot'}` }
const click = async (a) => { const p = await box(a); if (!p) return `no ${a}`; await page.mouse.click(p.x, p.y); return p.label }
const point = async (a, ms = 900) => { const p = await box(a); if (!p) return `no ${a}`; await page.mouse.move(p.x, p.y, { steps: 5 }); await wait(ms); return p.label }
const state = () => page.evaluate(async () => { const id = location.pathname.split('/').pop(), p = await (await fetch(`/api/table/${id}?since=999999`)).json(), b = p.steps?.at(-1)?.board ?? p.board; return { turn: p.turn, over: p.over, moves: p.moves.filter((m) => !m.why_not).map((m) => m.label) } })
const mine = async () => { for (let i = 0; i < 300; i++) { const s = await state(); if (s.over || (s.turn === 'you' && !(await page.evaluate(() => document.querySelector('.t-play')?.hasAttribute('data-watching'))))) return s; await wait(200) } return 'never came back' }
const pic = (name) => page.screenshot({ path: `${dir}/${name}.png` })
await page.goto(`${base}/draft/hearthstone`)
fs.writeFileSync(`${dir}/out.txt`, 'ready')
while (!fs.existsSync(`${dir}/quit`)) {
  if (!fs.existsSync(`${dir}/in.js`)) { await wait(100); continue }
  const code = fs.readFileSync(`${dir}/in.js`, 'utf8'); fs.rmSync(`${dir}/in.js`); let out
  try { out = await new (Object.getPrototypeOf(async () => {}).constructor)('page,box,drag,click,point,state,mine,wait,pic,problems,base', code)(page, box, drag, click, point, state, mine, wait, pic, problems, base) } catch (e) { out = String(e).slice(0, 600) }
  await page.screenshot({ path: `${dir}/out.png` }); fs.writeFileSync(`${dir}/out.tmp`, typeof out === 'string' ? out : JSON.stringify(out, null, 1) ?? ''); fs.renameSync(`${dir}/out.tmp`, `${dir}/out.txt`)
}
await close()
