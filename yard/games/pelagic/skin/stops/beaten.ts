import type { Animal } from '../figures.ts'
import type { Goes } from '../goes.ts'
import type { Held } from '../profile.ts'
import type { Lid } from '../unknowns/kit.ts'

/** One that lies there: what it is and how, where that is not what every other does (fallen.ts `lies`). */
export type Body = {
  /** Whose figure, where it is not the hunter's own (roster.ts). */
  readonly id?: Animal
  /** How wide it is drawn, and how far its middle is from the page's, or over the ground. */
  readonly w?: number, readonly x?: number, readonly y?: number
  /** How much of it is in the ground, where `y` does not say how high it lies. */
  readonly deep?: number
  readonly angle?: number, readonly flip?: boolean
  /** The posture its figure holds (poses.ts). */
  readonly held?: Held
  readonly lid?: Lid | 'open'
  /** Its light is out: colours of its lamps, each with what is left of it; or all it wears, from the darkest to the brightest. */
  readonly out?: Readonly<Record<string,string>> | readonly [deep: string, bright: string]
}
/**
 * Who lies there, the hunter first. Beside a hard one: where Maren stands, from the middle of the page; where the breath of
 * one that only sleeps goes up; and which of the act's grounds it is, any number for another. `red`: the water over it has
 * its blood in it still.
 */
export type Beaten = {
  readonly who?: readonly Body[], readonly maren?: number, readonly breath?: readonly [x: number, y: number], readonly ground?: number, readonly red?: true
  /** Whether Maren has left an arm with it. */
  readonly arm?: true
}

/** Many of one kind, each at its own place: how far across, how high over the ground, and turned how far. */
const strewn = (one: Body, at: readonly (readonly [x: number, y: number, angle: number])[]): readonly Body[] => at.map(([x,y,angle]) => ({ ...one, x, y, angle }))
/** One of the six silver needles. */
const needle: Body = { w: 60, held: { n: 1 } }

/** What has blanched: all its colours gone, the ink of its outline left. */
const blanched = ['#39463f','#f4f5e6'] as const

/**
 * How one lies by the way it went (goes.ts), as it fell in the hunt: with its head to the left, where Maren was and is.
 * What is turned half round lies on its back with its head there.
 */
export const lain: Readonly<Record<Goes,Body>> = {
  over: { angle: 174, deep: .28 },
  slack: { flip: true, angle: -7, deep: .26, held: { sink: .7 }, out: blanched },
  apart: { flip: true, angle: -6, deep: .3, held: { sink: 1 } },
  folds: { angle: 176, deep: .12, held: { recoil: 1, leave: .8 } },
  sleeps: { flip: true, angle: -2, deep: .36, held: { sink: .4 } },
  up: { angle: 176, y: 270 },
  ploughs: { flip: true, angle: -8, deep: .28 },
  dims: { flip: true, angle: -6, deep: .24, held: { strike: .9 }, lid: 'open', out: ['#14101f','#8a86a4'] },
}

/**
 * How each hunter lies once it is beaten, by the key of its hunt (content/keys.ts `FIGHTS`). This is the one place where a
 * hunt says so: a hunter with no row lies as it went (`lain`), a boss across the page. Each lies with its head to the left
 * and Maren stands before it, as they stood in the hunt.
 */
