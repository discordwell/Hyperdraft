// quiet.mjs PORT: an AI sits down and says nothing for two minutes, at a draft and at a match; desk and phone
import { open } from '~/tools/browse.mjs'
const base = `http://127.0.0.1:${process.argv[2]}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const call = async (name, args) => (await (await fetch(`${base}/mcp`, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }) })).json()).result.content[0].text
await Promise.all(['desk', 'phone'].map(async (size) => {
  const { page, shot, problems, close } = await open({ size, delay: 30, dir: '/tmp/strong/shots' })
  await page.goto(`${base}/draft/draft`); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["draft","hearthstone"]') }); await page.reload()
  await page.waitForSelector('.dr-door-go'); await page.locator('.dr-door .t-watch input').check(); await page.locator('.dr-door-go').click(); await page.waitForSelector('.t-guest')
  const code = /code (\S+)/.exec(await page.locator('.t-guest-steps li:last-child code').textContent())[1]
  await call('look', { code }); await wait(3000)
  console.log(size, 'connect gone though it never sat:', await page.locator('.t-guest').count() === 0, '| told:', JSON.stringify(await page.evaluate(async (u) => (await (await fetch(u)).json()).guest, `/api/draft/${page.url().split('/run/')[1]}`)))
  const other = await page.context().newPage(); await other.goto(`${base}/draft/hearthstone?guest=foe`); await other.waitForSelector('.t-start'); await other.locator('.t-start').click(); await other.waitForSelector('.t-guest')
  const second = /code (\S+)/.exec(await other.locator('.t-guest-steps li:last-child code').textContent())[1]; await call('sit', { code: second, name: 'Claude' })
  await wait(128000); await shot(`q-${size}-draft`); for (const p of await problems()) if (!p.startsWith('off the side')) console.log(size, p)
  await page.getByRole('button', { name: 'Call it back' }).click(); await wait(500); await shot(`q-${size}-call`); console.log(size, 'draft code given again:', (await page.locator('.t-guest code').textContent()).includes(code))
  await other.getByRole('button', { name: 'Menu' }).click(); await wait(400); await other.screenshot({ path: `/tmp/strong/shots/q-${size}-menu.png` })
  await other.getByRole('button', { name: 'Call Claude back' }).click(); await wait(400); console.log(size, 'match code given again:', (await other.locator('.t-guest code').textContent()).includes(second))
  await close()
}))
