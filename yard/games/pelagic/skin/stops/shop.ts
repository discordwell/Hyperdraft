import type { Act } from '../palette.ts'
import { alive, flat, hangs, moves, part, still, together, type Box, type Own, type Piece, type Way } from '../alive.ts'
import { at, bubbles, coat, cos, drawn, glow, gradient, inked, ledge, line, lit, oval, p, path, ring, round, sequence, shape, sin, stand, standHer, stroke, trail, type At } from '../unknowns/kit.ts'
import { weed } from '../story/growth.ts'
import { flecks, rising } from '../story/water.ts'
import { shines, shrimpAt, tooth, wrasseAt } from './cleaners.ts'

/** Who has come to be cleaned: its skin, its lips, what is inside its mouth, its teeth and its eyes, and what is on its skin. */
type Customer = {
  readonly skin: readonly [string, string], readonly lip: readonly [back: string, belly: string, light: string]
  readonly maw: readonly [far: string, mid: string, near: string], readonly gum: string, readonly tongue: readonly [string, string]
  /** How far apart they stand, how wide and long each is, and how sharp: 0 is blunt. */
  readonly teeth: { readonly every: number, readonly w: number, readonly l: number, readonly sharp: number }
  readonly eye: readonly [white: string, iris: string]
  marks(w: number, h: number): string
  /** What hangs in the water before it, over `box`, the `i`th such place. */
  drifts(box: Box, i: number): readonly Piece[]
}
/** Small lights of the dark, each lot there and gone in its own time. */
const lights = (box: Box, i: number): readonly Piece[] => {
  const r = sequence(60+7*i)
  return ['#6fd6ff','#7df0b4','#ffb0ec'].map((color,k) => moves(Array.from({ length: 4 },(_,j) => {
    const x = round(box[0]+20+r()*(box[2]-40)), y = round(box[1]+20+(j+r())/4*(box[3]-40))
    return glow(x,y,16,16,color,.8) + oval(x,y,3,3,'#fcfff5')
  }).join(''),box,{ ms: 5300+2100*k+900*i, from: 3100*k, back: true, ease: 'ease-in-out', steps: [{ seen: .1, y: 14 },{ at: .3, seen: .15 },{ at: .6, seen: 1 },{ seen: .5, y: -16 }] }))
}

const strewn = (w: number, h: number, seed: number, n: number, draw: (x: number, y: number, r: number) => string) => {
  const r = sequence(seed)
  return Array.from({ length: n },() => draw(round(w*r()),round(h*r()),r())).join('')
}
const customers: Readonly<Record<Act,Customer>> = {
  blue: {
    skin: ['#b5472f','#ee9a6a'], lip: ['#cf5a3f','#f3a27c','#ffd9bd'], maw: ['#190e1d','#34142c','#6e2740'], gum: '#a8405c', tongue: ['#a8405c','#e79a9c'],
    teeth: { every: 92, w: 74, l: 92, sharp: .5 }, eye: ['#f6dc78','#e39a34'],
    marks: (w,h) => strewn(w,h,5,170,(x,y,r) => oval(x,y,9+10*r,9+10*r,'#57203a',.6) + oval(x,y,5+7*r,5+7*r,'#8fd8f4')),
    drifts: (box,i) => flecks(7,31+i,{ box, n: 2, y: 60, ms: 13000+2900*i }),
  },
  sparks: {
    skin: ['#2c2140','#5b4676'], lip: ['#40305c','#7d62a0','#cdb4e6'], maw: ['#100818','#270e33','#561c48'], gum: '#7a2f62', tongue: ['#7a2f62','#c97aa6'],
    teeth: { every: 84, w: 46, l: 140, sharp: .9 }, eye: ['#d6f08a','#6fae3e'],
    marks: (w,h) => strewn(w,h,9,90,(x,y,r) => glow(x,y,20+16*r,20+16*r,'#ec8cd9',.8) + oval(x,y,4+4*r,4+4*r,'#ffe6fa')),
    drifts: lights,
  },
  bottom: {
    skin: ['#7d7690','#c9c2d2'], lip: ['#8f86a2','#d5cddd','#fbf6fb'], maw: ['#1a1222','#38213b','#7c4159'], gum: '#a0657f', tongue: ['#a0657f','#e2b3bd'],
    teeth: { every: 74, w: 76, l: 88, sharp: .97 }, eye: ['#ece6c8','#8fb0a6'],
    marks: (w,h) => strewn(w,h,13,70,(x,y,r) => stroke(`M${x} ${y}q${round(30+40*r)} ${round(-20+30*r)} ${round(60+90*r)} ${round(-10+20*r)}`,r > .5 ? '#5e586e' : '#efeaf2',4,.5)),
    drifts: (box,i) => flecks(9,31+i,{ box, n: 3, y: -110, ms: 15000+2300*i, color: p.pearl }),
  },
}

