// What a player did, done again where they stood, with a picture after each: `stand.py` gives the match, this does the pull.
//   node scripts/table/hands/look.mjs http://127.0.0.1:8400/play/ID side hold 567,345 pull 408,345 420,160 press 768,334
// Sizes: seat (a player's desk), side (a phone held sideways), phone, desk, laptop. LATE=1500: every answer to a move comes so many ms later; two quick pulls
// went wrong only while the first was on its way (Magic, 2026-12-28). NEXT=300: ms from one deed to the next. The pictures lie in ./shots.
import { open } from '../lead/browse.mjs'

const [address, size, ...rest] = process.argv.slice(2), finger = size === 'side' || size === 'phone'
const { DISPLAY: _, ...env } = process.env // a browser that finds a screen draws nothing on some machines
process.env = env
const { page, shot, problems, close } = await open({ size }), line = await page.context().newCDPSession(page)
const wait = (ms) => page.waitForTimeout(ms), late = Number(process.env.LATE ?? 0), next = Number(process.env.NEXT ?? 1200)
const touch = (type, at) => line.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [{ x: at[0], y: at[1] }] : [] })
const down = async (at) => (finger ? touch('touchStart', at) : (await page.mouse.move(...at), page.mouse.down()))
const up = () => (finger ? touch('touchEnd') : page.mouse.up())
const over = async (from, to) => {
  for (let i = 1; i <= 14; i++) {
    const at = [0, 1].map((k) => from[k] + ((to[k] - from[k]) * i) / 14)
    await (finger ? touch('touchMove', at) : page.mouse.move(...at))
    await wait(16)
  }
}
if (late) await page.route('**/api/table/*/move', async (route) => { await wait(late); await route.continue() })
await page.goto(address)
await page.waitForSelector('.t-controls, .t-end', { timeout: 60000 })
await wait(4000)
let n = 0
const seen = async (what) => console.log(await shot(`${++n}-${what}`))
const point = () => rest.shift().split(',').map(Number)
await seen('before')
while (rest.length) {
  const what = rest.shift(), at = point()
  await down(at)
  if (what === 'hold') { await wait(1400); await seen('held') } else if (what === 'pull') await over(at, point())
  else await wait(60)
  await up()
  await wait(next)
  await seen(what)
}
console.log((await problems()).join('\n'))
await close()
