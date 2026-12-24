// acts.mjs <scene> <desk|phone> <tag>   lays a scene and does what stands in it, a picture after each deed (and a film where `film` stands)
import { lab, wait } from './lab.mjs'
const API = 'http://127.0.0.1:8997', [name, size = 'desk', tag = 'now'] = process.argv.slice(2), F = (n, c) => Array(n).fill(c)
const G = ['golgari_midrange_netdeck', 'jeskai_control_netdeck'], me = (board, hand, more = {}) => ({ board, hand, library: F(9, 'Forest'), ...more }), foe = (board, more = {}) => ({ board, library: F(9, 'Island'), ...more })
const SCENES = {
  cub: { lay: { you: me(['Swamp', 'Swamp', 'Forest', 'Forest', 'Wastewood Verge', 'Llanowar Elves'], ['Badgermole Cub', 'Shock', 'Swamp']), foe: foe(['Marang River Regent', 'Llanowar Elves', ...F(3, 'Island')]), decks: G }, acts: [['move', /Cast Badgermole Cub/], ['shot'], ['tap', '.ty-land[data-can=spot]', 1], ['shot'], ['tap', '.ty-land[data-can=spot]', 2], ['shot']] },
  triumph: { lay: { you: me(['Swamp', 'Swamp', 'Swamp', 'Badgermole Cub'], ['Bitter Triumph', 'Shock', 'Forest', 'Badgermole Cub', 'Llanowar Elves']), foe: foe(['Marang River Regent', 'Badgermole Cub', ...F(3, 'Island')]), decks: G }, acts: [['shot'], ['play', 'Bitter Triumph', '.ty-fig[data-can=spot]'], ['shot']] },
  annex: { lay: { you: me([...F(6, 'Swamp'), 'Badgermole Cub'], ['Unholy Annex', 'Shock', 'Forest']), foe: foe(['Marang River Regent', 'Badgermole Cub', ...F(3, 'Island')]), decks: G }, acts: [['shot'], ['play', 'Unholy Annex', null], ['shot']] },
  rhythm: { lay: { you: me([...F(8, 'Forest'), ...F(3, 'Llanowar Elves'), 'Badgermole Cub', 'Ouroboroid'], ["Nature's Rhythm", 'Island'], { library: ['Craterhoof Behemoth', 'Badgermole Cub', ...F(9, 'Island')] }), foe: foe(['Badgermole Cub', 'Llanowar Elves', ...F(4, 'Forest')]), decks: G }, acts: [['play', "Nature's Rhythm", null], ['shot']] },
  two: { lay: { you: me([...F(4, 'Forest'), 'Llanowar Elves', 'Badgermole Cub', 'Llanowar Elves', 'Badgermole Cub', 'Llanowar Elves'], ['Shock']), foe: foe(['Marang River Regent', 'Badgermole Cub', 'Llanowar Elves', 'Badgermole Cub', 'Llanowar Elves', ...F(4, 'Island')]), decks: G }, acts: [['shot']] },
}
SCENES.small = { ...SCENES.rhythm, acts: [['shot'], ['play', "Nature's Rhythm", null], ['shot'], ['tap', '.t-choice-one', 8], ['wait', 2500], ['shot'], ['say', () => [...document.querySelectorAll('.t-choice-one .ty-name, .ty-also em')].map((e) => [e.textContent, getComputedStyle(e).fontSize])]] }
SCENES.doors = { at: { path: '~/lab/critic13/ids/8e8c1b66505942d8.json', n: 58 }, acts: [['tapcard', 'Annex'], ['shot'], ['tapat', 195, 380], ['shot']] }
SCENES.rhythm.acts = [['play', "Nature's Rhythm", null], ['shot'], ['tap', '.t-choice-one', 8], ['wait', 2500], ['shot'], ['film', 'button.t-choice-one, .ty-offer .t-choice-one']]
const NINE = ['Llanowar Elves', 'Badgermole Cub', 'Deep-Cavern Bat', 'Demon Wall', 'Llanowar Elves', 'Badgermole Cub', 'Ouroboroid', 'Sentinel of the Nameless City', 'Llanowar Elves', 'Qarsi Revenant']
SCENES.triumph9 = { lay: { ...SCENES.triumph.lay, you: me([...F(5, 'Swamp'), ...NINE], ['Bitter Triumph', 'Shock', 'Forest', 'Badgermole Cub', 'Llanowar Elves']) }, acts: SCENES.triumph.acts }
SCENES.annex9 = { lay: { ...SCENES.annex.lay, you: me([...F(6, 'Swamp'), ...NINE], ['Unholy Annex', 'Shock', 'Forest']) }, acts: [['play', 'Unholy Annex', null], ['shot'], ['tap', '.t-choice-one', 0], ['wait', 3000], ['shot']] }
SCENES.rhythm9 = { lay: { ...SCENES.rhythm.lay, you: me([...F(8, 'Forest'), ...NINE], ["Nature's Rhythm", 'Island'], { library: ['Craterhoof Behemoth', 'Badgermole Cub', ...F(9, 'Island')] }) }, acts: [['play', "Nature's Rhythm", null], ['shot'], ['tap', '.t-choice-one', 8], ['wait', 300], ['tap', '.t-choice-one', 8], ['wait', 4000], ['shot']] }
SCENES.two9 = { at: { path: '~/lab/critic13/ids/8e8c1b66505942d8.json', n: 58 }, acts: [['tapcard', 'Annex'], ['shot']] }
SCENES.warp = { lay: { you: me([...F(5, 'Mountain')], ['Nova Hellkite', 'Shock']), foe: foe(['Llanowar Elves', ...F(3, 'Island')]), decks: ['mono_red_netdeck', G[1]] }, acts: [['tap', '.t-hand [data-thing]', 0], ['tap', '.mx-use', 0], ['wait', 900], ['shot'], ['tap', '.mx-use', 0], ['wait', 3000], ['shot']] }
SCENES.warp3 = { ...SCENES.warp, lay: { ...SCENES.warp.lay, you: me([...F(3, 'Mountain')], ['Nova Hellkite', 'Shock']) }, acts: [['tap', '.t-hand [data-thing]', 0], ['tapat', 200, 460], ['shot'], ['tapat', 200, 460], ['wait', 2500], ['shot']] }
const s = SCENES[name] ?? { at: { path: `~/lab/critic13/ids/${name.split(':')[0]}.json`, n: +name.split(':')[1] }, acts: [['shot']] }, post = (u, b) => fetch(API + u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) })
const id = await post(s.at ? '/api/at' : '/api/lay', s.at ?? s.lay).then((r) => r.json()).then((r) => { if (s.at) console.log(JSON.stringify(r)); return r.id ?? r }), l = await lab(size, { storage: { 'hyperdraft:table:intro': '["draft","mtg"]' } }), n = `${tag}-${name.replace(':', '-')}-${size}`
const card = async (what) => { const all = await l.p.locator('.t-hand [data-thing]').all(); for (const c of all) if ((await c.getAttribute('aria-label')) === what) return c; throw new Error('not in the hand: ' + what) }
let i = 0
try {
  await l.go('/play/' + id, 9000)
  for (const [act, a, b] of s.acts) {
    if (act === 'shot') await l.shot(`${n}-${i++}`)
    if (act === 'move') { const now = await (await fetch(`${API}/api/table/${id}?since=0`)).json(), m = now.moves.find((x) => a.test(x.label)); console.log('->', m?.label ?? now.moves.map((x) => x.label))
      await l.p.route('**/move', async (r) => { const b = JSON.parse(r.request().postData()); b.move = m.id; await r.continue({ postData: JSON.stringify(b) }) }, { times: 1 }); await l.p.locator('button:has-text("End turn")').first().click(); await wait(3000) }
    if (act === 'tap') { await l.tap(await l.at(a, b ?? 0)); await wait(700) }
    if (act === 'tapcard') { const r = await l.p.locator(`.t-hand [data-thing][aria-label*=${a}]`).first().boundingBox(); await l.tap([r.x + r.width / 2, r.y + 50]); await wait(1300) }
    if (act === 'tapat') { await l.tap([a, b]); await wait(1200) }
    if (act === 'wait') await wait(a)
    if (act === 'film') await l.film(n, async () => { const t = await l.at(a, 0); await l.tap(t); await wait(300); await l.tap(t) }, 5000, 5, 60)
    if (act === 'play') { const c = a ? await card(a) : l.p.locator('.t-hand [data-thing][aria-label*=Annex]').first(), r = await c.boundingBox(), W = l.p.viewportSize(); const from = [r.x + r.width / 2, r.y + Math.min(r.height / 2, 60)]
      await l.drag(from, b ? await l.at('.ty-fig', 1) : [W.width / 2, W.height * .55]); await wait(1500) }
    if (act === 'say') console.log(JSON.stringify(await l.p.evaluate(a)))
  }
} catch (e) { console.log(n, String(e).slice(0, 400)); await l.shot(n + '-x').catch(() => {}) }
await l.end()
