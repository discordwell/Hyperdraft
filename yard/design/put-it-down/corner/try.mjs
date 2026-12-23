import { start, legal, step, wayOut, toRug, LANDS } from './rules.mjs'
for (let l = 0; l < LANDS.length; l++) console.log('land', l, 'way out', wayOut(start({ land: l })))
let n = 0, t = performance.now(), won = {}, turns = 0
for (let seed = 1; seed <= 200; seed++) for (const fight of ['first', 'hard', 'boss']) {
  let s = start({ seed, fight, deck: ['plain', 'swing', 'talk', 'chairs'][seed % 4] }), r = seed
  while (!s.over) { const L = legal(s); r = (r * 1103515245 + 12345) & 0x7fffffff; s = step(s, L[(r >> 8) % L.length].key).state; n++ }
  won[fight + ' ' + s.over] = (won[fight + ' ' + s.over] ?? 0) + 1; turns += s.turn
}
console.log(won, n, 'steps', Math.round(n / (performance.now() - t) * 1000), '/s', turns / 600)
