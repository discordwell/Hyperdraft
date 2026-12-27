// seat.mjs PORT BASE GAME SIZE DIR: one player's own browser on a card game's door. seat.sh starts it; README.md says how a player is set in front of it.
// The roguelikes' seat (yard/tools/hands/seat.ts), for games whose matches lie on a server: BASE is a server of ours on this machine, and nothing but reading goes anywhere else.
// The player's `page "ORDER"` posts orders here and is answered with the path of a picture (the orders are in PAPER.md).
// Between two orders the page SLEEPS: its renderers are stopped, so a player who thinks costs the machine nothing.
// SIZE: `1500x811` is a desk with a mouse, `844x390f` a phone held sideways, with a finger (two dots of its pictures for each of the page's; orders are in the picture's dots).
// DIR/pictures is the player's. DIR.lead/ is not: log.jsonl (each order; the match, how many of its moves were made by then, whose turn; the words on the page), kept.json (what the page keeps in the browser), errors.log.
// It closes by itself after 90 minutes without an order, and seat.sh's `page` opens it again where it was.
import { execFileSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { cpus, tmpdir } from 'node:os'
import { join } from 'node:path'

const { chromium } = createRequire(join(process.cwd(), 'x.js'))('playwright')
const [port, base, game, size, dir] = process.argv.slice(2)
const lead = `${dir}.lead`, KEPT = `${lead}/kept.json`, MATCHES = process.env.MATCHES
const phone = /^(\d+)x(\d+)f$/.exec(size), desk = /^(\d+)x(\d+)$/.exec(size), dots = phone ? 2 : 1
if (!phone && !desk) throw new Error(`"${size}" is no size: 1500x811 for a desk, 844x390f for a phone held sideways`)
mkdirSync(`${dir}/pictures`, { recursive: true }); mkdirSync(lead, { recursive: true })
let n = Math.max(0, ...readdirSync(`${dir}/pictures`).map((f) => Number(/^(\d+)/.exec(f)?.[1] ?? 0))) // a seat opened anew goes on counting

let asleep = []
const signal = (pids, what) => { for (const p of pids) try { process.kill(p, what) } catch { /* gone */ } }
const drawing = () => {
  const all = execFileSync('ps', ['-A', '-o', 'pid=,ppid=,command='], { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').map((l) => /^\s*(\d+)\s+(\d+)\s+(.*)$/.exec(l)).filter(Boolean).map((m) => ({ pid: Number(m[1]), of: Number(m[2]), command: m[3] }))
  const under = (pid) => all.filter((p) => p.of === pid).flatMap((p) => [p, ...under(p.pid)])
  return under(process.pid).filter((p) => /--type=(renderer|gpu-process)/.test(p.command)).map((p) => p.pid)
}
const sleep = () => { asleep = drawing(); signal(asleep, 'SIGSTOP'); leave() }
const wake = () => { signal(asleep, 'SIGCONT'); asleep = [] }
// So many pages of this machine draw at once (HANDS_AWAKE; a quarter of its cores). The others wait their turn.
const SLOTS = `${tmpdir()}/yard-hands`, many = Math.max(1, Number(process.env.HANDS_AWAKE ?? Math.floor(cpus().length / 4)))
let slot = null
const gone = (pid) => { try { process.kill(pid, 0); return false } catch { return pid > 0 } }
const turn = async () => {
  mkdirSync(SLOTS, { recursive: true })
  while (slot === null) {
    for (let i = 0; i < many && slot === null; i++) try { writeFileSync(`${SLOTS}/${i}`, String(process.pid), { flag: 'wx' }); slot = `${SLOTS}/${i}` } catch { try { if (gone(Number(readFileSync(`${SLOTS}/${i}`, 'utf8')))) rmSync(`${SLOTS}/${i}`, { force: true }) } catch { /* let go of just now */ } }
    if (slot === null) await new Promise((r) => setTimeout(r, 120))
  }
}
const leave = () => { if (slot !== null) rmSync(slot, { force: true }); slot = null }
process.on('exit', () => { wake(); leave() }) // a renderer left stopped would outlive its browser
for (const s of ['SIGHUP', 'SIGTERM', 'SIGINT']) process.on(s, () => process.exit(0))

await turn()
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
const context = await browser.newContext(phone ? { viewport: { width: Number(phone[1]), height: Number(phone[2]) }, deviceScaleFactor: dots, isMobile: true, hasTouch: true } : { viewport: { width: Number(desk[1]), height: Number(desk[2]) } })
const elsewhere = (url) => !url.href.startsWith(base) // no route on our own addresses: one there would switch the browser's cache off
await context.route(elsewhere, (r) => (['GET', 'HEAD'].includes(r.request().method()) ? r.continue() : r.fulfill({ status: 204, body: '' })))
const first = await context.newPage(), cdp = await context.newCDPSession(first)
let page = first
context.on('page', (p) => { if (p !== first) page = p })
const was = existsSync(KEPT) ? JSON.parse(readFileSync(KEPT, 'utf8')) : null
if (was) await first.addInitScript((all) => { if (location.protocol.startsWith('http') && localStorage.length === 0) for (const [k, v] of Object.entries(all)) localStorage.setItem(k, v) }, was.local)
const wrong = (what) => appendFileSync(`${lead}/errors.log`, `${new Date().toISOString()} ${String(n + 1).padStart(3, '0')} ${what}\n`)
first.on('pageerror', (e) => wrong((e.stack ?? e.message).split('\n').slice(0, 3).join(' | ')))
first.on('console', (m) => { if (m.type() === 'error') wrong(`console: ${m.text().slice(0, 300)}`) })
first.on('response', (r) => { if (r.status() >= 400) wrong(`${r.status()} ${r.url().slice(0, 200)}`) })
await first.goto(was?.url ?? `${base}/draft/${game}`, { waitUntil: 'domcontentloaded' })
await first.waitForTimeout(5000)

const spot = (s) => { const m = /^(\d+),(\d+)$/.exec(s ?? ''); if (!m) throw new Error(`"${s ?? ''}" is no place: write it as 640,400`); return [Number(m[1]) / dots, Number(m[2]) / dots] }
const words = () => page.evaluate(() => document.body.innerText).catch(() => '')
/** What the page is at: its words, and whether it plays something or the other side is at it. */
const now = async () => ({ words: await words(), busy: await page.evaluate(() => document.querySelector('.t-play')?.hasAttribute('data-watching') ?? false).catch(() => true) })
let on = []
/** A picture on the way to the one that is answered: 012-1.jpg, twelve at most. */
const passing = async () => { if (on.length >= 12) return; const file = `${dir}/pictures/${String(n + 1).padStart(3, '0')}-${on.length + 1}.jpg`; await page.screenshot({ path: file, type: 'jpeg', quality: 84 }); on.push(file) }
/** Until nothing plays any more and the words of two moments a little apart are the same. The other side's whole turn is waited for, as a person would. */
const still = async (least, most) => {
  await page.waitForTimeout(least)
  let was = await now(), shot = 0
  for (const until = Date.now() + most; Date.now() < until;) {
    await page.waitForTimeout(700)
    const is = await now(), same = is.words === was.words
    if (same && !is.busy) return
    was = is
    if (!same && Date.now() - shot > 1300) { await passing(); shot = Date.now() }
  }
}
const finger = (type, at) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at === undefined ? [] : [{ x: at[0], y: at[1] }] })
let held = null, resting = false // where the hand that holds something is; whether a finger only rests (`hold`)
const lift = async () => { if (resting) { resting = false; await finger('touchEnd'); await page.waitForTimeout(400) } }
const glide = async (to, steps) => { const from = held; for (let i = 1; i <= steps; i++) { const at = [from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps]; if (phone) await finger('touchMove', at); else await page.mouse.move(...at); await page.waitForTimeout(16) } held = to }
const grab = async (at) => { held = at; if (phone) { await finger('touchStart', at); await page.waitForTimeout(60) } else { await page.mouse.move(...at, { steps: 3 }); await page.mouse.down() } }
const drop = async () => { held = null; if (phone) await finger('touchEnd'); else await page.mouse.up(); await still(700, 60000) }

async function order(line) {
  const [verb = '', a, b] = line.trim().split(/\s+/)
  if (verb === 'look') return still(400, 60000)
  if (['over', 'drop'].includes(verb) && held === null) throw new Error('you hold nothing: "take X,Y" first')
  if (held !== null && !['over', 'drop', 'key'].includes(verb)) throw new Error('you still hold something: "over X,Y" moves on with it, "drop" lets it go where it is')
  if (verb === 'over') { await glide(spot(a), 14); return page.waitForTimeout(900) }
  if (verb === 'drop') return drop()
  await lift()
  if (verb === 'take') { const at = spot(a); await grab(at); await glide([at[0], at[1] - 8], 4); return page.waitForTimeout(700) }
  if (verb === 'drag') { const [from, to] = [spot(a), spot(b)]; await grab(from); await glide(to, 14); await page.waitForTimeout(500); await passing(); return drop() }
  if (verb === 'press') { if (phone) await page.touchscreen.tap(...spot(a)); else { await page.mouse.move(...spot(a), { steps: 3 }); await page.mouse.click(...spot(a)) } return still(700, 60000) }
  if (verb === 'point' && !phone) { await page.mouse.move(...spot(a), { steps: 5 }); return page.waitForTimeout(1100) }
  if (verb === 'key' && !phone) { await page.keyboard.press(a ?? ''); return still(700, 60000) }
  if (verb === 'wheel' && !phone) { await page.mouse.move(...spot(a)); await page.mouse.wheel(0, Number(b)); return page.waitForTimeout(800) }
  if (verb === 'hold' && phone) { await finger('touchStart', spot(a)); resting = true; return page.waitForTimeout(1100) }
  if (verb === 'go') { await first.goto(base + a); return still(2500, 20000) }
  if (verb === 'eval') { console.log(JSON.stringify(await page.evaluate(line.trim().slice(5)))); return }
  if (verb === 'type') { await page.keyboard.type(line.trim().slice(5), { delay: 40 }); return still(600, 6000) }
  if (verb === 'back') { if (page === first) await first.goBack(); else { await page.close(); page = first } return still(700, 8000) }
  if (verb === 'again') { await page.reload(); return still(3500, 20000) }
  throw new Error(`there is no order "${verb}" here`)
}

let busy = 0, last = Date.now()
const keep = async () => { const local = await first.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)]))).catch(() => null); if (local) writeFileSync(KEPT, JSON.stringify({ url: first.url(), local })) }
/** Which match the page shows, and how many moves of both sides were made in it: stand.py opens it there again. */
const stood = () => {
  const match = /\/play\/([0-9a-f]+)/.exec(first.url())?.[1]
  if (!match) return {}
  try { const r = JSON.parse(readFileSync(`${MATCHES}/${match}.json`, 'utf8')); return { match, log: r.log.length, undos: r.log.filter((l) => l.startsWith('undo')).length } } catch { return { match } }
}
const end = async () => { wake(); await keep(); await browser.close(); process.exit(0) }
const answer = async (body) => {
  if (body.trim() === 'close') { setTimeout(() => void end(), 100); return 'closed\n' }
  on = []
  const out = []
  try { for (const line of body.split('\n').filter((x) => x.trim() !== '')) { await order(line); out.push(`did: ${line.trim()}`) } } catch (e) { out.push(`not done: ${e.message.split('\n')[0]}`) }
  const file = `${dir}/pictures/${String(++n).padStart(3, '0')}.jpg`
  await page.screenshot({ path: file, type: 'jpeg', quality: 84 })
  await keep()
  appendFileSync(`${lead}/log.jsonl`, `${JSON.stringify({ at: new Date().toISOString(), n, orders: out, url: first.url().slice(base.length), ...stood(), words: (await words()).slice(0, 3000) })}\n`)
  return `${out.join('\n')}\n${on.length > 0 ? `on the way: ${on.join(' ')}\n` : ''}picture: ${file}\n`
}
let line = Promise.resolve() // one command after another
createServer((req, res) => {
  let body = ''
  req.on('data', (x) => (body += x))
  req.on('end', () => {
    last = Date.now(); busy++
    line = line.then(async () => {
      await turn()
      if (asleep.length > 0) { wake(); await page.waitForTimeout(400) }
      const said = await answer(body).catch((e) => `not done: ${e.message.split('\n')[0]}\n`)
      if (--busy === 0 && body.trim() !== 'close') sleep()
      last = Date.now()
      res.end(said)
    })
  })
}).listen(Number(port), '127.0.0.1', () => { console.log(`open on ${port}`); sleep() })
setInterval(() => { if (busy === 0 && Date.now() - last > 90 * 60_000) void end() }, 30_000)
