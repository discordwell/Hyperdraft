// which deals bring the photographer to a full moment: node moments.mjs <deck> <foe> <from> <to>
import { cardGame } from '~/wt/yugioh/scripts/shelf/card-games.mjs'
const [, , deck, foe, from, to] = process.argv, server = 'http://127.0.0.1:8251'
const run = async (seed) => {
  const seen = []; let last = null
  const page = { addInitScript: async () => {}, addStyleTag: async () => {}, waitForSelector: async () => {}, waitForFunction: async () => {}, waitForTimeout: async () => {}, mouse: { move: async () => {} }, evaluate: async () => 1, locator: () => ({ screenshot: async () => Buffer.alloc(1000), first: () => ({}) }), screenshot: async () => Buffer.alloc(1000),
    goto: async (url) => { const id = url.split('/').pop(); const p = await (await fetch(`${server}/api/table/${id}?since=0`)).json(); last = p.steps.at(-1).board } }
  const got = await cardGame(new Proxy(page, { get: (t, k) => t[k] ?? (async () => null) }), { id: 'yugioh', recipe: { seed, decks: { deck, foe_deck: foe }, turns: [2, 3, 4, 5, 6, 7], pick: null }, server, all: true }).catch((e) => { console.log(String(e).slice(0, 200)); return [] })
  return got
}
const g = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => g(f, Math.min(ms ?? 0, 1), ...a)
const real = globalThis.fetch
for (let s = Number(from); s < Number(to); s++) {
  const looks = []
  globalThis.fetch = real
  const page = {}
  await (async () => {
    const boards = []
    const p2 = new Proxy({}, { get: (t, k) => k === 'goto' ? async (url) => { const id = url.split('/').pop(); const p = await (await real(`${server}/api/table/${id}?since=0`)).json(); boards.push([p.steps.at(-1).board, p.moves]) } : k === 'mouse' ? { move: async () => {} } : k === 'locator' ? () => ({ screenshot: async () => Buffer.alloc(1000) }) : k === 'then' ? undefined : async () => 1 })
    const got = await cardGame(p2, { id: 'yugioh', recipe: { seed: s, decks: { deck, foe_deck: foe }, turns: [2, 3, 4, 5, 6, 7] }, server, all: true }).catch((e) => { console.log(String(e).slice(0, 200)); return [] })
    got.forEach((g, i) => { const [b, m] = boards[i] ?? []; if (!b) return; const n = (x) => b[x].monsters.filter(Boolean).length, a = new Set(m.filter((o) => o.kind === 'answer').map((o) => o.source)).size
      looks.push([(b.moment?.asked === 'you' && b.moment.kind === 'attack' ? 4 : 0) + 2 * Math.min(3, n('you')) + 1.5 * Math.min(3, n('foe')) + a, `${deck}/${foe} seed ${s} ${g.name}: ${b.moment?.kind ?? '-'} you ${n('you')} foe ${n('foe')} answers ${a}`]) })
  })()
  looks.sort((a, b) => b[0] - a[0]); if (looks[0]) console.log(looks[0].join('  '))
}
