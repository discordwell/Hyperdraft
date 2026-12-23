export type Act = 'blue' | 'sparks' | 'bottom'
// Each depth's water as a fight paints it, top to foot, and the ground the figures stand on (the packet's table "Each
// place"; art/packet.test.ts holds the table to what the places paint).
export const water = {
  blue: { high: '#5ea879', mid: '#388568', low: '#215642', ground: '#c4c5b0', fog: '#659273' },
  sparks: { high: '#4e426d', mid: '#43365c', low: '#3e3556', ground: '#54395e', fog: '#48395d' },
  bottom: { high: '#8876aa', mid: '#b492bc', low: '#b9a6d5', ground: '#d4cedb', fog: '#a39fad' },
}
/** The Bottom's water in a card's window: greener at the top than a fight's. */
export const cardWater = { high: '#697f78', mid: '#98a8a0', low: '#b9b3c2' }
export const p = {
  light: '#b8e05a', glow: '#cfef8c', core: '#e8f7b8', mat: '#9cc83c', moss: '#6e9a2a', deep: '#1f4a3a',
  ink: '#1b4135', paper: '#f6f8e2', leaf: '#d2f878', drift: '#ddd3f1', heat: '#f1e769', foam: '#fcfff5',
  rose: '#996b89', wine: '#733d6e', cloak: '#80405b', pink: '#e1bacc', iris: '#d4cb59', pupil: '#221b31',
  pearl: '#ede4e9', opal: '#c7b5cf', red: '#cd283c', lilac: '#bdb6c6', plum: '#504259', dusk: '#80778e',
  grouper: '#778a80', scale: '#425a56', belly: '#dfdfd3', cream: '#ede6c7', lemon: '#e5d53d',
  hunt: '#9bdaca', boss: '#e8a8e7',
  shark: '#7d8987', whale: '#616c77', lure: '#ec8cd9', glass: '#87cba9'
}
/** Maren's own, as the title has them (title.ts `meet`): her back, her belly, her freckles, her cups' rings and wells, and the gold of her eyes. */
export const hers = { back: '#a4608a', pale: '#d59db6', deep: '#5c2a53', ring: '#f0cbd6', well: '#7a3f6c', gold: '#f8cf55', amber: '#bd7d2a', shine: '#ffeaa0' }
export function sequence(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export const outline = { blue: p.ink, sparks: '#561873', bottom: '#393f4b' }
