// strip.mjs PORT: a watched match whose AI has gone quiet, on the phone
import { open } from '~/tools/browse.mjs'
const base = `http://127.0.0.1:${process.argv[2]}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, problems, close } = await open({ size: 'phone', delay: 30, dir: '/tmp/strong/shots' })
await page.goto(`${base}/draft/hearthstone`); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', '["draft","hearthstone"]')); await page.reload()
await page.waitForSelector('.t-start'); await page.locator('.t-watch input').check(); await page.locator('.t-start').click(); await page.waitForSelector('.t-guest')
const code = /code (\S+)/.exec(await page.locator('.t-guest-steps li:last-child code').textContent())[1]
await fetch(`${base}/mcp`, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'sit', arguments: { code, name: 'Claude' } } }) })
await page.getByRole('button', { name: 'Call it back' }).waitFor({ timeout: 200000 }); await wait(500); await shot('q-strip-phone')
for (const p of await problems()) console.log(p)
await page.getByRole('button', { name: 'Call it back' }).click(); await wait(300); console.log('code again:', (await page.locator('.t-guest code').textContent()).includes(code))
await close()
