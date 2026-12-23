// lit.mjs <port> <desk|phone> game...: each game in the light of your turn, of theirs, and yours again
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const [port, size, ...games] = process.argv.slice(2), dir = `/tmp/hand/pages/lit`; mkdirSync(dir, { recursive: true })
const b = await chromium.launch({ args: ['--mute-audio'] }), phone = size === 'phone', base = `http://127.0.0.1:${port}`
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), post = async (u, m) => (await fetch(`${base}/api/table${u}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()
const at = async (id) => { for (let i = 0; i < 600; i++) { const s = await (await fetch(`${base}/api/table/${id}?since=999999`)).json(); if (s.over || s.turn === 'you') return s; await wait(60) } }
const pick = (s) => { const m = s.moves.filter((m) => !m.why_not); return m.find((x) => /^(end|pass|done|keep)/.test(x.kind)) ?? m.find((x) => /none|block/.test(x.kind)) ?? m[0] }
const one = async (game) => {
  const c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: phone, isMobile: phone }), p = await c.newPage(); const wrong = []; p.on('pageerror', (e) => wrong.push(String(e).slice(0, 200)))
  try {
    const id = (await post('', { game, level: 'regular', seed: 7 })).id; let s = await at(id)
    for (let i = 0; i < Number(process.env.SKIP ?? 40) && !s.over; i++) { if (i > 0 && s.board?.active !== 'foe' && s.moves.some((m) => /^end/.test(m.kind))) break; await post(`/${id}/move`, { move: pick(s).id, at: s.last }); s = await at(id) }
    await p.addInitScript((g) => localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])), game)
    await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-turns', { timeout: 20000 }); await wait(5000)
    const lit = () => p.evaluate(() => document.querySelector('.t-turns')?.dataset.lit)
    const log = [await lit()]; await p.screenshot({ path: `${dir}/${game}-${size}-0.jpg`, type: 'jpeg', quality: 80 })
    await p.locator('.t-controls .t-end').first().click({ timeout: 5000 }).catch((e) => log.push(String(e).slice(0, 80)))
    if (process.env.CARD) { const card = p.locator('.t-hand [data-id], [data-hand] [data-id], [data-zone="hand"] [data-id]').first(); log.push('cards ' + await card.count()); await card.focus({ timeout: 3000 }).catch(() => 0); await p.keyboard.press('Enter'); await wait(200); await p.keyboard.press('Enter') }
    for (let i = 0; i < 60 && (await lit()) === log[0]; i++) await wait(30)
    await wait(180); await p.screenshot({ path: `${dir}/${game}-${size}-1.jpg`, type: 'jpeg', quality: 80 }); await wait(900); log.push(await lit()); await p.screenshot({ path: `${dir}/${game}-${size}-2.jpg`, type: 'jpeg', quality: 80 })
    for (let i = 0; i < 300 && !(await p.locator('.t-banner').count()); i++) await wait(60)
    await wait(150); log.push(await lit()); await p.screenshot({ path: `${dir}/${game}-${size}-3.jpg`, type: 'jpeg', quality: 80 })
    console.log(game, size, log.join(' > '), wrong.join(' | '))
  } catch (e) { console.log(game, 'FAILED', String(e).slice(0, 200)) }
  await c.close()
}
for (let i = 0; i < games.length; i += 3) await Promise.all(games.slice(i, i + 3).map(one))
await b.close()
