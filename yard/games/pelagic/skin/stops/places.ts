import type { Act } from '../palette.ts'
import { actor, asleep, at, bubbles, faint, line, octopus, oval, p, path, stroke, type Laid } from '../unknowns/kit.ts'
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

/**
 * Maren in her bed with an arm out to the lamp; or asleep in it, with no colour left in her; or, with nothing to sleep off,
 * wide awake on top of it, and it shut.
 */
export function sleeper(act: Act, { shell, shut, rib, soft, on = '', cover }: Bed, d: Den) {
  const front = at(bed.x,bed.y,bowl(bed.r,150,11,...shell,rib))
  // Her fifth arm is a stump on the Bottom: there the next one does its work, and nothing the next one's.
  const arms = <T,>(long: T, other: T) => act === 'bottom' ? { 5: long } : { 4: long, 5: other }
  if (d.full) return at(bed.x,bed.y+40,`<g transform="scale(1 -1)">${bowl(bed.r-4,150,11,shell[0],shut,rib)}</g>`) + front +
    octopus(act,520,424,380,{ arms: { 0: { to: [[400,470],[340,520],[300,570],[322,604]] }, 1: { to: [[446,510],[410,550],[392,590],[420,614]] }, ...arms<Laid>({ to: [[630,460],[690,424],[716,366],[688,326]] },{ to: [[614,510],[650,550],[664,594],[694,606]], front: true }) } })
  const back = at(bed.x,bed.y+22,fan(350,11,...shell,rib)) + oval(bed.x,bed.y,318,52,line()) + oval(bed.x,bed.y-2,310,46,soft[0]) + oval(bed.x,bed.y-12,290,32,soft[1]) + on
  if (!d.asleep) return back + octopus(act,maren.x,maren.y,maren.w,{ arms: { ...tucked, ...arms<Laid>(reaching,under) } }) + cover() + front
  const x = maren.x-10, y = maren.y+44, lying = { angle: -10, arms: { ...tucked, ...arms<Laid>({ to: [[640,600],[700,640],[730,700]] },under) } } as const
  return back + octopus(act,x,y,maren.w,lying) + faint(octopus(act,x,y,maren.w,{ ...lying, ink: '#f3e2ea' }),.42) + lids(x,y,maren.w,lying.angle) + cover() + front + bubbles([700,372,16],[738,312,24],[728,240,32])
}

/** Whisk goes through the hoops and Bosun lifts; or, with Maren asleep, so are they. */
export function practice(act: Act, { hoops: colors, cord, lift }: Yard, d: Den) {
  const hoops = [[1210,300],[1420,318],[1630,302]] as const
  const half = (near: boolean) => hoops.map(([x,y]) => hoop(x,y,42,98,near,colors)).join('')
  const through = [1424,318,290] as const, down = [1320,742,400] as const
  return hoops.map(([x,y]) => stroke(`M${x} ${y-104}V${y-130}`,line(),12) + stroke(`M${x} ${y-104}V${y-130}`,cord,6)).join('') + half(false) +
    (d.asleep ? '' : stroke('M1262 282h-70M1256 318h-100M1268 352h-60',p.foam,8,.85)) + actor('whisk',act,...through) + (d.asleep ? asleep('whisk',act,...through,'#efe9cf') : '') + half(true) +
    (d.asleep ? at(1560,792,lift) + actor('bosun',act,...down) + asleep('bosun',act,...down,'#8a9b92')
      : actor('bosun',act,1350,676,400,{ angle: -46, strike: .25 }) + at(1506,500,lift,-5) + path('M1306 440l-24 -20M1356 420l-10 -30M1650 398l10 -30M1702 420l24 -20','none',p.foam,8).replace('/>',' stroke-linecap="round" opacity=".85"/>'))
}
