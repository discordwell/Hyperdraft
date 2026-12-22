import { open } from '~/tools/browse.mjs'
const S = 'https://hyperdraft.discordwell.com'
const { page, context, shot, problems, close } = await open({ size: 'desk', delay: 0 })
let logs = 0
await context.route(/runlog/, (r) => { logs++; return r.abort() })
await page.addInitScript(() => { const b = navigator.sendBeacon.bind(navigator); navigator.sendBeacon = (u, d) => String(u).includes('runlog') ? true : b(u, d) })
for (const id of process.argv.slice(2)) {
  const t = Date.now()
  await page.goto(`${S}/roguelike/${id}/`, { waitUntil: 'load', timeout: 90000 }).catch((e) => console.log(id, String(e).slice(0, 100)))
  await page.waitForTimeout(3500)
  await shot(`${id}-start`)
  console.log(id, Date.now() - t, 'ms', await page.evaluate(() => ({ buttons: [...document.querySelectorAll('button,[role=button],a')].filter(b => b.getBoundingClientRect().width).map(b => (b.getAttribute('data-testid') ?? '') + '|' + b.textContent.trim().slice(0, 40)).slice(0, 30), keys: Object.keys(localStorage), canvas: document.querySelectorAll('canvas').length })))
}
console.log('runlog requests stopped', logs); await close()
