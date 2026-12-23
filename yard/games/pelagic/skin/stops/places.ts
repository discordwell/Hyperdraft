import type { Act } from '../palette.ts'
import { alive, hangs, moves, still, type Box, type Piece, type Way } from '../alive.ts'
import { actor, asleep, at, bubbles, faint, line, octopus, oval, p, path, stand, standHer, stroke, type At, type Laid } from '../unknowns/kit.ts'
import { rising } from '../story/water.ts'
import type { Den } from './rest.ts'
import { bowl, fan, hoop, lids } from './things.ts'

/** The two places every den has, each in its act's own colours: a great shell for a bed, and a yard to practise in. */
type Bed = { readonly shell: readonly [string, string], readonly shut: string, readonly rib: string, readonly soft: readonly [string, string], /** What lies on its back, behind her. */ readonly on?: string, /** What she has pulled up over her. */ cover(): string }
type Yard = { readonly hoops: readonly [string, string], readonly cord: string, /** What Bosun lifts, its middle at 0, 0. */ readonly lift: string }

const bed = { x: 520, y: 672, r: 330 }
/** What covers her in bed, from the side of the shell up to her chin, and its edge turned down. */
export const covered = 'M250 690C262 610 330 574 420 566C520 556 640 560 716 584C782 606 812 648 816 700Z'
export const turned = 'M262 640C300 560 380 540 470 536C570 530 670 536 730 566C780 590 806 616 812 650C760 612 690 596 600 590C480 584 350 590 262 640Z'

const maren = { x: 520, y: 470, w: 430 }
const tucked = { 0: { to: [[400,560],[330,600],[290,650]] }, 1: { to: [[430,600],[380,640],[350,690]] }, 2: { to: [[460,620],[440,660],[430,700]] }, 3: { to: [[560,620],[560,660],[560,700]] }, 6: { to: [[590,620],[620,660],[640,700]] }, 7: { to: [[540,620],[520,660],[500,700]] } } as const
const under = { to: [[610,600],[660,640],[690,700]] } as const, reaching = { to: [[650,520],[720,500],[760,458],[774,404]] } as const

/** How she breathes in bed, and what lies on her with it. */
const breathes = (tall: number, about: At, turn = 0): Way => ({ ms: 5300, ease: 'ease-in-out', about, steps: [{},{ at: .38, tall, turn },{ at: .46, tall, turn },{ at: .9 },{}] })
const across = (x: number, y: number, r: number, up: number, down: number): Box => [x-r,y-up,2*r,up+down]

/**
 * Maren in her bed with an arm out to the lamp, her eyes falling shut; or asleep in it, with no colour left in her; or, with
 * nothing to sleep off, wide awake on top of it, and it shut.
 */
export function sleeper(act: Act, { shell, shut, rib, soft, on = '', cover }: Bed, d: Den): readonly Piece[] {
  const front = still(at(bed.x,bed.y,bowl(bed.r,150,11,...shell,rib)),across(bed.x,bed.y,350,60,170))
  // Her fifth arm is a stump on the Bottom: there the next one does its work, and nothing the next one's.
  const arms = <T,>(long: T, other: T) => act === 'bottom' ? { 5: long } : { 4: long, 5: other }
  if (d.full) return [still(at(bed.x,bed.y+40,`<g transform="scale(1 -1)">${bowl(bed.r-4,150,11,shell[0],shut,rib)}</g>`),across(bed.x,bed.y,350,130,100)), front,
    alive(standHer(act,520,424,380,{ arms: { 0: { to: [[400,470],[340,520],[300,570],[322,604]] }, 1: { to: [[446,510],[410,550],[392,590],[420,614]] }, ...arms<Laid>({ to: [[630,460],[690,424],[716,366],[688,326]] },{ to: [[614,510],[650,550],[664,594],[694,606]], front: true }) } }),{ ways: [{ ms: 3700, back: true, ease: 'ease-in-out', about: [520,560], steps: [{ tall: .985 },{ tall: 1.018, turn: .8 }] }] })]
  const back = still(at(bed.x,bed.y+22,fan(350,11,...shell,rib)) + oval(bed.x,bed.y,318,52,line()) + oval(bed.x,bed.y-2,310,46,soft[0]) + oval(bed.x,bed.y-12,290,32,soft[1]) + on,across(bed.x,bed.y,390,410,70))
  const over = moves(cover(),[236,510,596,206],breathes(1.055,[530,700]))
  if (!d.asleep) return [back, alive(standHer(act,maren.x,maren.y,maren.w,{ arms: { ...tucked, ...arms<Laid>(reaching,under) } }),{ ms: 10600, blinks: 21000, from: 3000, dozes: true, ways: [breathes(1.02,[520,640],-.7)] }), over, front,
    ...rising((x,y,r) => bubbles([x,y,r]),[[676,402,9],[688,398,14]],{ up: 260, ms: 11800 }).map(b => ({ ...b, only: true as const }))]
  const x = maren.x-10, y = maren.y+44, lying = { angle: -10, arms: { ...tucked, ...arms<Laid>({ to: [[640,600],[700,640],[730,700]] },under) } } as const
  return [back, still(octopus(act,x,y,maren.w,lying) + faint(octopus(act,x,y,maren.w,{ ...lying, ink: '#f3e2ea' }),.42) + lids(x,y,maren.w,lying.angle),[120,200,760,560]), over, front, still(bubbles([700,372,16],[738,312,24],[728,240,32]),[680,200,90,200])]
}

