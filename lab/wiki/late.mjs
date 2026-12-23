import { open } from '~/tools/browse.mjs'
const [, , base, g] = process.argv
const { page, close } = await open({ size: 'desk' })
await page.goto(`${base}/draft/${g}/wiki`); await page.waitForSelector('h1'); await page.waitForTimeout(600)
const l = page.getByRole('link', { name: 'Decks', exact: true }).first(); const b = await l.boundingBox(); await page.mouse.click(b.x + 10, b.y + 6)
for (const t of [300, 900, 2500, 6000]) { await page.waitForTimeout(t); console.log(g, t, JSON.stringify(await page.evaluate(() => { const i = [...document.querySelectorAll('img')].filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight }); return { inSight: i.length, notYet: i.filter((e) => !e.complete || !e.naturalWidth).map((e) => e.src.split('/').slice(-2).join('/')).slice(0, 6), without: [...document.querySelectorAll('li,tr')].filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && !e.querySelector('img') && /×/.test(e.textContent) }).map((e) => e.textContent).slice(0, 8), focus: document.activeElement.tagName, ring: getComputedStyle(document.activeElement).outlineStyle } }))) }
await close()
