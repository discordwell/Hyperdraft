import { open } from '~/tools/browse.mjs'
import { readFileSync } from 'node:fs'
import { execSync } from 'node:child_process'
const base = 'http://127.0.0.1:' + (process.argv[2] ?? 8967), wait = (ms) => new Promise((r) => setTimeout(r, ms)), seed = +(process.argv[3] ?? 60)
const { page, close } = await open({ size: 'desk', delay: 0 }); page.setDefaultTimeout(60000)
await page.goto(base + '/draft'); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', '["finance"]'))
const { id } = await (await fetch(base + '/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'finance', level: 'regular', seed, deck: 'The Deep End', foe_deck: 'Vulture Fund' }) })).json()
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.fi-trader'); await wait(4000)
const count = () => page.evaluate(async () => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 1500) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, 1700)); return n / 1.5 })
console.log(await page.evaluate(() => { const m = {}; for (const a of document.getAnimations()) { const k = `${a.animationName ?? 'transition'} on .${(a.effect.target?.getAttribute('class') ?? '').slice(0, 24)}${a.effect.pseudoElement ?? ''} ${a.playState}`; m[k] = (m[k] ?? 0) + 1 } return JSON.stringify(m) }))
const O = (x) => `*:not(${x}){animation:none!important}`, cases = { 'all': '', 'air': O('.fi-rain):not(.fi-paper'), 'air+sway': O('.fi-rain):not(.fi-paper):not(.fi-body'), 'air+crowd': O('.fi-rain):not(.fi-paper):not(.fi-crowd'), 'sway': O('.fi-body'), 'crowd': O('.fi-crowd'), 'sway+crowd': O('.fi-body):not(.fi-crowd') }
const root = execSync(`pgrep -P ${process.pid} -f headless`).toString().trim().split('\n')[0]
const kids = (p) => { try { return execSync(`pgrep -P ${p}`).toString().trim().split('\n').flatMap((k) => [k, ...kids(k)]) } catch { return [] } }
const cpu = () => [root, ...kids(root)].reduce((sum, p) => { try { const f = readFileSync(`/proc/${p}/stat`, 'utf8').split(') ')[1].split(' '); return sum + (+f[11] + +f[12]) * 10 } catch { return sum } }, 0)
const sum = {}
for (let r = 0; r < +(process.argv[4] ?? 3); r++) for (const [k, css] of Object.entries(cases)) { const h = await page.addStyleTag({ content: css || '/**/' }); await wait(250); const c0 = cpu(), n = await count(); (sum[k] ??= []).push(`${Math.round(n)}/s ${Math.round((cpu() - c0) / (n * 1.7 / 1))}ms`); await h.evaluate((e) => e.remove()) }
for (const [k, v] of Object.entries(sum)) console.log(k.padEnd(14), v.join('  ')); await close()