export const beaten: Readonly<Record<string,Beaten>> = {
  // He came down in one long furrow, and his sword is in the sand.
  'boss-1': { who: [{ w: 1240, x: 90, y: 170, angle: -13, flip: true, lid: 'half' }] },
  // He came down in his own blood with his white gloves drawn in, and his pack goes round and round him in it.
  'boss-1b': { red: true, who: [{ w: 1080, x: 60, y: 178, angle: -6, flip: true, lid: 'half', held: { n: 1 } }, { id: 'silky', w: 300, x: 420, y: 440, angle: 10, flip: true, lid: 'open' }, { id: 'silky', w: 230, x: -520, y: 470, angle: -9, lid: 'open' }, { id: 'silky', w: 160, x: -360, y: 300, angle: 6, flip: true, lid: 'open' }] },
  // Her light is out.
  'boss-2': { who: [{ w: 820, x: 60, y: 226, angle: 13, flip: true, lid: 'open', out: ['#150c26','#8d7cb4'] }] },
  // She is curled round the arm Maren left her, asleep, and the yellow jelly drifts off. Whisk is out.
  'boss-2b': { arm: true, who: [{ w: 860, x: 92, y: 176, angle: 0, flip: true, held: { n: -1, turn: 1 } }, { id: 'egg_yolk', w: 170, x: 640, y: 420, angle: 14 }, { id: 'whisk', w: 150, x: -620, y: 372, angle: 12, lid: 'open' }] },
  // His fight ends the run: nobody comes back to where he lay.
  'boss-3': { who: [] },

  // Only this end of it lies here, its lights out; the rest goes on past the edge of the page, still lit.
  'a1-long': { who: [{ w: 430, x: -130, angle: 3, flip: true, deep: .5, out: { '#e8f7b8': '#9a90aa' } }, { w: 430, x: 250, angle: -4, flip: true, deep: .5, out: { '#e8f7b8': '#c2c0a8' } }, { w: 430, x: 630, angle: 4, flip: true, deep: .5 }, { w: 430, x: 1010, angle: -3, flip: true, deep: .5 }, { w: 430, x: 1390, angle: 4, flip: true, deep: .5 }] },
  // On its back: a shark turned over lies still.
  'a1-shark': { maren: -470, who: [{ w: 660, x: 60, angle: 172, deep: .3 }] },
  // The pack that came with it lies round it.
  'a1-biggest': { who: [{ w: 560, x: 40, angle: -5, flip: true, deep: .26, out: blanched }, { id: 'pack_squid', w: 210, x: 450, angle: 16, flip: true }, { id: 'pack_squid', w: 180, x: 620, angle: -12, flip: true }, { id: 'pack_squid', w: 190, x: -340, angle: -14, flip: true }], maren: -560, ground: 2 },
  // Its tail has come down.
  'a1-thresher': { who: [{ w: 800, x: 90, angle: 176, deep: .3, held: { sink: 1 } }], maren: -520 },
  // Only sleeping.
  'a1-humpback': { maren: -510, who: [{ w: 780, x: 90, angle: -1, flip: true, deep: .42, held: { sink: .5 } }], breath: [-130,215] },

  'a2-fangtooth': { who: [{ w: 460, x: 40, angle: 170, deep: .24 }] },
  // The red light under its eye is out, and its jaw has fallen open on the sand.
  'a2-red': { maren: -500, who: [{ w: 720, x: 60, angle: -2, flip: true, deep: .3, held: { strike: .9 }, out: { '#cd283c': '#5c2a3c', '#ff9d8c': '#7c4c5c', '#d2f878': '#5d6a56' } }] },
  // All its long arms gone slack.
  'a2-giant': { who: [{ w: 680, x: 130, angle: -3, flip: true, deep: .42, held: { sink: 1 }, out: blanched }], maren: -400 },
  // Its belly is empty, and who was in it is out.
  'a2-swallower': { maren: -440, who: [{ w: 580, x: 60, angle: -6, flip: true, deep: .2, held: { n: -4, sink: 1 } }, { id: 'lanternfish', w: 90, x: -290, y: 240, angle: 24, flip: true, lid: 'open' }, { id: 'krill', w: 70, x: -400, y: 300, angle: 18, flip: true, lid: 'open' }] },
  // The barrel it lived in lies by it, and somebody is asleep in there.
  'a2-phronima': { who: [{ w: 400, x: 0, angle: 200, deep: .16, held: { sink: 1 } }, { id: 'barrel', w: 260, x: 370, angle: -24, flip: true }], maren: -440 },

  // It comes with them, and it still has not eaten.
  'a3-unfed': { who: [{ w: 540, x: 60, angle: -4, flip: true, deep: .24, lid: 'half' }], maren: -400 },
  // On its back, its legs in the air, and those who came with it rolled up.
  'a3-spider': { maren: -520, who: [{ w: 560, x: 40, angle: 174, deep: .1, held: { recoil: 1 } }, { id: 'isopod', w: 120, x: -370, angle: 0, flip: true, held: { leave: .8 } }, { id: 'isopod', w: 110, x: 430, angle: 0, flip: true, held: { leave: .8 } }] },
  'a3-brisinga': { who: [{ w: 560, x: 60, angle: -6, flip: true, deep: .3, held: { sink: 1 } }] },
  // Out of breath, and asleep.
  'a3-goosebeak': { maren: -500, who: [{ w: 720, x: 80, angle: -5, flip: true, deep: .3, held: { n: 0 } }], breath: [-170,250] },
  // Its hat is down, and its four ribbons lie where they fell.
  'a3-phantom': { who: [{ w: 420, x: 60, angle: 0, flip: true, deep: .62, held: { sink: 1 }, out: ['#4a1f2b','#efbfb0'] }] },

  // What stood head up or head down in the water lies along the ground, the many each where it came down.
  'a1-barracudinas': { who: strewn(needle,[[60,58,-96],[250,74,-84],[-90,34,-88],[330,28,-97],[150,12,-91],[-10,-8,-84]]) },
  'a2-first-cold': { who: [{ flip: true, angle: -8, deep: .26, out: blanched }] },
  'a2-seal': { who: [{ w: 420, flip: true, angle: 62, y: 60 }] },
  'a2-cookies': { who: [{ angle: 192, deep: .2 }] },
  'a3-first-slime': { who: [{ flip: true, angle: 70, deep: .2 }] },
  'a3-first-shells': { who: [{ w: 380, angle: 238, y: 66, held: { leave: .8 } }] },
  'a3-first-frozen': { who: [{ w: 460, flip: true, angle: 46, y: 60, out: blanched }] },
}

/** The most one of them may be across. */
export const across = (hunt: string) => hunt.startsWith('boss-') ? 1100 : beaten[hunt]?.who ? 560 : 480
/** How wide one is drawn there, how high its middle is over the ground, and how much of the page it then takes from side to side; `long` by `high` is its drawing. */
export function laid({ w, y, deep = .16, angle = 14 }: Body, long: number, high: number, across: number) {
  const a = angle*Math.PI/180, [s,c] = [Math.abs(Math.sin(a)),Math.abs(Math.cos(a))], tall = s+high/long*c, wide = w ?? Math.min(across,Math.round(.62*across/tall))
  return { w: wide, up: y ?? Math.round(wide*tall*(.5-deep)), long: wide*(c+high/long*s) }
}
