// join.mjs: what the board would have to tell her, beside the one line that names her. Each is a line of ../board as it is and as she would like it; build.mjs makes a page with them.
export const JOIN = { 'scene.js': [
  // how full each part of her sides is, and how many of her twelve lights burn, when the rules say so (me.load and me.lights)
  ["run: 0, sunk: false } }\n", "run: 0, sunk: false, ...(b.load && { load: b.load }), ...(b.lights != null && { lights: b.lights }) } }\n"],
  // her voice
  ["import { hear } from '../pieces/sound.js'", "import { hear } from '../organ/her.js'"],
  // a hush before the first gun, and what lands lands with its own gun
  ['const does = (span) =>', 'const does = (span, lead = 0) =>'], ['void wait(d.f * span).then', 'void wait(lead + d.f * span).then'],
  ["const right = wrap(face(a.face) - p.at0.turn) > 0\n        go(p, 'fire', { side: right ? 'right' : 'left', cells: Math.max(1, ...a.lines.map((l) => l.cells.length)) }, 4.6)\n        does(2.05); await wait(2.4)",
    "const right = wrap(face(a.face) - p.at0.turn) > 0, lead = 0.8, span = 0.4 + 0.22 * a.lines.length\n        go(p, 'fire', { side: right ? 'right' : 'left', lead, span, lines: a.lines.map((l) => ({ from: flat(l.from), to: flat(l.cells.at(-1) ?? l.from) })) }, lead + span + 2.41)\n        does(span, lead); await wait(lead + span + 1.3)"],
  // a hit that costs lights puts them out where it landed
  ["        else if (!q.act && q.kind !== 'her' &&", "        else if (q.kind === 'her') { if (d.dmg) void play(q, 'hit', { at: flat(d.cell), lights: d.lights ?? d.dmg }) }\n        else if (!q.act &&"],
] }
/** the colour of a warning on this ice and on her: a cold red, as far from her gold as a red can go */
export const COLD = '#ff2d62'
const LINE = "p.poly(sc.poly(c, 0.94), harm, (i <= end ? 0.3 : 0.1) * k, on ? sc.UP : 0.4)"
export const warning = (way = 'both') => [
  ...(way === 'cold' || way === 'both' ? [["HARM = '#ff6673'", `HARM = '${COLD}'`]] : []),
  ...(way === 'hatch' || way === 'both' ? [["import { makeScene } from './scene.js'", "import { makeScene } from './scene.js'\nimport { hatch } from '../organ/warn.js'"], [LINE, `${LINE}; if (on && !s.mine) hatch(p, sc.poly(c, 0.94), harm, (i <= end ? 0.95 : 0.4) * k, sc.UP + 0.2)`]] : []),
]
