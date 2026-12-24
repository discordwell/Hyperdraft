// look.mjs <scene> <desk|phone> [tag] [film]   scenes laid by hand on 8995, looked at on 5995
import { lab, wait } from './lab.mjs'
const API = 'http://127.0.0.1:8995'
const [scene, size = 'desk', tag = 'now', how = 'film'] = process.argv.slice(2)
const F = (n, c) => Array(n).fill(c)
const SCENES = {
  rev: { lay: { you: { board: [...F(5, 'Island'), 'Mountain', 'Plains', 'Grizzly Bears'], hand: ['Jeskai Revelation', 'Shock'], library: F(9, 'Negate') }, foe: { board: ['Llanowar Elves', 'Badgermole Cub', ...F(3, 'Forest')], library: F(9, 'Forest') }, decks: ['jeskai_control_netdeck', 'golgari_midrange_netdeck'] }, move: /Jeskai Revelation on their Badgermole Cub and their Llanowar/, ms: 3600 },
  foerev: { lay: { you: { board: [...F(4, 'Forest'), 'Llanowar Elves', 'Badgermole Cub'], hand: ['Shock'], library: F(9, 'Forest') }, foe: { board: [...F(5, 'Island'), 'Mountain'], hand: ['Jeskai Revelation', 'Plains'], library: F(9, 'Island') }, wants: ['Play Plains', 'Cast Jeskai Revelation on your Badgermole Cub and your Llanowar'], decks: ['sc32_2026_02_03_1st_mono_green_landfall_netdeck', 'jeskai_control_netdeck'] }, pre: 'No attack', click: 'End turn', ms: 9000 },
  green: { lay: { you: { board: [...F(6, 'Forest'), 'Llanowar Elves', 'Badgermole Cub'], hand: ['Fecund Greenshell', 'Forest'], library: F(9, 'Promising Vein') }, foe: { board: ['Marang River Regent', ...F(3, 'Island')], library: F(9, 'Island') }, decks: ['sc32_2026_02_03_1st_mono_green_landfall_netdeck', 'jeskai_control_netdeck'] }, move: /^Cast Fecund/, ms: 2600 },
  // a spell in a finger over the head of a creature of mine
  needle: { lay: { you: { board: ['Mountain', 'Grizzly Bears'], hand: ['Shock'], library: F(9, 'Forest') }, foe: { board: ['Llanowar Elves', ...F(3, 'Island')], library: F(9, 'Island') }, decks: ['mono_red_netdeck', 'jeskai_control_netdeck'] }, over: 'Grizzly Bears' },
  // a creature that would pay: the card is held over it, nothing is let go
  pays: { lay: { you: { board: [...F(4, 'Forest'), 'Llanowar Elves', 'Badgermole Cub'], hand: ['Fecund Greenshell', 'Forest'], library: F(9, 'Forest') }, foe: { board: ['Marang River Regent', ...F(3, 'Island')], library: F(9, 'Island') }, decks: ['sc32_2026_02_03_1st_mono_green_landfall_netdeck', 'jeskai_control_netdeck'] }, hover: 'Mightform Harmonizer' },
}
const s = SCENES[scene]
const post = (u, b) => fetch(API + u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) })
const id = await post('/api/lay', s.lay).then((r) => r.json())
const state = async () => (await fetch(`${API}/api/table/${id}?since=0`)).json()
const press = async (re) => { const now = await state(), m = now.moves.find((x) => re.test(x.label)); if (!m) { console.log('no such move', now.moves.map((x) => x.label).slice(0, 14)); return } console.log('->', m.label)
  await l.p.route('**/move', async (r) => { const b = JSON.parse(r.request().postData()); b.move = m.id; await r.continue({ postData: JSON.stringify(b) }) }, { times: 1 })
  await l.p.locator('button:has-text("End turn")').first().click() }
const l = await lab(size, { storage: { 'hyperdraft:table:intro': '["draft","mtg"]' } }), n = `${tag}-${scene}-${size}`
try {
  await l.go('/play/' + id, 3500); await l.shot(n + '-0')
  if (s.over) { const card = await l.p.locator('.t-hand [data-thing]').first().boundingBox(), on = await l.p.locator('.ty-fig').last().boundingBox(); console.log(JSON.stringify(on))
    for (const [i, dy] of [[1, 12], [2, on.height * .7], [3, -40]]) { await l.drag([card.x + card.width / 2, card.y + card.height / 2], [on.x + on.width * .5, on.y + dy], { drop: false }); await wait(700); await l.shot(n + '-' + i); console.log(i, await l.p.evaluate(() => { const r = document.querySelector('.ty-needle')?.getBoundingClientRect(); return r && [r.x | 0, r.y | 0, document.querySelector('.ty-needle').hasAttribute('data-aimed')] })); await l.p.keyboard.press('Escape'); await l.up(); await wait(900) }
    await l.end(); process.exit(0) }
  if (s.hover) { const card = l.p.locator(`.t-hand [data-thing]`).first(), b = await card.boundingBox(), W = size === 'phone' ? 390 : 1728, H = size === 'phone' ? 844 : 934
    await l.drag([b.x + b.width / 2, b.y + b.height / 2], [W * .5, H * .62], { drop: false }); await wait(900); await l.shot(n + '-1')
    const at = await l.p.evaluate(() => [...document.querySelectorAll('.ty-leaves, .mx-spent')].map((e) => { const r = e.getBoundingClientRect(); return [e.dataset.say, r.x | 0, r.y | 0, r.width | 0, r.height | 0] })); console.log(JSON.stringify(at)); await l.end(); process.exit(0) }
  if (s.pre) { await l.p.locator(`button:has-text("${s.pre}")`).first().click(); await wait(2500) }
  if (how === 'film') await l.film(n, () => s.click ? l.p.locator(`button:has-text("${s.click}")`).first().click() : press(s.move), s.ms, 5, 100)
  else { await press(s.move); await wait(s.ms) }
  await l.shot(n + '-1')
} catch (e) { console.log(n, String(e).slice(0, 500)); await l.shot(n + '-x').catch(() => {}) }
await l.end()
