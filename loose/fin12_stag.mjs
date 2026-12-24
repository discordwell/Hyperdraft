import { open } from '~/lab/fin12/browse.mjs'
const base='http://127.0.0.1:8975', { page, shot, close } = await open({ size: 'desk', delay: 0 }); page.setDefaultTimeout(60000)
await page.goto(base + '/draft'); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["finance"]'); localStorage.setItem('hyperdraft:finance:attacked', 'true') })
const { id } = await (await fetch(base + '/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'finance', level: 'regular', seed: 322, deck: 'The Deep End', foe_deck: 'Bull Run' }) })).json()
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.fi-trader')
for (const t of [1500, 700, 700, 1200, 2500, 4000]) {
  await page.waitForTimeout(t)
  console.log(t, JSON.stringify(await page.evaluate(() => { const s = [...document.querySelectorAll('.fi-trader')].find((e) => /Stag/.test(e.getAttribute('aria-label'))); if (!s) return 'none';
    const pic = s.querySelector('img, canvas, svg, .fi-drawn'); const chain = []; for (let e = pic; e && e !== s.parentElement; e = e.parentElement) { const c = getComputedStyle(e); chain.push(`${e.tagName}.${e.className?.baseVal ?? e.className} op${c.opacity} ${c.visibility} ${c.display} tr${c.transform.slice(0, 40)}`) }
    return [document.querySelector('header')?.innerText?.slice(0, 80), pic?.src?.slice(-60), pic?.complete, pic?.naturalWidth, [...s.querySelectorAll('img')].map((i) => [i.src.slice(-50), i.complete, i.naturalWidth]), chain] })))
}
await shot('stag'); await close()
