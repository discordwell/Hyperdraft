// Things that stand somewhere by themselves and belong to somebody: the garden gnome, who can also be on the lawn without her, and the
// Serial Founder's money, of which there is less every morning.
import { part, up } from './strivers.js'; import { slab } from './things.js'; import { GNOME, gnome } from './strivers-5.js'; import { add, norm } from './math.js'
const turned = (a) => [Math.cos(a), 0, Math.sin(a)], front = (a) => [-Math.sin(a), 0, Math.cos(a)]
// a bundle of notes in its paper band, and one note alone on the floor
const bundle = (f, n, x, y, z, a = 0) => { const U = turned(a), F = front(a); slab(f, part(f, 'notes' + n, n % 3 === 1 ? 'noteB' : 'note', { line: 0.4 }), [x, y + 2.6, z], U, up, F, 13, 5, 7); slab(f, part(f, 'band' + n, 'band', { noLine: true }), [x, y + 2.6, z], U, up, F, 3.4, 5.4, 7.5) }
const note = (f, n, x, z, a, lift = 0) => { const U = turned(a), F = front(a), Y = norm([lift, 1, 0.1]); slab(f, part(f, 'one' + n, n % 2 ? 'noteB' : 'note', { line: 0.4 }), [x, 0.7 + Math.abs(lift) * 2, z], U, Y, F, 12, 0.9, 6.4); slab(f, part(f, 'mark' + n, 'band', { noLine: true }), [x, 1.3 + Math.abs(lift) * 2, z], U, Y, F, 3, 0.5, 3) }
// how many bundles lie in each layer, from the floor up: large, half
const HEAPS = { 3: [[-28, -14, 0, 14, 28], [-21, -7, 7, 21], [-20, -6, 8, 20], [-13, 0, 13], [-7, 7], [0]], 2: [[-15, -1, 13], [-8, 7]] }

const TREE = [10, 21, 40, 66, 100, 146, 206, 280, 366]
const TINY = { C: ['111', '100', '100', '100', '111'], A: ['010', '101', '111', '101', '101'], R: ['110', '101', '110', '101', '101'], E: ['111', '100', '110', '100', '111'], F: ['111', '100', '110', '100', '100'], U: ['101', '101', '101', '101', '111'], L: ['100', '100', '100', '100', '111'] }

