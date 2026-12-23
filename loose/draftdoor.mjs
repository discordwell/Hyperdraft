import { open } from '~/tools/browse.mjs'
const { page, close } = await open({ size: 'desk', delay: 0, dir: '/tmp/dd' })
for (let k = 0; k < 2; k++) {
const t0 = Date.now(), rows = []
const on = (r) => { const t = r.timing(); rows.push([Date.now() - t0, Math.round(t.responseEnd), r.url().replace(/^https:..[^/]*/, '').slice(0, 90)]) }
page.on('requestfinished', on)
await page.goto('https://hyperdraft.discordwell.com/draft/draft', { waitUntil: 'commit' })
const at = {}
for (const [n, f] of [['button', () => !!document.querySelector('button')], ['no cover', () => !!document.querySelector('.t-table') && !document.querySelector('.t-cover')], ['not busy', () => !document.querySelector('[aria-busy=true]') && !!document.querySelector('button')], ['fonts', () => document.fonts.status === 'loaded']]) page.waitForFunction(f, null, { timeout: 20000 }).then(() => { at[n] = Date.now() - t0 }).catch(() => {})
await page.waitForTimeout(6000)
page.off('requestfinished', on)
console.log(JSON.stringify(at)); console.log(rows.sort((a, b) => a[0] - b[0]).slice(-14).map((r) => r.join(' ')).join('\n'))
}
await close()
