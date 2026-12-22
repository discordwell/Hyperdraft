// pages.mjs <port> <size> <tag>: the door, the introduction, the wiki
import { open } from '~/tools/browse.mjs'
const [, , port, size, tag] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, problems, close } = await open({ size, delay: 20 }), out = []
const say = async (n) => { await shot(`${tag}-${n}`); for (const p of await problems()) out.push(`${n}: ${p}`) }
await page.goto(`${base}/draft/scp`); await page.waitForSelector('main', { timeout: 20000 }); await wait(3500); await say('0door')
const words = await page.evaluate(() => document.querySelector('main').innerText.slice(0, 1200)); console.log(words)
const intro = page.locator('.t-intro').first()
if (await intro.count()) { await say('1intro'); const next = page.locator('.t-intro button').last(); await next.click(); await wait(900); await say('2intro'); await page.locator('.t-intro button').last().click().catch(() => {}); await wait(700); await say('3door') }
if (await page.evaluate(() => document.querySelector('.t-door')?.scrollHeight > innerHeight + 4)) { await page.evaluate(() => document.querySelector('.t-door').scrollTo(0, 9999)); await wait(300); await say('4doorfoot') }
await page.goto(`${base}/draft/scp/wiki`); await page.waitForSelector('.wiki-body', { timeout: 20000 }); await wait(2500); await say('5wiki')
for (const [n, a] of [['6questions', '#manual-break-in'], ['7cards', '#cards-monsters'], ['8decks', '#wiki-decks'], ['9foot', '.wiki-pages footer']]) { await page.evaluate((s) => document.querySelector(s)?.scrollIntoView(), a); await wait(1500); await say(n) }
console.log(out.join('\n')); await close()
