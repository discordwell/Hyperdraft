// walk.mjs <base> [desk|phone]   The shelf and all twelve doors of a running site: how long each takes to stand, what goes wrong, a picture of each (./walk/<size>-<game>.png). Makes no match.
import { open } from './browse.mjs'
const [base, size = 'desk'] = process.argv.slice(2)
const games = ['cats', 'hearthstone', 'kindling', 'pokemon', 'mtg', 'draft', 'yugioh', 'depths', 'scp', 'clankers', 'finance', 'minecraft']
const { page, shot, problems, close } = await open({ size, delay: 0, dir: './walk' })
for (const game of ['', ...games]) {
  const from = Date.now()
  await page.goto(game ? `${base}/draft/${game}` : `${base}/`, { waitUntil: 'commit' })
  const stood = await page.waitForFunction(() => document.querySelector('button, .shelf a, a[href*="/draft/"]') && !document.querySelector('.t-cover, [aria-busy=true]') && document.fonts.status === 'loaded', null, { timeout: 30000 }).then(() => Date.now() - from, () => 'did not stand in 30 s')
  await page.waitForTimeout(1500)
  await shot(`${size}-${game || 'shelf'}`)
  const wrong = await problems()
  console.log(`${game || 'shelf'}: ${stood} ms${wrong.length ? ' WRONG ' + JSON.stringify(wrong).slice(0, 400) : ''}`)
}
await close()
