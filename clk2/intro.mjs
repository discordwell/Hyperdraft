import { open } from './browse.mjs'
const [, , port, size] = process.argv
const { page, shot, problems, close } = await open({ size, delay: 0 })
await page.goto(`http://127.0.0.1:${port}/draft/clankers`); await page.waitForTimeout(2500); await shot(`intro-${size}-door`)
const id = await page.evaluate(async () => (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'clankers', level: 'hard', seed: 5 }) })).json()).id)
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForTimeout(5200); await shot(`intro-${size}-1`)
await page.locator('.t-shade button, [role=dialog] button').filter({ hasText: /next|on|go/i }).last().click().catch((e) => console.log(String(e).slice(0, 200))); await page.waitForTimeout(3300); await shot(`intro-${size}-2`)
console.log(await problems()); await close()
