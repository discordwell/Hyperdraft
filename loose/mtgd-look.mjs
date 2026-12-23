import { open } from '~/tools/browse.mjs'
const { page, shot, problems, close } = await open({ size: 'desk', delay: 0, dir: './shots/look' })
const base = 'http://127.0.0.1:8571'
await page.goto(`${base}/draft/mtg/wiki`); await page.waitForTimeout(4000); await shot('wiki')
console.log('wiki', JSON.stringify(await page.evaluate(() => { const t = document.body.innerText; return ['Beza, the Bounding Spring', 'Pinnacle Starcage', 'Elixir', "Aang's Iceberg", 'Fish', 'Robot'].map((n) => [n, t.includes(n)]) })))
for (const n of ['Pinnacle Starcage', 'Beza, the Bounding Spring', 'Elixir']) {
  const b = page.getByText(n, { exact: true }).first()
  if (await b.count()) { await b.scrollIntoViewIfNeeded(); await b.click().catch(() => {}); await page.waitForTimeout(1500); await shot('wiki-' + n.split(/[ ,]/)[0]) } else console.log('no', n)
}
console.log(JSON.stringify(await problems()))
await page.goto(`${base}/draft/mtg`); await page.waitForTimeout(3000); await shot('door'); console.log(await page.evaluate(() => [...document.querySelectorAll('button, [role=button]')].map((b) => (b.innerText || b.ariaLabel || '').slice(0, 60).replace(/\n/g, ' | ')).join(' ;; ')))
await close()
