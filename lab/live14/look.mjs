import { open } from '~/tools/browse.mjs'
const { page, shot, problems, close } = await open({ size: process.argv[3] ?? 'desk', delay: 30 })
const base = 'https://hyperdraft.discordwell.com', game = process.argv[2]
await page.goto(base); await page.evaluate((g) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])); localStorage.setItem('hyperdraft:table:pace', '"fast"') }, game)
await page.goto(`${base}/draft/${game}`); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 30000 }); await new Promise(r => setTimeout(r, 2500)); await shot(`${game}-door`)
console.log(JSON.stringify(await problems())); await close()
