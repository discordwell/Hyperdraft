import type { Act } from '../palette.ts'
import { alive, flat, hangs, moves, still, type Box, type Own, type Piece, type Way } from '../alive.ts'
import { at, coat, cos, glow, gradient, inked, ledge, line, lit, oval, p, path, PI, ring, round, sequence, shape, sin, stand, standHer, stroke, trail, type At } from '../unknowns/kit.ts'
import { shines, shrimpAt, tooth, wrasseAt } from './cleaners.ts'

/** Who has come to be cleaned: its skin, its lips, what is inside its mouth, its teeth and its eyes, and what is on its skin. */
type Customer = {
  readonly skin: readonly [string, string], readonly lip: readonly [back: string, belly: string, light: string]
  readonly maw: readonly [far: string, mid: string, near: string], readonly gum: string, readonly tongue: readonly [string, string]
  /** How far apart they stand, how wide and long each is, and how sharp: 0 is blunt. */
  readonly teeth: { readonly every: number, readonly w: number, readonly l: number, readonly sharp: number }
  readonly eye: readonly [white: string, iris: string]
  marks(w: number, h: number): string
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
  },
  sparks: {
    skin: ['#2c2140','#5b4676'], lip: ['#40305c','#7d62a0','#cdb4e6'], maw: ['#100818','#270e33','#561c48'], gum: '#7a2f62', tongue: ['#7a2f62','#c97aa6'],
    teeth: { every: 84, w: 46, l: 140, sharp: .9 }, eye: ['#d6f08a','#6fae3e'],
    marks: (w,h) => strewn(w,h,9,90,(x,y,r) => glow(x,y,20+16*r,20+16*r,'#ec8cd9',.8) + oval(x,y,4+4*r,4+4*r,'#ffe6fa')),
  },
  bottom: {
    skin: ['#7d7690','#c9c2d2'], lip: ['#8f86a2','#d5cddd','#fbf6fb'], maw: ['#1a1222','#38213b','#7c4159'], gum: '#a0657f', tongue: ['#a0657f','#e2b3bd'],
    teeth: { every: 74, w: 76, l: 88, sharp: .97 }, eye: ['#ece6c8','#8fb0a6'],
    marks: (w,h) => strewn(w,h,13,70,(x,y,r) => stroke(`M${x} ${y}q${round(30+40*r)} ${round(-20+30*r)} ${round(60+90*r)} ${round(-10+20*r)}`,r > .5 ? '#5e586e' : '#efeaf2',4,.5)),
  },
}

/** The line of the mouth in a picture `w` by `h`, once round from its left corner over the top. Its curves hold to the sides, so that a narrow picture has the same corners. */
function mouth(w: number, h: number): readonly At[] {
  const upper: At[] = [[58,h*.62],[56,h*.44],[112,h*.27],[262,h*.132],[480,h*.056],[690,h*.018]], lower: At[] = [[92,h*.77],[210,h*.876],[430,h*.93]]
  const across = (points: readonly At[]) => points.map(([x,y]): At => [w-x,y]).reverse()
  const over = upper.filter(([x]) => x < w*.44)
  return [...over,[w/2,h*.004],...across(over),...across(lower).reverse(),[w/2,h*.948],...[...lower].reverse(),upper[0]!]
}
type Edge = ReturnType<typeof trail>
/** The line `out` beyond the edge all the way round, or within it. */
const beside = (edge: Edge, out: (e: Edge[number]) => number) => edge.map((e,i) => `${i ? 'L' : 'M'}${round(e.x+out(e)*sin(e.turn))} ${round(e.y-out(e)*cos(e.turn))}`).join('') + 'Z'

/** The cleaners at work in the mouth of one who has come to them, which is as wide as the page, and Maren next. */
export const shopArt = (act: Act, w: number, h: number) => lit(flat(shopPieces(act,w,h)))