/** The line of the mouth in a picture `w` by `h`, once round from its left corner over the top. Its curves hold to the sides, so that a narrow picture has the same corners. */
function mouth(w: number, h: number): readonly At[] {
  const upper: At[] = [[58,h*.62],[56,h*.44],[112,h*.27],[262,h*.132],[480,h*.056],[690,h*.018]], lower: At[] = [[92,h*.77],[210,h*.876],[430,h*.93]]
  const across = (points: readonly At[]) => points.map(([x,y]): At => [w-x,y]).reverse()
  const over = upper.filter(([x]) => x < w*.44)
  return [...over,[w/2,h*.004],...across(over),...across(lower).reverse(),[w/2,h*.948],...[...lower].reverse(),upper[0]!]
}
/** The arm she puts out for what she wants, and how it lies on its way in between his teeth and all the way in: `x`, and `y` in heights of the picture. */
const REACHES: Readonly<Record<Act,number>> = { blue: 3, sparks: 3, bottom: 3 }
const WANTS: readonly (readonly At[])[] = [[[250,.872],[322,.842],[362,.856]],[[256,.868],[346,.822],[432,.806],[462,.782],[444,.768]]]
type Edge = ReturnType<typeof trail>
/** The line `out` beyond the edge all the way round, or within it. */
const beside = (edge: Edge, out: (e: Edge[number]) => number) => edge.map((e,i) => `${i ? 'L' : 'M'}${round(e.x+out(e)*sin(e.turn))} ${round(e.y-out(e)*cos(e.turn))}`).join('') + 'Z'

