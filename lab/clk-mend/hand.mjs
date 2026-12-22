// node hand.mjs <game> <port> <size> : the opening hand of a game, by clicking alone
import { open } from '~/tools/browse.mjs'
const [, , game, port, size = 'desk', deck, foe, seed = '7'] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, problems, close } = await open({ size, delay: 60 }), touch = size === 'phone', wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`${base}/draft/${game}`)
const id = await page.evaluate(async (m) => {
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game]))
  return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id
}, { game, level: 'regular', seed: Number(seed), ...(deck ? { deck } : {}), ...(foe ? { foe_deck: foe } : {}) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 }); await wait(2500)
const state = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=-1`)).json(), b = p.steps[p.steps.length - 1].board; return { last: p.last, hand: (b.you.hand ?? []).map((x) => b.cards[x]?.name), moves: [...new Set(p.moves.map((m) => m.kind))].join(), end: [...document.querySelectorAll('.t-end, .t-button')].map((e) => e.textContent.trim()).join(' | '), marked: document.querySelectorAll('[data-gathered]').length } }, id)
const press = async (p) => { if (touch) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y); await wait(500) }
const cards = () => page.evaluate(() => [...document.querySelectorAll('.t-hand-card:not([data-ghost])')].map((e) => { const r = e.getBoundingClientRect(); return { x: r.left + Math.min(r.width / 2, 30), y: r.top + r.height / 2 } }))
const say = async (w) => console.log(w, JSON.stringify(await state()))
await say('dealt'); await shot(`${game}-${size}-0`)
let at = await cards(); console.log(at.length, 'cards')
if (at.length) {
  await press(at[0]); await say('first'); await press(at[2]); await press(at[3]); await say('three'); await shot(`${game}-${size}-1`)
  at = await cards(); await press(at[2]); await say('third taken off'); await shot(`${game}-${size}-2`)
  const b = await page.locator('.t-end').boundingBox(); if (touch) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
  await wait(250); await say('pressed'); await wait(5000); await say('after'); await shot(`${game}-${size}-3`)
}
console.log('problems', await problems()); await close()
