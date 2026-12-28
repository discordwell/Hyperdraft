import { alive, flat, hangs, moves, still, type Piece } from '../alive.ts'
import type { Act } from '../palette.ts'
import { at, bubbles, coat, define, gradient, inked, line, lit, p, path, round, sequence, shape, standHer, stroke, use, water, type At } from '../unknowns/kit.ts'
import { coral } from '../story/growth.ts'
import { flecks, rising, shafts } from '../story/water.ts'
import { dimmed, whale } from '../story/whale.ts'
import { things } from './hoard.ts'
import { crest } from './frame.ts'
import { swaying } from './things.ts'

// Where the whale's things lie: high over the slope of Act 1, and she sinks away below. What fell out of her hangs in the
// water from her torn belly up to the three on the page (client/lying.tsx), small by her and large by us.

/** What she had in her that no octopus drags home (hoard.ts `things`), each about 100 across. */
const bones = () => stroke('M-34 0H34M34 0L50 -14M34 0L50 14M-12 -18V18M4 -15V15M20 -11V11',line(),14) + stroke('M-34 0H34M34 0L50 -14M34 0L50 14M-12 -18V18M4 -15V15M20 -11V11','#efe9d4',6) + shape('M-54 0C-48 -20 -28 -20 -22 -12V12C-28 20 -48 20 -54 0Z',coat('#cfc7a8','#f6f1de'),5) + path('M-42 -5a4 4 0 1 0 .1 0Z',line())
const beak = () => shape('M-20 26C-28 -20 6 -46 42 -36C24 -24 18 -8 22 4C30 14 24 30 14 34C2 40 -14 38 -20 26Z',coat('#4a3346','#8b6f86'),5) + stroke('M-8 16C-10 -8 4 -24 20 -28','#c9b2c6',5,.7)
const boot = () => shape('M-22 -48H16L14 6C30 14 46 16 46 32V42H-24Z',coat('#5d4a3c','#a58a6c'),5) + shape('M-26 -52H20V-38H-26Z',coat('#7a6350','#c9ad88'),5) + stroke('M-22 32H44',line(),5,.6) + stroke('M-10 -28V20','#e6d2ae',5,.5)
const plank = () => shape('M-58 -10L-46 -14L52 -12L58 -2L50 2L56 10L-52 14L-46 6Z',coat('#7d6a4e','#c8b288'),5) + stroke('M-36 -2H30M-20 6H14',line(),4,.4) + path('M-40 -6a3 3 0 1 0 .1 0ZM40 -4a3 3 0 1 0 .1 0Z',line())
const hers = { bones, beak, boot, plank }
const swallowed = () => things() + Object.entries(hers).map(([name,art]) => define(`h-${name}`,art())).join('')
const names = ['bones','beak','whelk','scallop','bones','coins','plank','beak','pale','flask','button','bones','cup','pearl','boot','spoon','beak','key'] as const

/** The tear in her belly, in her own frame: its lip pale with fat, her ribs standing in it. */
function tear() {
  const lip = 'M54 156C62 132 82 130 90 112C92 92 116 102 124 80C126 58 148 72 160 50C174 30 190 58 208 42C224 28 238 52 254 54C278 46 290 64 314 74'
  const rib = 'M100 98C98 132 106 160 128 184M138 72C136 110 144 146 168 172M178 56C178 92 186 126 210 150M220 52C222 80 230 104 250 124M258 60C262 80 268 92 282 102'
  return path(`${lip}L322 90C270 116 160 144 60 158Z`,'#14121f') + stroke(lip,'#2b3a4c',20) + stroke(lip,'#e4e2cf',11) + stroke(rib,'#2b3a4c',19) + stroke(rib,'#d9d8c4',10) + stroke('M104 110C104 134 110 154 122 172M142 86C142 114 150 142 164 160M182 72C184 100 192 124 206 142',p.foam,3,.6) +
    path('M58 150C74 172 64 196 36 212C30 192 14 186 4 172C24 170 44 162 58 150Z','#c9d0c4','#2b3a4c',7) + path('M306 70C330 76 346 92 372 90C358 116 322 120 300 98Z','#c9d0c4','#2b3a4c',7)
}

