import { open } from '~/tools/browse.mjs'
const at='http://127.0.0.1:8130', size=process.argv[2]||'desk'
const { page, shot, problems, close } = await open({ size, delay: 60, dir: '/tmp/look/shots' })
await page.goto(`${at}/draft/hearthstone`); await page.waitForSelector('.t-door'); await page.waitForTimeout(800)
await page.getByRole('radio', { name: 'Your own AI' }).click(); await shot(`${size}-1-door`)
await page.getByRole('button', { name: 'Play', exact: true }).click()
await page.waitForSelector('.t-guest', { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(600); await shot(`${size}-2-connect`)
await page.getByRole('radio', { name: 'Claude Code' }).click().catch(()=>{}); await shot(`${size}-3-code`)
const words = await page.locator('.t-guest-steps code').last().textContent(); console.log(words)
const code = /code (\S+)/.exec(words)[1]
const call = async (name, args) => { const r = await fetch(`${at}/mcp`, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }) }); const t = await r.text(); return t.slice(0, 600) }
console.log(await call('sit', { code, name: 'Claude' }))
await page.waitForTimeout(1500); await shot(`${size}-4-sat`); await page.keyboard.press('Escape'); await page.waitForTimeout(700); await shot(`${size}-5-board`)
const intro = page.getByRole('button', { name: /play|start|got it|close/i }); console.log('buttons', await page.locator('button').allTextContents())
console.log(await problems()); await close()
