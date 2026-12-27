import { open } from '~/tools/browse.mjs'
const [, , port, size = 'desk', only] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone'
const GAMES = { hearthstone: { card: '.hs-dealt' }, finance: { card: '.fi-first' }, mtg: { card: '.t-hand-card', first: 'New hand' }, draft: { card: '.t-hand-card', first: 'New hand' }, kindling: { card: '.t-board [data-thing][data-can]' }, pokemon: { card: '.t-hand-card[data-can]' } }
for (const [game, how] of Object.entries(GAMES)) {
  if (only && only !== game) continue
  const { page, shot, problems, close } = await open({ size, delay: 60 })
  try {
    await page.goto(`${base}/draft/${game}`)
    const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game, level: 'regular', seed: 7 })
    await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 }); await wait(3000)
    const say = async (w) => console.log(game, size, w, JSON.stringify(await page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=-1`)).json(), b = p.steps[p.steps.length - 1].board; return { last: p.last, hand: (b.you.hand ?? []).map((x) => (b.cards[x]?.name ?? '?').slice(0, 14)), moves: [...new Set(p.moves.map((m) => m.kind))].join(), label: p.steps[p.steps.length - 1].label, buttons: [...document.querySelectorAll('.t-button, .t-asked button')].map((e) => e.textContent.trim().slice(0, 40)).join(' | ') } }, id)))
    const hit = async (r) => { if (!r) return console.log(game, 'nothing to touch'); const x = r.x + r.width / 2, y = r.y + r.height / 2; if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); await wait(700) }
    const box = async (sel, n) => (await page.locator(sel).nth(n).boundingBox({ timeout: 3000 }).catch(() => null))
    await say('dealt')
    if (how.first) { await hit(await box(`button:has-text("${how.first}")`, 0)); await wait(1500); await say('new hand'); await hit(await box('button:has-text("Keep this hand")', 0)); await wait(1500); await say('kept, one to the bottom') }
    if (game === 'pokemon') { await hit(await box('button:has-text("Go first")', 0)); await wait(3500); await say('went first') }
    await hit(await box(how.card, 0)); await say('one'); await shot(`first-${game}-${size}-1`)
    await hit(await box(how.card, 2)); await say('two'); await shot(`first-${game}-${size}-2`)
    const end = (await page.locator('.t-end').count()) ? '.t-end' : 'button:has-text("Done"), button:has-text("Swap")'
    await hit(await box(end, 0)); await wait(2500); await say('pressed'); await shot(`first-${game}-${size}-3`)
    console.log(game, size, 'problems', await problems())
  } catch (e) { console.log(game, size, 'ERR', String(e).slice(0, 200)) }
  await close()
}