/** `w`, `h`: the sheet at zoom 1, the feet of the thing in its middle, `feet` down. */
export const THINGS = {
  gnome: { w: 40, h: 60, feet: 54, colours: GNOME, draw(f, { t = 0, writes = true }) { gnome(f, [0, 0, 0], { size: 1.16, writes, k: writes && t % 4 > 2.6 ? Math.floor(t * 7) % 2 : 0 }) } },
  /** `left`: 3 a large pile, 2 half of it, 1 a few notes, 0 only the paper bands they came in. */
  money: { w: 84, h: 52, feet: 44, colours: { note: '#a8c48c', noteB: '#94b478', band: '#f4ecd8' }, draw(f, { left = 3 }) {
    let n = 0
    for (const [y, row] of (HEAPS[left] ?? []).entries()) for (const x of row) { bundle(f, n, x + ((n * 7) % 5 - 2) * 0.5, y * 5.2, (n % 2) * 1.6 - y * 0.8, ((n * 5) % 7 - 3) * 0.06); n++ }
    if (left === 3) for (const [x, z, a] of [[-37, 9, 0.5], [36, 11, -0.4], [4, 13, 0.15]]) note(f, n++, x, z, a)
    if (left === 2) for (const [x, z, a] of [[-27, 8, 0.4], [27, 9, -0.3]]) note(f, n++, x, z, a)
    if (left === 1) { bundle(f, n++, 2, 0, -2, 0.1); for (const [x, z, a, l] of [[-15, 6, 0.4, 0.5], [17, 7, -0.5, -0.4]]) note(f, n++, x, z, a, l) }
    if (left === 0) for (const [x, z, a] of [[-9, 6, 0.5], [8, 2, -0.3]]) for (const s of [-1, 1]) slab(f, part(f, 'loose band' + n++, 'band', { line: 0.4 }), [x + s * 2, 1.4, z], turned(a), up, front(a), 1.4, 2.4, 5)
  } },
  // How high it is at each of the nine stops, in units a person is 95 of: a hand, a chair, a man, the ceiling, and from there on through it.
  /** `grown`: 0 a seedling to 8, always in the same small pot, with the same label. The same tree each time: what is there stays and gets longer and thicker. */
  tree: { sheet: ({ grown = 0 }) => { const h = TREE[grown] ?? TREE[0]; return { w: Math.ceil(Math.max(48, h * 1.06)), h: Math.ceil(h * 1.14 + 28), feet: Math.ceil(h * 1.14 + 18) } }, colours: { pot: '#b06a4a', rim: '#c47c58', soil: '#4a3a30', bark: '#7a5c44', barkB: '#8c6c50', leaf: '#6f9a58', leafB: '#86b06a', leafC: '#557e48', label: '#f4ecd8', string: '#d8cdb4', ink: '#3a3438' }, draw(f, { grown = 0 }) {
    const h = TREE[grown] ?? TREE[0], g = Math.max(0, Math.min(8, grown)), thick = 0.5 + h * 0.024, base = 11.4, X1 = [1, 0, 0], top = base + h - 10
const ring = ([y, w]) => ({ c: [0, y, 0], X: X1, Z: [0, 0, 1], w, f: w, b: w, e: 2 }), pots = (name, m, l, o) => f.loft(part(f, name, m, o), l.map(ring), 18)
    pots('pot', 'pot', [[0, 5], [0.4, 5.6], [9, 7.6]]); pots('rim', 'rim', [[8.6, 8.2], [8.8, 8.8], [11.4, 9], [11.6, 8.4]]); pots('soil', 'soil', [[11.4, 7.6], [12, 7]], { noLine: true })
    // Where the stem is at a height, 0 to 1: it leans a little, first one way and then the other.
    const at = (u) => [Math.sin(u * 4.4) * h * 0.035 * (1 - u * 0.3), base + (top - base) * u, 0], tip = (p, a, l, z = 0) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l, p[2] + z]
    // What presses against the pot from the inside once it is far too large for it.
    if (g > 3) for (const [i, a] of [[0, 2.7], [1, 0.4], [2, 1.7]]) f.tube(part(f, 'root' + i, 'barkB'), [[[Math.cos(a) * thick, 12, 1], thick * 0.42], [[Math.cos(a) * (6 + thick), 11.6, 5], thick * 0.36], [[Math.cos(a) * (8.6 + thick * 0.5), 4 - g * 0.3, 6.4], thick * 0.16]], [0, 0, 1], { cols: 8 })
    f.tube(part(f, 'stem', 'bark'), [0, 0.12, 0.3, 0.5, 0.7, 0.88, 1].map((u) => [at(u), Math.max(0.42, thick * (1 - u * 0.86) * (u === 0 ? 1.35 : 1))]), [0, 0, 1], { cols: 10 })
    let n = 0
    const leaf = (p, a, l) => { const U = [Math.cos(a), Math.sin(a), 0.2], Y = [-Math.sin(a), Math.cos(a), 0.3]; f.loft(part(f, 'leaf' + n, ['leaf', 'leafB', 'leafC'][n++ % 3], { line: 0.5 }), [[0, 0.2], [0.35, 1], [0.7, 0.8], [1, 0.1]].map(([u, w]) => ({ c: tip(p, a, l * u, 1), X: norm(Y), Z: [0, 0, 1], w: l * 0.3 * w, f: 0.5, b: 0.5, e: 2 })), 8) }
    const crown = (p, r) => f.tube(part(f, 'crown' + n, ['leaf', 'leafC', 'leafB'][n++ % 3]), [[[p[0], p[1] - r * 0.72, p[2]], r * 0.5], [[p[0] + r * 0.1, p[1] - r * 0.3, p[2]], r * 0.96], [[p[0], p[1] + r * 0.2, p[2]], r], [[p[0] - r * 0.12, p[1] + r * 0.62, p[2]], r * 0.6], [[p[0], p[1] + r * 0.8, p[2]], r * 0.2]], [0, 0, 1], { cols: 12 })
    if (g < 2) for (const [u, a] of [[1, 0.6], [1, 2.5], ...(g > 0 ? [[0.55, 0.2], [0.42, 2.9], [0.78, 2.7]] : [])]) leaf(at(u), a, 7.4 + g * 1.6)
    else for (let i = 0; i < 4 + g * 2; i++) {
      const u = 0.36 + 0.6 * (i / (3 + g * 2)), side = i % 2 ? 1 : -1, a = Math.PI / 2 - side * (1.12 - u * 0.5 + ((i * 7) % 5) * 0.05), l = h * (0.42 - u * 0.27) * (0.86 + ((i * 3) % 4) * 0.08), p = at(u), q = tip(p, a, l, (i % 3) * 3 - 2)
      f.tube(part(f, 'branch' + i, i % 3 ? 'bark' : 'barkB'), [[p, Math.max(0.4, thick * (1 - u * 0.8) * 0.5)], [tip(p, a - side * 0.12, l * 0.5), Math.max(0.36, thick * 0.26)], [q, 0.35]], [0, 0, 1], { cols: 6 })
      if (g < 4) for (const [d, o] of [[1, 0], [0.62, side * 0.8], [0.8, -side * 0.7]]) leaf(tip(p, a, l * d), a + o, 5.4 + g)
      else { crown(q, h * 0.062 + l * 0.1); crown(tip(p, a + side * 0.16, l * 0.66, 3), h * 0.05 + l * 0.07) }
    }
    if (g > 3) for (const [u, k] of [[0.52, 0.06], [0.66, 0.085], [0.8, 0.09], [0.93, 0.085], [1, 0.065]]) crown(add(at(u), [((u * 100) % 7 - 3) * h * 0.006, 0, -thick - 2]), h * k)
    // The label: on a string round the stem for as long as it can be, it hangs over the rim, and it never gets any larger.
    const s = [7.6 + Math.max(0, thick - 6), 13, 8.4], c = [s[0] + 2.6, 5.6, 9.6]; f.tube(part(f, 'string', 'string', { thick: 1.2 }), [[[thick * 0.7, 15, thick], 0.3], [s, 0.3], [[c[0], c[1] + 3.6, 9.8], 0.3]], [0, 0, 1], { cols: 5 }); slab(f, part(f, 'label', 'label', { tones: [-9, -8, 2] }), c, X1, up, [0, 0, 1], 17, 7.4, 0.8)
    f.after.push(() => { const r = f.r, x = Math.round(r.sx(c)), y = Math.round(r.sy(c)), z = r.sz(c) + 4; if (r.zoom < 1.7) for (let i = -5; i < 6; i++) i % 3 && r.stamp(x + i, y, z, f.code('ink', 2)); else { const w = 27; let o = -(w >> 1); for (const ch of 'CAREFUL') { TINY[ch].forEach((row, j) => [...row].forEach((on, k) => on === '1' && r.stamp(x + o + k, y - 2 + j, z, f.code('ink', 2)))); o += TINY[ch][0].length + 1 } } })
  } },
  /** `long`: 1 the sheet hangs from its stand, 2 it reaches the floor and lies in folds, 3 it has run away over the floor. Everybody has signed it. */
  letter: { sheet: ({ long = 1 }) => ({ w: long > 2 ? 236 : long > 1 ? 120 : 60, h: 92, feet: 80 }), colours: { page: '#f4ecd8', back: '#d8ccb0', wood: '#8a5c40', clip: '#8b9098', ink: '#4a4660', inkB: '#a8443c', string: '#c8b890', pen: '#2f4f8a' }, draw(f, { long = 1 }) {
    const X1 = [1, 0, 0], F1 = [0, 0, 1], rod = (n, m, a, b, r) => f.tube(part(f, n, m, { thick: 1.4 }), [[a, r], [b, r]], F1, { cols: 6 })
    for (const s of [-1, 1]) rod('leg' + s, 'wood', [s * 13, 0.6, -3], [s * 8, 70, -4], 1.1); rod('back leg', 'wood', [0, 0.6, -17], [0, 68, -6], 1); rod('bar', 'wood', [-13, 68, -3], [13, 68, -3], 1.3); slab(f, part(f, 'clip', 'clip'), [0, 67, -1], X1, up, F1, 8, 4, 3)
    const drop = long > 1 ? 66 : 47, bottom = 66 - drop, page = (n, c, U, Y, Z, w, h, m = 'page') => slab(f, part(f, n, m, { tones: [-9, -8, 2], noShadow: true }), c, U, Y, Z, w, h, 0.8)
    page('sheet', [0, 66 - drop / 2, 1], X1, up, F1, 19, drop)
    // Where it goes on the floor: each fold a little further, once there and once back, and then it is off.
    const floor = [], lie = (x0, x1, y, z, i) => { const c = [(x0 + x1) / 2, y, z]; floor.push([c, Math.abs(x1 - x0)]); slab(f, part(f, 'fold' + i, i % 2 ? 'back' : 'page', { tones: [-9, 0.3, 2] }), c, norm([1, i % 2 ? 0.03 : -0.03, 0]), norm([0, 1, 0.5]), norm([0, -0.5, 1]), Math.abs(x1 - x0), 0.9, 15) }
    if (long > 1) { lie(-8, 30, 1.2, 8, 0); lie(2, 30, 3.2, 9, 1); lie(2, long > 2 ? 26 : 44, 5, 10, 2) }
    if (long > 2) { [[24, 48, 3], [46, 72, 1.4], [70, 94, 1.2]].forEach(([a, b, y], i) => lie(a, b, y, 10 + (i % 2) * 3, 3 + i)); f.tube(part(f, 'curl', 'back'), [[[96, 4, 4], 3.6], [[96, 4, 19], 3.6]], up, { cols: 10 }) } else if (long > 1) f.tube(part(f, 'curl', 'back'), [[[45, 6.6, 3], 2.6], [[45, 6.6, 17], 2.6]], up, { cols: 10 })
    rod('string', 'string', [9, 67, 0], [17, 44, 3], 0.35); rod('pen', 'pen', [17, 44, 3], [18, 35, 4], 0.8)
    // The signatures: no two are alike, and one is in red.
    f.after.push(() => { const r = f.r, k = Math.max(1, Math.round(r.zoom)), sign = (x, y, z, w, n) => { let X = Math.round(r.sx([x, y, z])), Y = Math.round(r.sy([x, y, z])); for (let i = 0; i < w * k; i++) { const h = Math.round(Math.sin(i / k * (1.3 + (n * 7 % 5) * 0.3) + n) * k * 0.9); r.stamp(X + i, Y + h, r.sz([x, y, z]) + 5, f.code(n % 9 === 4 ? 'inkB' : 'ink', 2)) } }
      let n = 0; for (let y = 60; y > bottom + 3; y -= 4.6) { const two = (n * 5) % 3 > 0; sign(-8 + (n * 3) % 3, y, 1.6, two ? 6 + n % 3 : 9 + (n * 5) % 6, n); if (two) sign(1 + (n % 3), y - 0.6, 1.6, 5 + (n * 3) % 4, n + 5); n++ } })
  } },
  /** What comes up beside whoever is watered: no pot, no label. `grown`: 1 a hand high, 2 to the knee and over it, 3 to the chest, 4 higher than somebody who stands. */
  sprout: { sheet: ({ grown = 1 }) => ({ w: 40 + grown * 12, h: [32, 32, 66, 108, 154][grown] ?? 154, feet: [26, 26, 60, 102, 148][grown] ?? 148 }), colours: { soil: '#5a4638', stem: '#7a9a4c', stemB: '#69883f', leaf: '#8ab45a', leafB: '#6f9a48', leafC: '#a2c46c', vein: '#567a38' }, draw(f, { grown = 1 }) {
    const g = Math.max(1, Math.min(4, grown)), h = [0, 13, 42, 80, 122][g], at = (u) => [Math.sin(u * 5.2) * h * 0.045, 1.5 + h * u, 0], Z = [0, 0, 1]
    f.tube(part(f, 'soil', 'soil'), [[[-6 - g, 0.8, 1], 1.4], [[0, 1.8, 1], 2.6 + g * 0.4], [[6 + g, 0.8, 1], 1.4]], up, { cols: 10 })
    f.tube(part(f, 'stem', 'stem'), [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => [at(u), Math.max(0.6, (0.7 + g * 0.55) * (1 - u * 0.7))]), Z, { cols: 8 })
    // Leaves like a hand of cards, larger from below up to the middle, each with its rib.
    const n = [0, 2, 5, 8, 11][g]
    for (let i = 0; i < n; i++) {
      const u = g === 1 ? 1 : 0.16 + (0.84 * i) / (n - 1), side = i % 2 ? 1 : -1, l = g === 1 ? 9 : (8 + g * 4.4) * (1.1 - Math.abs(u - 0.45) * 0.8), a = Math.PI / 2 - side * (1.32 - u * 0.62), p = at(Math.min(1, u)), U = [Math.cos(a), Math.sin(a), 0], Y = norm([-Math.sin(a), Math.cos(a), 0.4]), q = (k, z = 1.4) => [p[0] + U[0] * l * k, p[1] + U[1] * l * k - k * k * l * 0.26, z + (i % 3)]
      f.loft(part(f, 'leaf' + i, ['leaf', 'leafB', 'leafC'][i % 3], { line: 0.6 }), [[0.08, 0.2], [0.34, 0.9], [0.6, 1], [0.84, 0.6], [1, 0.08]].map(([k, w]) => ({ c: q(k), X: Y, Z, w: l * 0.34 * w, f: 0.6, b: 0.6, e: 2 })), 10)
      f.tube(part(f, 'rib' + i, 'vein', { noLine: true }), [[q(0.1, 2.4), 0.3], [q(0.5, 2.4), 0.3], [q(0.86, 2.4), 0.22]], Z, { cols: 4 })
    }
    if (g > 2) for (const [u, s] of [[0.52, 1], [0.86, -1]]) { const p = at(u); f.tube(part(f, 'runner' + u, 'stemB', { noLine: true }), [[p, 0.5], [[p[0] + s * 7, p[1] + 5, 2], 0.5], [[p[0] + s * 10, p[1] + 1, 2], 0.45], [[p[0] + s * 8, p[1] - 1.4, 2], 0.4]], Z, { cols: 5 }) }
  } },
  /** What the Worried Builder is building: a narrow scaffold of new wood, one storey more each time everything grows. `high`: 0 only its four pegs, the string and the first planks, to 5, which is higher than the room. */
  storeys: { sheet: ({ high = 0 }) => ({ w: 78, h: 44 + high * 31 + (high ? 22 : 0), feet: 34 + high * 31 + (high ? 22 : 0) }), colours: { pole: '#d8ab68', poleB: '#b88a4c', plank: '#ecc88c', plankB: '#d2a864', string: '#efe6d0', peg: '#8a6238', iron: '#7c828c', bucket: '#8a929c', cloth: '#cf5a3c' }, draw(f, { high = 0 }) {
    const n = Math.max(0, Math.min(5, high)), H = 31, F1 = [0, 0, 1], X1 = [1, 0, 0], W = 19, rod = (k, m, a, b, r = 1.1, o) => f.tube(part(f, k, m, o), [[a, r], [b, r]], Math.abs(a[1] - b[1]) > Math.abs(a[0] - b[0]) ? F1 : up, { cols: 6 })
    if (n === 0) { for (const [x, z] of [[-W, 4], [W, 4], [-W + 4, -8], [W + 4, -8]]) rod('peg' + x + z, 'peg', [x, 0, z], [x, 8, z], 1); rod('string', 'string', [-W, 6.4, 4], [W, 6.4, 4], 0.35); rod('string back', 'string', [-W + 4, 6.4, -8], [W + 4, 6.4, -8], 0.35); rod('string side', 'string', [W, 6.4, 4], [W + 4, 6.4, -8], 0.35); for (const [i, x] of [[0, -4], [1, 3]]) slab(f, part(f, 'lies' + i, i ? 'plank' : 'plankB'), [x, 1 + i * 2, 9], norm([1, i ? 0.05 : -0.03, 0]), up, F1, 34, 1.8, 5); return }
    for (const z of [-7, 5]) for (const s of [-1, 1]) for (let i = 0; i < n; i++) rod('pole' + z + s + i, z < 0 ? 'poleB' : 'pole', [s * (W + (i % 2 ? 0.8 : 0)), i * H, z], [s * (W + (i % 2 ? 0.8 : 0)), (i + 1) * H + (i === n - 1 ? 15 + (s + z) % 5 : 3), z], z < 0 ? 1 : 1.3)
    for (let i = 0; i < n; i++) {
      const y = (i + 1) * H, a = i % 2 ? 1 : -1
      slab(f, part(f, 'floor' + i, 'plank'), [(i % 3 - 1) * 1.6, y, -1], norm([1, a * 0.012, 0]), up, F1, W * 2 + 9, 2.4, 15); rod('beam' + i, 'poleB', [-W - 3, y - 2.6, 5.4], [W + 3, y - 2.6, 5.4], 1); rod('brace' + i, 'pole', [-a * W, i * H + 3, 5.8], [a * W, y - 4, 5.8], 0.8)
      for (const s of [-1, 1]) f.tube(part(f, 'knot' + i + s, 'iron', { noLine: true }), [[[s * W, y - 4, 6.4], 1.7], [[s * W, y - 1, 6.4], 1.7]], F1, { cols: 6 })
    }
    // The ladder to the topmost floor, and what has been left up there.
    const from = [9, (n - 1) * H + (n > 1 ? 1.4 : 0), 8.4], to = [15, n * H + 10, 7.4]; for (const s of [-1, 1]) rod('rail' + s, 'poleB', [from[0] + s * 3.4, from[1], from[2]], [to[0] + s * 3.4, to[1], to[2]], 0.7); for (let i = 1; i < 6; i++) rod('rung' + i, 'pole', [from[0] - 3.4 + i, from[1] + i * 6.6, 8.6], [from[0] + 3.4 + i, from[1] + i * 6.6, 8.6], 0.55)
    const y = n * H + 1.4; f.tube(part(f, 'bucket', 'bucket'), [[[-9, y, 1], 3], [[-9, y + 6.4, 1], 3.9]], F1, { cols: 10 }); slab(f, part(f, 'next', 'plankB'), [-1, y + 1.2, 6], norm([1, 0.04, 0]), up, F1, 26, 1.6, 4); slab(f, part(f, 'rag', 'cloth'), [W + 5.4, n * H + 12, 5.4], X1, up, F1, 8, 5, 0.6)
  } },
}
