// do.mjs PORT SIZES WHAT:NAME:act;act...   WHAT: n (scene), draft=<seed>, mtg=<seed>, lay=<file>, id.  act: click~Label hover~Label btn~Text wait~ms shot~suffix away
import { open } from '~/tools/browse.mjs'
import { readFileSync } from 'node:fs'
const [port, sizes, ...scenes] = process.argv.slice(2)
const B = `http://127.0.0.1:${port}`
const post = async (path, body) => (await fetch(B + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).json()
const start = async (w) => w.startsWith('lay=') ? post('/api/lay', JSON.parse(readFileSync(w.slice(4), 'utf8')))
  : w.startsWith('mtg=') ? (await post('/api/table', { game: 'mtg', level: 'hard', seed: Number(w.slice(4)), ...(await firstDecks('mtg')) })).id
  : (await post('/api/table', { game: 'draft', deck: 'UB', foe_deck: 'BR', level: 'hard', seed: w.startsWith('draft=') ? Number(w.slice(6)) : 2 * (990000 + Number(w)) })).id
const firstDecks = async (g) => { const d = await (await fetch(`${B}/api/table/games`)).json().catch(() => null); const it = (Array.isArray(d) ? d : d?.games ?? []).find((x) => x.id === g); const ids = it?.decks?.map((x) => x.id) ?? []; return ids.length ? { deck: ids[0], foe_deck: ids[1] } : {} }
for (const size of sizes.split(',')) {
  const { page, shot, problems, close } = await open({ size, delay: 20 })
  await page.addInitScript(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['draft', 'mtg'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
  for (const s of scenes) {
    const [what, name, acts = ''] = s.split(':')
    const id = await start(what)
    await page.goto(`${B}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 }); await page.waitForTimeout(3500)
    const mid = async (label) => page.evaluate((l) => { const e = [...document.querySelectorAll('.t-play [data-thing]')].filter((x) => x.getAttribute('aria-label') === l && x.getBoundingClientRect().width > 0).pop(); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] }, label)
    for (const a of acts.split(';').filter(Boolean)) {
      const [k, v] = a.split('~')
      if (k === 'click' || k === 'hover') { const at = await mid(v); if (!at) { console.log('no', v); continue } await page.mouse.move(at[0], at[1], { steps: 4 }); await page.waitForTimeout(300); if (k === 'click') await page.mouse.click(...at); await page.waitForTimeout(1200) }
      else if (k === 'btn') { await page.locator('button', { hasText: v }).last().click(); await page.waitForTimeout(1500) }
      else if (k === 'away') { await page.mouse.move(5, page.viewportSize().height / 2, { steps: 3 }); await page.waitForTimeout(900) }
      else if (k === 'wait') await page.waitForTimeout(Number(v))
      else if (k === 'shot') await shot(`${name}-${v}-${size}`)
    }
    console.log(size, name, id, await page.evaluate(() => JSON.stringify({ end: document.querySelector('.t-end')?.innerText, strip: document.querySelector('.t-strip')?.innerText?.slice(0, 160), asked: document.querySelector('.mx-asked')?.innerText, count: document.querySelector('.mx-count')?.getAttribute('aria-label'), fates: [...document.querySelectorAll('[data-fate]')].map((e) => e.getAttribute('aria-label') + ':' + e.dataset.fate), then: [...document.querySelectorAll('.t-then')].map((e) => e.closest('[data-thing]')?.getAttribute('aria-label') + ':' + e.innerText), ticks: [...document.querySelectorAll('.t-chosen')].map((e) => e.closest('[data-thing]')?.getAttribute('aria-label')), lit: [...document.querySelectorAll('.dr-lamp[data-lit]')].map((e) => e.closest('[data-who]')?.dataset.who), signs: [...document.querySelectorAll('.mx-signs i')].map((e) => e.title.slice(0, 40)) })))
    await shot(`${name}-${size}`)
  }
  console.log(await problems()); await close()
}
