// prove.mjs <from tree> <to tree> <port> <folder> [games,comma]   In one real page a game: play under the first build, stop its server,
// start the second on the same folder, look whether the page finds the match by itself with the board as it was, and play on in it.
import { spawn } from 'node:child_process'; import { appendFileSync, mkdirSync } from 'node:fs'
import { open } from '~/tools/browse.mjs'
const [, , A, B, port, folder, list, size = 'desk'] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const games = (list || 'cats,hearthstone,mtg,yugioh,draft,depths,scp,clankers,pokemon,finance,minecraft,kindling').split(',')
mkdirSync(folder, { recursive: true })
export const serve = async (tree) => {
  const p = spawn('bash', ['-c', `cd ${tree}; . ~/venv/bin/activate; export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=${folder}; exec uvicorn src.server.main:socket_app --host 127.0.0.1 --port ${port} --log-level warning >> ${folder}/server.log 2>&1`], { stdio: 'ignore' })
  for (let i = 0; i < 300; i++) { if (await fetch(`${base}/api/health`).then((r) => r.ok, () => false)) return p; await wait(200) } throw new Error('no server') }
export const stop = async (p, how = 'SIGKILL') => { const t = Date.now(), over = new Promise((r) => p.once('exit', r)); p.kill(how); await over; return Date.now() - t }
const get = (id, since = -1) => fetch(`${base}/api/table/${id}?since=${since}`).then(async (r) => ({ status: r.status, ...(await r.json()) }), () => ({ status: 0 }))
const post = (path, body) => fetch(`${base}/api/table${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json())
export const mine = async (id) => { for (let i = 0; i < 600; i++) { const p = await get(id, 999999); if (p.over || p.turn === 'you' || p.status >= 400) return p; await wait(100) } return null }
const rank = (m, n) => (m.kind === 'attack' ? 0 : /^toss|^stop|^hold|^swap|put_back|mulligan/.test(m.kind) ? 10 : /end|pass|done|keep/.test(m.kind) ? 9 : 2) + ((n * 7 + m.id.length * 3) % 5) / 5
export const choose = (p, n) => p.moves.filter((m) => !m.why_not).sort((a, b) => rank(a, n) - rank(b, n))[0]
/** What differs between two boards, by path. */
const diff = (a, b, at = '') => { if (JSON.stringify(a) === JSON.stringify(b)) return []; if (a && b && typeof a === 'object' && typeof b === 'object') return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => diff(a[k], b[k], `${at}.${k}`)); return [`${at}: ${JSON.stringify(a)?.slice(0, 60)} -> ${JSON.stringify(b)?.slice(0, 60)}`] }
const quiet = (page) => page.waitForFunction(() => { const e = document.querySelector('.t-play'); return e && !e.hasAttribute('data-watching') }, null, { timeout: 60000 }).then(() => true, () => false)
/** One move of the person in the page, with the mouse. Returns how it was made. */
export const act = async (page, id, n) => {
  const p = await mine(id); if (!p || p.over || p.status >= 400) return p?.over ? 'over' : 'none'
  await quiet(page); await wait(300)
  const m = choose(p, n), made = async () => { for (let i = 0; i < 12; i++) { if ((await get(id, 999999)).last !== p.last) return true; await wait(100) } return false }
  const spot = (sel) => page.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => x.getBoundingClientRect().width); if (!e) return null; const r = e.getBoundingClientRect(); for (const [a, b] of [[.5, .5], [.3, .5], [.7, .5], [.15, .4], [.5, .15], [.12, .92], [.5, .85]]) { const x = r.left + r.width * a, y = r.top + r.height * b; if (document.elementFromPoint(x, y)?.closest('[data-thing]') === e) return { x, y } } return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, sel)
  const q = (s) => String(s).replace(/["\\]/g, '\\$&'), thing = (t) => spot(`.t-board [data-thing="${q(t)}"]:not([data-ghost])`)
  const button = page.locator(`[data-move="${q(m.id)}"]`)
  const from = m.source ? await thing(m.source) : null
  if (from) {
    const g = (m.targets[0] && await thing(m.targets[0])) || (m.placement && await spot(`.t-board [data-place="${q(m.placement)}"]`)) || await page.evaluate(() => { const b = document.querySelector('.t-board').getBoundingClientRect(); return { x: b.left + b.width * .5, y: b.top + b.height * .52 } })
    await page.mouse.move(from.x, from.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(from.x + (g.x - from.x) * i / 8, from.y + (g.y - from.y) * i / 8); await wait(14) } await wait(300); await page.mouse.up()
    if (await made()) return `${m.kind} by hand`
    const c = page.locator('.t-choice-one'); if (await c.count()) { await c.first().click().catch(() => {}); if (await made()) return `${m.kind} by hand, chosen` }
  } else if (!m.source && m.targets.length && await thing(m.targets[0])) { for (const t of m.targets) for (let i = 0; i < 2; i++) { const g = await thing(t); if (g && (await get(id, 999999)).last === p.last) { await page.mouse.click(g.x, g.y); await wait(450) } } if (await made()) return `${m.kind} by its target`
  } else if (await button.count()) { await button.first().click({ timeout: 3000 }).catch(() => {}); if (await made()) return `${m.kind} by its button` }
  await page.keyboard.press('Escape'); await wait(150)
  const end = page.locator('.t-controls .t-end'); if (await end.count() && p.moves.some((x) => !x.why_not && /end|pass|done|keep/.test(x.kind))) { await end.first().click({ timeout: 2500 }).catch(() => {}); if (await made()) return 'end by its button' }
  const any = page.locator('.t-asked .t-choice-one, .t-choice-one, .t-board .t-button:not(.t-undo)'); if (await any.count()) { await any.first().click({ timeout: 2500 }).catch(() => {}); if (await made()) return 'a button' }
  await post(`/${id}/move`, { move: m.id, at: p.last }); await page.reload(); await page.waitForSelector('.t-play', { timeout: 60000 }); return `${m.kind} NOT made in the page (sent for it, and the page loaded anew)`
}
if (!process.argv[1].endsWith('prove.mjs')) { /* imported */ } else {
  let server = await serve(A); const at = {}
  for (const game of games) try {
    const b = await open({ size, delay: 20, dir: `${folder}/shots` }), id = (await post('', { game, level: 'regular', seed: 11 })).id
    await b.page.goto(base); await b.page.evaluate((g) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(g)); localStorage.setItem('hyperdraft:table:pace', '"fast"') }, games)
    for (let n = 0; n < ({ cats: 4, pokemon: 3 }[game] ?? 7); n++) { const p = await mine(id); if (!p || p.over) break; await post(`/${id}/move`, { move: choose(p, n).id, at: p.last }) }
    await b.page.goto(`${base}/play/${id}`); await b.page.waitForSelector('.t-play', { timeout: 60000 }); const first = await act(b.page, id, 99)
    await mine(id); await quiet(b.page); await wait(600); const now = await get(id)
    at[game] = { b, id, first, last: now.last, over: now.over, board: now.steps?.at(-1)?.board, moves: now.moves?.length, shown: await b.page.evaluate(() => document.querySelectorAll('.t-board [data-thing]').length) }
    await b.shot(`${game}-1-before`); await b.problems()
  } catch (e) { at[game] = { broken: String(e).slice(0, 200) }; console.log(game, 'before:', at[game].broken) }
  console.log('stopped in', await stop(server), 'ms'); server = await serve(B)
  for (const game of games) {
    const s = at[game], say = { game }; if (s.broken) continue
    try {
      const t = Date.now(), now = await get(s.id); say.took_ms = Date.now() - t; say.status = now.status; say.over_before = !!s.over
      if (now.status === 200) {
        const label = now.steps.at(-1).label; say.steps = `${s.last} -> ${now.last}`; say.new_step = now.last > s.last ? label : null
        const d = diff(s.board, now.steps.at(-1).board); say.differs = d.length; say.examples = d.slice(0, 4); say.kinds = [...new Set(d.map((x) => x.split(':')[0].replace(/^.*\./, '')))].slice(0, 12)
        say.went = []; for (let n = 0; n < 4; n++) say.went.push(await act(s.b.page, s.id, n + 3))
        await wait(500); await s.b.shot(`${game}-2-after`); await s.b.page.reload(); await s.b.page.waitForSelector('.t-play', { timeout: 60000 }); say.went.push(`loaded anew: ${await act(s.b.page, s.id, 9)}`); await s.b.shot(`${game}-3-anew`)
      } else {
        say.says = now.detail; await act(s.b.page, s.id, 1).catch(() => {}); await s.b.page.mouse.move(600, 500); const c = s.b.page.locator('.t-controls .t-end'); if (await c.count()) await c.first().click({ timeout: 2000 }).catch(() => {}); await wait(2500); if (!(await s.b.page.locator('.t-plain').count())) { say.page = 'had to be loaded anew'; await s.b.page.reload(); await wait(1500) }
        say.words = await s.b.page.evaluate(() => document.querySelector('.t-plain')?.innerText.replace(/\n+/g, ' | ')); await s.b.shot(`${game}-2-end`)
        const again = s.b.page.getByRole('button', { name: 'Deal the same decks again' }); if (await again.count()) { await again.click(); await s.b.page.waitForSelector('.t-play', { timeout: 30000 }); await wait(800); const id = s.b.page.url().split('/').pop(), p = await get(id); say.again = `${id !== s.id ? 'a new match' : 'THE SAME'}: ${p.decks?.you.name} against ${p.decks?.foe.name}` }
      }
      say.wrong = [...new Set((await s.b.problems()).filter((x) => !/ERR_CONNECTION|Failed to fetch|502|the page is|off the side/.test(x)))].slice(0, 5)
    } catch (e) { say.broken = String(e).slice(0, 240) }
    console.log(JSON.stringify(say)); appendFileSync(`${folder}/said.jsonl`, `${JSON.stringify(say)}\n`); await s.b.close()
  }
  await stop(server, 'SIGTERM'); process.exit(0)
}