/** A few motes kept at the edges, with a different drift at each depth. */
const waterMotion = (act: Act, w: number, h: number, sides: boolean): readonly Piece[] => {
  if (!sides) return []
  const y = (k: number) => round(h*k)
  const spots: readonly (readonly [x: number, y: number, r: number])[] = act === 'blue' ? [
    [round(w*.08),y(.28),9],[round(w*.16),y(.7),6],[round(w*.31),y(.13),5],[round(w*.68),y(.11),5],
    [round(w*.88),y(.25),8],[round(w*.95),y(.7),6],[round(w*.52),y(.82),5]
  ] : act === 'sparks' ? [
    [round(w*.08),y(.22),7],[round(w*.2),y(.76),5],[round(w*.34),y(.1),6],[round(w*.64),y(.14),5],
    [round(w*.86),y(.32),7],[round(w*.93),y(.78),5],[round(w*.52),y(.79),4]
  ] : [
    [round(w*.1),y(.18),8],[round(w*.2),y(.72),6],[round(w*.33),y(.12),7],[round(w*.49),y(.76),6],
    [round(w*.66),y(.11),8],[round(w*.82),y(.72),6],[round(w*.94),y(.2),8]
  ]
  return spots.map(([x0,y0,r],i) => {
    const art = act === 'blue'
      ? oval(x0,y0,r,r,p.light,.8) + oval(x0-r*.3,y0-r*.3,r*.22,r*.22,p.foam,.8)
      : act === 'sparks'
        ? glow(x0,y0,r*4,r*4,'#ec8cd9',.7) + oval(x0,y0,r*.45,r*.45,p.foam,.9)
        : oval(x0,y0,r*.55,r,p.foam,.82) + stroke(`M${round(x0-r)} ${round(y0-r*2)}q${round(r*.8)} ${round(r)} ${round(r*.3)} ${round(r*2)}`,p.foam,2.5,.7)
    const box: Box = [x0-r*5,y0-r*5,r*10,r*10]
    const ms = [7400,11000,17000,29000][i%4]!
    const from = (ms*(.17+i*.23))%ms
    const way: Way = act === 'bottom'
      ? { ms, from, steps: [{ y: -50, seen: 0 },{ at: .14, y: -12, seen: .6 },{ at: .62, y: 110, seen: .7 },{ at: .9, y: 190, seen: 0 },{ y: 230, seen: 0 }] }
      : act === 'blue'
        ? { ms, from, steps: [{ y: 90, x: -8, seen: 0 },{ at: .14, y: 46, x: 4, seen: .6 },{ at: .62, y: -76, x: -5, seen: .7 },{ at: .9, y: -160, x: 8, seen: 0 },{ y: -185, seen: 0 }] }
        : { ms, from, ease: 'ease-in-out', steps: [{ x: -32, y: 18, seen: 0 },{ at: .18, x: -12, y: -4, seen: .7 },{ at: .5, x: 22, y: 10, seen: .85 },{ at: .8, x: 48, y: -18, seen: .15 },{ x: 60, y: -32, seen: 0 }] }
    return { ...moves(art,box,way), only: true }
  })
}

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
    /** Its eye goes from who is at its teeth to her and back. */
    const eye = (at0: number, side: 1 | -1): readonly Piece[] => { const top = y(.098), box = [at0-110,top-110,220,220] as const; return [
      still(at(at0,top,oval(0,6,104,92,line(),.22) + shape(ring(0,0,96,86),coat(...c.skin),6) + shape(ring(0,6,74,66),c.eye[0],5)),box),
      moves(at(at0,top,oval(side*12,14,46,48,c.eye[1]) + oval(side*16,17,30,33,'#17101f') + oval(side*16-12,4,10,11,'#fcfff5')),box,{ ms: 9200, from: 1500, ease: 'ease-in-out', steps: [{},{ at: .3 },{ at: .34, x: -side*14, y: 6 },{ at: .52, x: -side*14, y: 6 },{ at: .56, x: side*8, y: 12 },{ at: .8, x: side*8, y: 12 },{ at: .84 },{}] }),
      still(at(at0,top,shape('M-100 2C-88 -104 88 -104 100 2C64 -30 -64 -30 -100 2Z',coat(...c.skin),6) + stroke('M-70 -44Q0 -92 70 -44',line(),4,.3)),box),
      { ...moves(at(at0,top,shape(ring(0,6,96,86),coat(...c.skin),6) + stroke('M-70 18Q0 56 70 18',line(),4)),box,{ ms: 7600, from: side === 1 ? 1700 : 4300, ease: 'linear', steps: [{ seen: 0 },{ at: .93, seen: 0 },{ at: .952, seen: 1 },{ at: .978, seen: 1 },{ at: .996, seen: 0 },{ seen: 0 }] }), only: true },
    ] }
    const m = w/2, tongue = shape(`M${m-460} ${h+20}C${m-430} ${y(.89)} ${m-200} ${y(.85)} ${m} ${y(.868)}C${m+200} ${y(.85)} ${m+430} ${y(.89)} ${m+460} ${h+20}Z`,coat(...c.tongue),6) + stroke(`M${m} ${y(.884)}Q${m-8} ${y(.93)} ${m} ${h}`,line(),6,.35)
    const breath: Way = { ms: 17000, from: act === 'blue' ? 2300 : act === 'sparks' ? 6400 : 3900, ease: 'ease-in-out', about: [m,y(.54)], steps: [{},{ at: .2, size: 1.002, tall: .998 },{ at: .5, size: .998, tall: 1.003 },{ at: .78, size: 1.001, tall: .999 },{}] }
    const flinch: Way = { ms: 29000, from: act === 'blue' ? 8100 : act === 'sparks' ? 4200 : 12600, ease: 'ease-in-out', about: [m,y(.55)], steps: [{},{ at: .62 },{ at: .65, x: -2, y: 1, turn: -.45 },{ at: .69, x: 2, y: -2, turn: .5 },{ at: .75 },{}] }
    const clip = `<clipPath id="in"><path d="${rim}"/></clipPath>`
    const inner = moves(clip + `<g clip-path="url(#in)">${folds}${tongue}${path(rim,'none',c.gum,44)}${teeth}</g>`,[0,0,w,h],breath,flinch)
    const lipPiece = moves(lip,[0,0,w,h],breath)
    /** What she pays with, held up for when they call her; lower where the keepsakes stand over her. */
    const pay = sides ? [[250,.8],[286,.756],[268,.708]] as const : [[236,.842],[272,.826],[270,.8]] as const
    const crumbs = (cx: number, cy: number, seed: number) => {
      const q = sequence(seed), pieces: Piece[] = [], art: string[] = []
      for (let i=0; i<7; i++) {
        const a = 2*PI*q(), d = 20+50*q(), x0 = cx+d*cos(a), y0 = cy+d*sin(a), rx = 3+4*q(), ry = 3+4*q(), bit = oval(x0,y0,rx,ry,q() > .5 ? '#8fae4c' : '#d8c478')
        art.push(bit)
        const ms = [3700,5300,11000,17000,29000][i%5]!, dx = 18*(q()-.5), dy = 48+35*q()
        pieces.push(moves(bit,[x0-rx-8,y0-ry-8,2*rx+16,2*ry+16],{ ms, from: (ms*(.19+i*.17))%ms, ease: 'ease-in-out', steps: [{ seen: .25 },{ at: .16, seen: .8 },{ at: .45, x: dx, y: dy*.45, seen: 1 },{ at: .76, x: dx*1.4, y: dy, seen: .45 },{ at: .94, x: dx*1.7, y: dy*1.35, seen: 0 },{ seen: 0 }] }))
      }
      return { art: art.join(''), pieces }
    }
    const groups = [...(sides ? [crumbs(118,y(.4),3)] : []),crumbs(m-190,y(.83),8)]
    const crumbArt = sides ? '' : groups.map(group => group.art).join('')
    return [
      still(gradient('skin',[...c.skin]) + path(`M0 0H${w}V${h}H0Z`,'url(#skin)') + c.marks(w,h) +
        `<radialGradient id="maw" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${m} ${y(.5)}) scale(${round(w*.54)} ${round(h*.62)})"><stop offset=".45" stop-color="${c.maw[0]}"/><stop offset=".78" stop-color="${c.maw[1]}"/><stop offset="1" stop-color="${c.maw[2]}"/></radialGradient>` + path(rim,'url(#maw)')),
      inner, lipPiece,
      ...(sides ? groups.flatMap(group => group.pieces) : [still(crumbArt)]),
      ...waterMotion(act,w,h,sides),
      ...eye(118,1), ...eye(w-118,-1),
      ...(sides ? [wrasseAt(206,y(.43),.9,192,900), wrasseAt(w-200,y(.45),.92,-14,2300), shrimpAt(act,w-128,y(.6),.85,76,false,500)] : []), wrasseAt(w-206,y(.77),.95,46),
      shrimpAt(act,m-330,y(.835),1.15,12), shrimpAt(act,m+300,y(.84),1.05,8,true,800),
      shines(w-96,y(.36),36,0), shines(m+470,y(.86),32,1100), shines(w-330,y(.87),26,2300), shines(w-420,y(.1),22,3100),
      still(ledge(act,[[-20,y(.925)],[150,y(.92)],[290,y(.945)],[390,y(1.03)]])),
      alive(standHer(act,150,y(.846),270,{ arms: { [act === 'bottom' ? 5 : 4]: { to: pay.map(([u,v]) => [u,round(v*h)] as const) } } }),{ from: 1200, ways: [{ ms: 3900, back: true, ease: 'ease-in-out', about: [150,y(.93)], steps: [{ tall: .988 },{ tall: 1.018, turn: .5 }] }] }),
      alive(stand('lanternfish',act,pay[2][0]-2,y(pay[2][1]-.02),84,{ angle: 60 }),{ ways: [hangs(1,2,1900,0,3,[pay[2][0],y(pay[2][1])])] }),
    ]
  })
}