/** The cleaners at work in the mouth of one who has come to them, which is as wide as the page, and Maren next. */
export const shopArt = (act: Act, w: number, h: number) => lit(flat(shopPieces(act,w,h)))
/** The same cut into what moves by itself: each cleaner at its work, the eyes, and Maren with what she pays. */
export function shopPieces(act: Act, w: number, h: number): readonly (Piece | Own)[] {
  const c = customers[act], y = (k: number) => round(h*k)
  /** In a narrow picture the cards stand from side to side, and nobody works behind them. */
  const sides = w > 1650
  return inked(act,() => {
    const line0 = mouth(w,h), edge = trail(line0,180), rim = beside(edge,() => 0), r = sequence(3)
    /** Its lip: thin over the top, heavy below. */
    const thick = (k: number) => (e: Edge[number]) => k*(e.y < h*.5 ? 46+30*e.y/h : 62+44*(e.y/h-.5))
    const lip = path(beside(edge,thick(1)) + rim,c.lip[0],line(),6).replace('/>',' fill-rule="evenodd"/>') + path(beside(edge,thick(.94)) + beside(edge,thick(.5)),c.lip[1]).replace('/>',' fill-rule="evenodd" opacity=".55"/>') +
      path(beside(edge,thick(.78)),'none',c.lip[1],16) + path(beside(edge,thick(.8)),'none',c.lip[2],6).replace('/>',' opacity=".7"/>') +
      stroke(edge.filter((_,i) => i%4 === 1).map(e => { const [a,b] = [.1+.1*r(),.42+.3*r()].map(k => thick(k)(e)); return `M${round(e.x+a!*sin(e.turn))} ${round(e.y-a!*cos(e.turn))}L${round(e.x+b!*sin(e.turn+.06))} ${round(e.y-b!*cos(e.turn+.06))}` }).join(''),line(),4,.28)
    // The cleaners have done the right half.
    const teeth = trail(line0,round((2*w+1.5*h)/c.teeth.every)).slice(0,-1).map((e,i) => {
      const k = .82+.36*r()
      return Math.abs(e.y/h-.6) < .1 ? '' : at(round(e.x),round(e.y),tooth(c.teeth.w*k,c.teeth.l*k*Math.min(1,.34+4.4*e.y/h,e.y < h/2 ? .16+1.3*(2*e.x/w-1)**2 : 1),c.teeth.sharp,e.x > w*.5,i),e.angle)
    }).join('')
    const folds = [70,120,180,250].map((d,i) => path(beside(edge,() => -d),'none',c.maw[2],22-4*i).replace('/>',` opacity="${[.5,.34,.2,.1][i]}"/>`)).join('')
    /** Now and then it shuts both eyes. */
    const blinks: Way = { ms: 13300, from: 5200, ease: 'ease-in-out', steps: [{ tall: .16, seen: 0 },{ at: .915, tall: .16, seen: 0 },{ at: .917, tall: .16 },{ at: .932, tall: 1 },{ at: .944, tall: 1 },{ at: .964, tall: .16 },{ at: .966, tall: .16, seen: 0 },{ tall: .16, seen: 0 }] }
    /** Its eye goes where the page turns it (client/shop.tsx `useEyes`). */
    const eye = (at0: number, side: 1 | -1): readonly Piece[] => { const top = y(.098), box = [at0-110,top-110,220,220] as const; return [
      still(at(at0,top,oval(0,6,104,92,line(),.22) + shape(ring(0,0,96,86),coat(...c.skin),6) + shape(ring(0,6,74,66),c.eye[0],5)),box),
      part('eye',[at0,top],[still(at(at0,top,oval(side*12,14,46,48,c.eye[1]) + oval(side*16,17,30,33,'#17101f') + oval(side*16-12,4,10,11,'#fcfff5')),box)]),
      { ...moves(at(at0,top,shape(ring(0,6,79,71),coat(...c.skin),6) + stroke('M-66 44Q0 88 66 44',line(),7,.8)),box,{ ...blinks, about: [at0,top-66] }), only: true },
      still(at(at0,top,shape('M-100 2C-88 -104 88 -104 100 2C64 -30 -64 -30 -100 2Z',coat(...c.skin),6) + stroke('M-70 -44Q0 -92 70 -44',line(),4,.3)),box),
    ] }
    const m = w/2, tongue = shape(`M${m-460} ${h+20}C${m-430} ${y(.89)} ${m-200} ${y(.85)} ${m} ${y(.868)}C${m+200} ${y(.85)} ${m+430} ${y(.89)} ${m+460} ${h+20}Z`,coat(...c.tongue),6) + stroke(`M${m} ${y(.884)}Q${m-8} ${y(.93)} ${m} ${h}`,line(),6,.35)
    /** What she pays with, held up for when they call her; lower where the keepsakes stand over her. */
    const pay = sides ? [[250,.8],[286,.756],[268,.708]] as const : [[236,.842],[272,.826],[270,.8]] as const
    const her = (wants?: readonly At[]) => standHer(act,150,y(.846),270,{ arms: { [act === 'bottom' ? 5 : 4]: { to: pay.map(([u,v]) => [u,round(v*h)] as const) }, ...(wants ? { [REACHES[act]]: { to: wants, front: true } } : {}) } })
    // It breathes with its mouth open: the lower jaw goes down as the water comes in, and what hangs in the water comes and goes with it.
    const breath: Way = { ms: 6100, ease: 'ease-in-out', about: [m,0], steps: [{},{ at: .42, tall: 1.011, size: 1.0015 },{ at: .54, tall: 1.011, size: 1.0015 },{}] }
    // One of them has pinched it (Codex's idea, 2026-12-23).
    const winces: Way = { ms: 29300, from: 12700, ease: 'ease-in-out', about: [m,y(.55)], steps: [{},{ at: .62 },{ at: .632, x: -2, y: 1, turn: -.3 },{ at: .646, x: 2, y: -2, turn: .34 },{ at: .662, turn: -.1 },{ at: .69 },{}] }
    const drawnIn = (side: 1 | -1): Way => ({ ...breath, steps: [{},{ at: .46, x: 30*side, y: 6 },{ at: .56, x: 30*side, y: 6 },{}] })
    const clip = `<clipPath id="in"><path d="${rim}"/></clipPath>`
    /** Where the water shows between its teeth and what is for sale. */
    const gaps: readonly Box[] = sides ? [[90,y(.2),180,y(.5)],[w-270,y(.2),180,y(.6)]] : []
    const bits = ['#8fae4c','#d8c478'] as const
    const tuft = (x: number, foot: number, high: number, lean: number, ms: number) => moves(weed(x,foot,high,lean,['#4c6b35','#8fae4c']),[x-high,foot-high-10,2*high,high+14],{ ms, from: ms/3, back: true, ease: 'ease-in-out', about: [x,foot], steps: [{ lean: -9, turn: -4 },{ lean: 10, turn: 5 }] })
    return [
      still(gradient('skin',[...c.skin]) + path(`M0 0H${w}V${h}H0Z`,'url(#skin)') + c.marks(w,h) +
        `<radialGradient id="maw" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${m} ${y(.5)}) scale(${round(w*.54)} ${round(h*.62)})"><stop offset=".45" stop-color="${c.maw[0]}"/><stop offset=".78" stop-color="${c.maw[1]}"/><stop offset="1" stop-color="${c.maw[2]}"/></radialGradient>${clip}` +
          path(beside(edge,e => e.y < h*.3 ? 3 : 24),'url(#maw)') + `<g clip-path="url(#in)">${folds}</g>`),
      ...gaps.flatMap((box,i) => together(c.drifts(box,i),drawnIn(i ? -1 : 1))),
      // Its tongue lies still but for a swallow now and then, when a feeler has tickled it.
      moves(`${clip}<g clip-path="url(#in)">${tongue}</g>`,[m-480,y(.8),960,h-y(.8)],winces,breath,{ ms: 19000, from: 12500, ease: 'ease-in-out', about: [m,h], steps: [{},{ at: .7 },{ at: .725, tall: 1.16, size: .985 },{ at: .75, tall: .95 },{ at: .775, tall: 1.09 },{ at: .82 },{}] }),
      // It shuts them by a finger's breadth at who cannot pay (client/shop.tsx `NO`).
      part('mouth',[m,y(.5)],[moves(`${clip}<g clip-path="url(#in)">${path(rim,'none',c.gum,44)}${teeth}</g>` + lip,undefined,winces,breath)]),
      ...eye(118,1), ...eye(w-118,-1),
      ...(sides ? [tuft(262,y(.225),66,-30,3100), tuft(332,y(.9),74,18,3700), tuft(612,y(.905),58,-14,2900)] : []),
      ...(sides ? [
        ...wrasseAt(206,y(.43),.9,192,{ stays: [[0,0,0,6100],[6,92,-9,4300]], from: 900, seed: 5, bits }),
        ...wrasseAt(w-200,y(.45),.92,-14,{ stays: [[0,0,0,4700],[4,-104,-12,5900],[-18,-40,0,2100]], from: 5300, seed: 12 }),
        shrimpAt(act,w-128,y(.6),.85,76,{ from: 500, walk: [[0,5200],[-34,2600],[14,4100]] })] : []),
      ...wrasseAt(w-206,y(.77),.95,46,{ stays: sides ? [[0,0,0,3900],[-10,-78,-10,6700]] : [[0,0,0,7300]], from: 2300, seed: 21 }),
      shrimpAt(act,m-330,y(.835),1.15,12,{ walk: [[0,4300],[88,6100],[30,2300],[-52,3700]] }), shrimpAt(act,m+300,y(.84),1.05,8,{ flip: true, from: 7800, walk: [[0,6700],[-94,3300],[-40,5300]] }),
      ...(sides ? rising((x0,y0,r0) => bubbles([x0,y0,r0]),[[236,y(.5),8],[w-228,y(.62),7],[w-250,y(.58),11]],{ up: 240, ms: 9700 }) : []),
      shines(w-96,y(.36),36,7900,0), shines(m+470,y(.86),32,11300,3700), shines(w-330,y(.87),26,9100,2300), shines(w-420,y(.1),22,13700,6100),
      still(ledge(act,[[-20,y(.925)],[150,y(.92)],[290,y(.945)],[390,y(1.03)]])),
      // An arm more goes in after what she wants, and comes back empty (client/shop.tsx `NO`): it is drawn on its way and there.
      ...WANTS.map((way,i): Piece => ({ ...part(`reach-${i+1}`,[150,y(.9)],[still(drawn(her(way.map(([u,v]) => [u,round(v*h)] as const))),[0,y(.52),620,y(.46)])]), only: true })),
      part('hers',[150,y(.9)],[alive(her(),{ from: 1200, ways: [{ ms: 3900, back: true, ease: 'ease-in-out', about: [150,y(.93)], steps: [{ tall: .988 },{ tall: 1.018, turn: .5 }] }] })]),
      alive(stand('lanternfish',act,pay[2][0]-2,y(pay[2][1]-.02),84,{ angle: 60 }),{ ways: [hangs(1,2,1900,0,3,[pay[2][0],y(pay[2][1])])] }),
    ]
  })
}