export const whaleArt = (act: Act, w: number, h: number) => lit(flat(whalePieces(act,w,h)))
/** The same cut into what moves by itself: she sinks for as long as they look, and what hangs in the water hardly moves. */
export function whalePieces(act: Act, w: number, h: number): readonly Piece[] {
  const phone = h < 1000, m = w/2, k = phone ? .86 : 1, line0 = h*crest(h)
  const cx = round(phone ? m+400 : m+505), cy = round(phone ? h-54 : h-116), angle = -14
  /** A point of her as it stands in the picture. */
  const onHer = (u: number, v: number): At => { const a = angle*Math.PI/180; return [cx+k*(u*Math.cos(a)+v*Math.sin(a)),cy+k*(u*Math.sin(a)-v*Math.cos(a))] }
  return inked(act,() => {
    const r = sequence(83), N = phone ? 80 : 110, [tx,ty] = onHer(190,130), pitch = phone ? 520 : 434, thing = phone ? 100 : 170
    const lie: { readonly x: number, readonly y: number, readonly size: number, readonly art: string, readonly lot: number }[] = []
    /** The way it hangs, from the tear up on her far side of the page and over the three things to where Maren is. */
    const way = ([[tx,ty],[w-30,h*.3],[m+pitch*.6,h*(phone ? .02 : .06)],[m-pitch*1.1,h*.2],[30,h*.44]] as const), on = (t: number): At => { const v = way.map(a => [...a]); for (let n = v.length-1; n>0; n--) for (let i=0; i<n; i++) { v[i]![0]! += t*(v[i+1]![0]!-v[i]![0]!); v[i]![1]! += t*(v[i+1]![1]!-v[i]![1]!) } return [v[0]![0]!,v[0]![1]!] }
    for (let i=0; i<N; i++) {
      const t = ((i+.6*r())/N)**1.5, [u,v] = on(t), wide = 14+(phone ? 60 : 120)*t**.6, x = u+(2*r()-1)*wide, y = v+(2*r()-1)*wide
      const size = (.13+.6*t**1.5)*(.75+.5*r()), name = names[i%names.length]!, angle = round((r()-.5)*150)
      // The three on the page have their own water, and so have the page's word over them and Maren under it.
      const clear = [-1,0,1].every(n => Math.hypot(x-m-n*pitch,y-(line0-thing*.7)) > thing+50*size) && !(Math.abs(x-m) < 200 && y < 100) && !(x < 360 && y > h*.46)
      if (!clear || y < 24 || y > h-20 || lie.some(it => Math.hypot(x-it.x,y-it.y) < 50*(size+it.size))) continue
      lie.push({ x, y, size, lot: Math.min(4,Math.floor(t*5)), art: use(`h-${name}`,round(x),round(y),round(100*size)/100,angle) })
    }
    const all = swallowed()
    const lot = (i: number): Piece => {
      const some = lie.filter(it => it.lot === i), far = (side: (it: typeof some[number]) => number) => round(Math.max(...some.map(side)))
      const x0 = -far(it => 70*it.size-it.x), y0 = -far(it => 70*it.size-it.y), box = [x0,y0,far(it => it.x+70*it.size)-x0,far(it => it.y+70*it.size)-y0] as const
      return moves(all + `<g opacity="${[.5,.6,.7,.82,.94][i]}">${some.map(it => it.art).join('')}</g>`,box,
        { ms: 75000, once: true, ease: 'cubic-bezier(.16,.42,.6,1)', steps: [{ y: -4*(5-i) },{ x: -3*(5-i), y: 13*(4-i) }] },hangs(3+2*i,4+2*i,5200+700*i,1300*i,.3+.12*i,[x0+box[2]/2,y0+box[3]/2].map(round) as unknown as At))
    }
    // Where Maren's ledge is, and how large she is on it: on a phone the words of what lies there come down to her.
    const foot = h-(phone ? 96 : 150), wide = phone ? 214 : 270
    const slope = (d: string, id: string, stops: string[], a = 1) => gradient(id,stops) + path(d,`url(#${id})`).replace('/>',` opacity="${a}"/>`)
    return [
      still(`<g transform="scale(${w/1960} ${h/1000})">${water(act,{ pool: [980,250,1000,360], foot: 1, shine: .66 })}</g>` + gradient('under',['#0c2f3a00','#0a2a38d9','#061c2a']) + path(`M0 ${round(h*.42)}H${w}V${h}H0Z`,'url(#under)') +
        slope(`M-20 ${round(h*.4)}C140 ${round(h*.46)} 210 ${round(h*.62)} 330 ${round(h*.7)}S560 ${round(h*.92)} 760 ${h+20}H-20Z`,'far',['#4c8a68','#23584c','#0f3338'],.55)),
      ...shafts(m-60,w*.8,{ seen: .34, down: h*.8 }),
      moves(whale(cx,cy,k,angle,gradient('deep',['#06202fe0','#06202f90','#06202f00']) + dimmed('#0b2b38',.5) + dimmed('url(#deep)',.9) + `<g opacity=".9">${tear()}</g>`),[round(cx-650*k),round(cy-400*k),round(w+80-cx+650*k),round(h+30-cy+400*k)],
        { ms: 75000, once: true, ease: 'cubic-bezier(.16,.42,.6,1)', about: [cx,cy], steps: [{ x: 6, y: -20, turn: .4 },{ x: -34, y: 84, turn: -2.4, size: .95 }] },hangs(0,4,5200,0,.3,[cx,cy])),
      ...rising((x,y,b) => bubbles([x,y,b]),[[round(tx+16),round(ty-30),9],[round(tx-14),round(ty-60),6],[round(tx+34),round(ty-90),12]],{ up: 300, ms: 9100 }),
      ...[0,1,2,3].map(lot),
      ...flecks(12,51,{ box: [20,round(h*.3),w-40,round(h*.46)], n: 2, y: 70, ms: 14700 }),
      swaying(40,foot+10,phone ? 300 : 420,50,['#3f7d4a','#5c9a4e'],5300,.95),
      still(gradient('brink',['#a7b765','#5d8455','#2c5a48','#173a38']) + path(`M-20 ${foot}C60 ${foot-16} 180 ${foot-16} 262 ${foot+8}C322 ${foot+22} 352 ${foot+46} 330 ${foot+66}C300 ${foot+86} 250 ${foot+90} 262 ${foot+130}L270 ${h+20}H-20Z`,'url(#brink)',line(),6) + stroke(`M-20 ${foot}C60 ${foot-16} 180 ${foot-16} 262 ${foot+8}`,p.core,8,.8) + coral(286,foot+26,.42,'#d9607c','#ffc3cb',3)),
      alive(standHer(act,phone ? 178 : 168,round(foot-.37*wide),wide,{ arms: { 4: { to: phone ? [[262,foot-60],[310,foot-50],[352,foot-72],[360,foot-104]] : [[250,foot-150],[300,foot-200],[338,foot-260],[330,foot-302]] } } }),{ from: 1200, ways: [{ ms: 3900, back: true, ease: 'ease-in-out', about: [168,foot-10], steps: [{ tall: .988 },{ tall: 1.018, turn: .5 }] }] }),
      lot(4),
    ]
  })
}