const hoops = [[1210,300],[1420,318],[1630,302]] as const
/**
 * Whisk at his hoops: he hangs in the middle one, darts on through the last, lets the water carry him back through all three,
 * and comes up to the middle again. Each `[at, x]`, in ms and px from where he is drawn.
 */
const WHISK = 14900, runs = [[0,0],[2600,0],[3150,214],[5900,206],[6500,196],[10100,-196],[12300,-204],[12900,8],[13300,0],[WHISK,0]] as const
const reach = 145
const swims: Way = { ms: WHISK, from: 1100, ease: 'ease-in-out', steps: runs.map(([t,x],i) => ({ at: t/WHISK, x, y: i === 5 || i === 6 ? 7 : i === 4 ? 4 : 0, turn: i === 5 ? 3 : i === 3 ? -2 : 0 })) }
/** A hoop swings as his nose or his tail goes by it, and comes to rest. */
function swings(x: number, y: number): Way {
  const passes = runs.slice(1).flatMap(([t,to],i) => {
    const [t0,from] = runs[i]!, side = Math.sign(to-from), nose = x-1424-side*reach
    return Math.abs(to-from) > 60 && (nose-from)*(nose-to) < 0 ? [{ t: t0+(t-t0)*(nose-from)/(to-from), side, hard: Math.abs(to-from)/(t-t0) }] : []
  })
  const steps = passes.flatMap(({ t, side, hard },i) => { const room = Math.min(3000,(passes[i+1]?.t ?? WHISK)-t), far = Math.min(4.6,1.6+9*hard); return ([[0,0],[.12,-1],[.32,.62],[.54,-.34],[.76,.15],[.98,0]] as const).map(([k,a]) => ({ at: (t+k*room)/WHISK, turn: side*far*a })) })
  return { ms: WHISK, from: 1100, ease: 'ease-in-out', about: [x,y-130], steps: [{},...steps,{}] }
}
/** Bosun's press: up, held as it shakes, and down; and a breath before the next. */
const LIFT = 9700
const lifts = (up: number, turn: number, about: At): Way => ({ ms: LIFT, from: 3300, ease: 'ease-in-out', about, steps: [{ y: .5*up },{ at: .07, y: .55*up, turn: .3*turn },{ at: .16, y: -up, turn: -turn },{ at: .2, y: -.94*up, turn: -.7*turn },{ at: .24, y: -up, turn: -turn },{ at: .29, y: -.92*up, turn: -.6*turn },{ at: .42, y: .7*up, turn: .4*turn },{ at: .55, y: .45*up },{ at: .63, y: -.9*up, turn: -.8*turn },{ at: .67, y: -up, turn: -turn },{ at: .78, y: .6*up, turn: .3*turn },{ y: .5*up }] })

/** Whisk goes through the hoops and Bosun lifts; or, with Maren asleep, so are they. */
export function practice(act: Act, { hoops: colors, cord, lift }: Yard, d: Den): readonly Piece[] {
  const half = (near: boolean) => hoops.map(([x,y]) => moves((near ? '' : stroke(`M${x} ${y-104}V${y-130}`,line(),12) + stroke(`M${x} ${y-104}V${y-130}`,cord,6)) + hoop(x,y,42,98,near,colors),[x-64,y-140,128,262],swings(x,y)))
  const through = [1424,318,290] as const, down = [1320,742,400] as const
  if (d.asleep) return [...half(false), still(actor('whisk',act,...through) + asleep('whisk',act,...through,'#efe9cf')), ...half(true), still(at(1560,792,lift) + actor('bosun',act,...down) + asleep('bosun',act,...down,'#8a9b92'))]
  const puffs = [[2600,1262],[12300,1052]] as const
  return [...half(false),
    ...puffs.map(([t,x],i): Piece => ({ ...moves(stroke(`M${x} 282h-70M${x-6} 318h-100M${x+6} 352h-60`,p.foam,8,.85),[x-120,270,140,96],{ ms: WHISK, from: 1100, ease: 'ease-out', steps: [{ seen: 0 },{ at: (t+120)/WHISK, seen: 0 },{ at: (t+230)/WHISK, seen: 1 },{ at: (t+950)/WHISK, seen: 0, x: -34 },{ seen: 0, x: -34 }] }), ...(i ? { only: true } : {}) })),
    alive(stand('whisk',act,...through),{ ms: 2100, from: 400, ways: [swims,hangs(2,5,1700)] }), ...half(true),
    alive(stand('bosun',act,1350,676,400,{ angle: -46, strike: .25 }),{ ms: 6100, ways: [lifts(9,1.6,[1300,760])] }),
    moves(at(1506,500,lift,-5),[1290,410,440,180],lifts(24,2.2,[1506,500])),
    moves(path('M1306 440l-24 -20M1356 420l-10 -30M1650 398l10 -30M1702 420l24 -20','none',p.foam,8).replace('/>',' stroke-linecap="round" opacity=".85"/>'),[1270,350,470,110],{ ms: LIFT, from: 3300, ease: 'ease-out', about: [1500,480], steps: [{ seen: 0, size: .95 },{ at: .15, seen: 0, size: .95 },{ at: .175, seen: 1 },{ at: .27, seen: 1 },{ at: .31, seen: 0, size: 1.05 },{ at: .62, seen: 0, size: .95 },{ at: .65, seen: 1 },{ at: .7, seen: 0, size: 1.05 },{ seen: 0 }] })]
}
