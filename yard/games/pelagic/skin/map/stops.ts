import { image } from '../alive.ts'
import type { Act } from '../palette.ts'
import { coats } from '../profile.ts'
import { at, blob, define, gradient, inked, line, lit, oval, p, path, ring, round, sequence, shape, stroke, use, type At } from '../unknowns/kit.ts'
import { coat, glow } from '../scenes/kit.ts'
import { tooth, wrasse } from '../stops/cleaners.ts'
import { things } from '../stops/hoard.ts'
import { bottle, stones } from '../stops/things.ts'
import { coral, weed } from '../story/growth.ts'

// What stands at each stop of a slope's map: who lives there, known without a word (the owner's list, 2026-12-23: rows of
// white discs could be anybody's). Each is drawn about 0, 0 in a box 240 by 180 on a piece of the act's rock, whose
// underside dies away so that it grows out of the slope behind it.

export const STOP_BOX = { w: 240, h: 180 } as const
export type Look = 'fight' | 'hard' | 'shop' | 'rest' | 'treasure' | 'whale' | 'unknown'
/** The layers of one, from the back: `pupils` go after the pointer, `lids` come down for a blink, `front` hangs before all of it. */
export type Layers = { readonly back: string, /** The same with nobody in it any more. */ readonly gone?: string, readonly pupils?: string, readonly lids?: string, readonly front?: string }

type Rock = readonly [lip: string, body: string, deep: string]
const rocks: Readonly<Record<Act,Rock>> = { blue: ['#b9c46a','#557f54','#1c4438'], sparks: ['#a993b8','#64517a','#2b2142'], bottom: ['#f0eaf0','#a596b3','#5d5170'] }
const dens: Readonly<Record<Act,string>> = { blue: '#0a1d1b', sparks: '#120a20', bottom: '#1e1629' }
const weeds: Readonly<Record<Act,readonly [string,string,string]>> = { blue: ['#2c5a2c','#6d9c3e','#a9c654'], sparks: ['#4d2a63','#9c5fb0','#d79be0'], bottom: ['#6d3a4e','#b0607a','#e0a0ae'] }
const gazes: Readonly<Record<Act,readonly [calm: string, angry: string]>> = { blue: ['#fbe98a','#ff9d45'], sparks: ['#d9f58e','#ff7fb0'], bottom: ['#fff0b8','#ff8a5c'] }

/** The rock: its top along `top`, and under it nothing by and by. */
export function crag(act: Act, top: readonly At[], seed: number, foot = 86) {
  const [lip,body,deep] = rocks[act], r = sequence(seed), [x0,y0] = top[0]!, [x1,y1] = top.at(-1)!
  const over = `M${x0} ${y0}` + top.slice(1).map(([x,y],i) => { const [u,v] = top[i]!; return `Q${round((u+x)/2+(x-u)*.12)} ${round(Math.min(v,y)-5-4*r())} ${x} ${y}` }).join('')
  const spots = Array.from({ length: 7 },() => { const x = round(x0+(x1-x0)*(.14+.72*r())); return oval(x,round(44+26*r()),round(8+13*r()),round(5+6*r()),deep,.28) }).join('')
  return gradient('crag',[lip,body,body,deep+'b0',deep+'00']) +
    path(`${over}Q${round(x1-8)} ${round((y1+foot)/2)} ${round(x1*.62)} ${foot}Q0 ${foot+6} ${round(x0*.62)} ${foot}Q${round(x0+8)} ${round((y0+foot)/2)} ${x0} ${y0}Z`,'url(#crag)') + spots +
    stroke(over,line(),6) + `<g transform="translate(0 6)">${stroke(over,'#fffbe0',4,.42)}</g>`
}
export const flat: readonly At[] = [[-104,52],[-62,40],[-8,46],[54,38],[104,50]]
const hump: readonly At[] = [[-108,58],[-90,6],[-54,-44],[2,-62],[58,-46],[92,2],[108,56]]

const pair = (x: number, draw: (side: 1 | -1) => string) => at(-x,0,draw(-1)) + at(x,0,draw(1))
/** Two eyes, `x` to each side of the middle at `y`: their whites, their pupils and their lids. */
function eyes(act: Act, x: number, y: number, r: number, angry: boolean) {
  const color = gazes[act][angry ? 1 : 0], hide = dens[act]
  const brow = (s: 1 | -1) => angry ? path(`M${-s*(r+7)} ${round(-r*.16)}L${s*(r+7)} ${round(-r*1.02)}V${-r-12}H${-s*(r+7)}Z`,hide) + stroke(`M${-s*(r+3)} ${round(-r*.12)}L${s*(r+3)} ${round(-r*.92)}`,'#fff6d0',4,.35) : ''
  return {
    whites: glow(0,y,x+r*2.2,r*2.5,color,.4) + `<g transform="translate(0 ${y})">${pair(x,s => oval(0,0,r+3,r+2,line()) + oval(0,0,r,round(r*.95),color) + oval(0,round(r*.4),round(r*.7),round(r*.42),'#ffffff',.35) + brow(s))}</g>`,
    pupils: `<g transform="translate(0 ${y})">${pair(x,() => oval(0,1,angry ? r*.34 : r*.42,r*.62,'#17101f') + oval(-r*.16,-r*.24,r*.17,r*.17,'#ffffff'))}</g>`,
    lids: `<g transform="translate(0 ${y})">${pair(x,s => oval(0,0,r+3,r+3,hide) + stroke(`M${-r} 1Q0 ${round(r*.55)} ${r} 1`,color,4,.8) + brow(s))}</g>`,
  }
}

export const tuft = (act: Act, x: number, y: number, h: number, lean: number, n = 3, seed = 1) => {
  const r = sequence(seed), [stem,leaf,light] = weeds[act]
  return Array.from({ length: n },(_,i) => weed(round(x+(i-(n-1)/2)*h*.26),y,round(h*(.72+.42*r())),round(lean+(i-(n-1)/2)*h*.3),i%2 ? [stem,light] : [stem,leaf])).join('')
}

/** A hole in the rock with weed about it, and who looks out of it. */
function hole(act: Act, seed: number): Layers {
  const e = eyes(act,27,-5,18,false), side = seed%2 ? 1 : -1, high = seed > 1
  const empty = tuft(act,side*58,-8,high ? 74 : 52,side*18,3,seed+7) + crag(act,hump,seed) + path(blob([[-70,-2],[-52,-36],[2,-46],[54,-36],[72,-2],[56,30],[0,38],[-58,30]]),dens[act],line(),6) + stroke('M-54 26Q0 42 54 26',rocks[act][0],5,.55)
  return {
    back: empty + e.whites, gone: empty,
    pupils: e.pupils, lids: e.lids,
    front: tuft(act,-side*84,64,high ? 58 : 74,-side*10,3,seed+1) + tuft(act,side*88,62,44,side*10,2,seed+2),
  }
}
/** The same hole, wider, and one in it who shows its teeth. */
function jaws(act: Act, seed: number): Layers {
  const e = eyes(act,38,-22,23,true)
  const up = [-58,-35,-12,12,35,58], low = [-46,-23,0,23,46]
  const empty = crag(act,[[-114,60],[-104,0],[-74,-54],[-4,-76],[70,-56],[104,-2],[114,58]],seed) + path(blob([[-94,2],[-78,-44],[-34,-58],[0,-54],[36,-58],[80,-44],[94,2],[82,52],[0,70],[-82,52]]),dens[act],line(),6)
  return {
    gone: empty,
    back: empty + e.whites +
      path('M-76 8Q0 -10 76 8Q66 58 0 60Q-66 58 -76 8Z','#5d1526',line(),5) +
      up.map((x,i) => at(x,round(5-8*(1-(x/70)**2)),tooth(24,30,.9,true,i))).join('') + low.map((x,i) => at(x,round(56-10*(x/60)**2),tooth(23,27,.92,true,i+3),180)).join(''),
    pupils: e.pupils, lids: e.lids,
  }
}

const cods: Readonly<Record<Act,{ readonly skin: readonly [string,string], readonly lip: readonly [string,string], readonly maw: string, readonly eye: string, readonly dot: string }>> = {
  blue: { skin: ['#b5472f','#ee9a6a'], lip: ['#d9634a','#ffd0b2'], maw: '#2a0f22', eye: '#f6dc78', dot: '#8fd8f4' },
  sparks: { skin: ['#5a3f86','#a583c8'], lip: ['#8a68b4','#e6d2f6'], maw: '#1a0b26', eye: '#d6f08a', dot: '#ffb8ee' },
  bottom: { skin: ['#6f6786','#c2bacd'], lip: ['#9a8fae','#fbf6fb'], maw: '#241629', eye: '#ffe9a0', dot: '#efeaf2' },
}
/** The one whose mouth the shop is (skin/stops/shop.ts), come to be cleaned, and a cleaner at it. */
function station(act: Act, seed: number): Layers {
  const c = cods[act], r = sequence(seed+5)
  const dots = Array.from({ length: 16 },() => { const a = r()*6.28, k = .8+.16*r(); return oval(round(94*k*Math.cos(a)),round(-4+66*k*Math.sin(a)),4,4,c.dot,.9) }).join('')
  const eye = (x: number) => at(x,-34,oval(0,0,17,16,line()) + oval(0,0,14,13,c.eye))
  const fin = shape('M-46 -58L-40 -82L-26 -68L-16 -87L-4 -70L8 -87L18 -68L32 -82L44 -58Z',coat(c.skin[0],c.lip[0]),5)
  const teeth = [-46,-28,-10,10,28,46]
  return {
    back: crag(act,flat,seed) + shape('M-84 -10Q-124 -26 -118 14Q-112 40 -80 26ZM84 -10Q124 -26 118 14Q112 40 80 26Z',coat(...c.skin),5) + fin + shape(blob([[-106,6],[-92,-46],[-40,-74],[40,-74],[92,-46],[106,6],[84,56],[0,76],[-84,56]]),coat(...c.skin),6) + dots + eye(-68) + eye(68) +
      path(ring(0,22,74,45),c.lip[0],line(),5) + path(ring(0,20,68,40),'none',c.lip[1],7).replace('/>',' opacity=".8"/>') + path(ring(0,23,58,33),c.maw,line(),5) +
      teeth.map((x,i) => at(x,round(-8+18*(x/58)**2),tooth(15,15,.5,x > 0,i))).join('') + [-34,-12,12,34].map((x,i) => at(x,round(51-12*(x/58)**2),tooth(15,13,.5,x > 0,i),180)).join('') + at(12,24,wrasse(),-14,.62),
    pupils: at(-68,-34,oval(0,0,6,8,'#17101f') + oval(-3,-4,3,3,'#ffffff')) + at(68,-34,oval(0,0,6,8,'#17101f') + oval(-3,-4,3,3,'#ffffff')),
    lids: [-68,68].map(x => at(x,-34,path(ring(0,0,17,16),c.skin[0],line(),4) + stroke('M-14 3Q0 13 14 3',line(),5))).join(''),
  }
}

const walls: Readonly<Record<Act,readonly (readonly [string,string])[]>> = {
  blue: [['#8aa35f','#e0e8a8'],['#7c9a72','#cbdaa8'],['#a3ab68','#efeaae']],
  sparks: [['#7d689a','#cdbce0'],['#8f6f9f','#dcc4e6'],['#6b5c92','#bdb0dc']],
  bottom: [['#8b7f9c','#eee8f0'],['#9c8aa0','#f6ecf0'],['#7d7594','#ddd6e6']],
}
/** An arch of stones with her lamp in it. */
function den(act: Act, seed: number): Layers {
  const warm = 'M-62 50C-72 -4 -46 -42 0 -44C46 -42 72 -4 62 50Z'
  return {
    back: glow(0,4,120,96,'#ffd46a',.55) + crag(act,flat,seed) + `<radialGradient id="warm" gradientUnits="userSpaceOnUse" cx="0" cy="-2" r="70"><stop offset="0" stop-color="#fff8cf"/><stop offset=".45" stop-color="#ffd05e"/><stop offset="1" stop-color="#a85a2a"/></radialGradient>` +
      path(warm,'url(#warm)',line(),5) + stroke('M0 -42V-22',line(),5) + at(0,6,bottle,0,.46) + oval(0,46,44,9,'#fff0b0',.7) +
      stones([[-72,52],[-78,8],[-54,-34],[0,-54],[54,-34],[78,8],[72,52]],10,50,walls[act],seed+3),
    front: act === 'blue' ? coral(96,56,.3,'#d9607c','#ffc3cb',3) : tuft(act,96,60,44,10,2,seed),
  }
}
/** What the old octopus has dragged home (skin/stops/hoard.ts), a pearl on top of it. */
function hoard(act: Act, seed: number): Layers {
  const lay = (name: string, x: number, y: number, k: number, a = 0) => use(`h-${name}`,x,y,k,a)
  return {
    back: define('none','') + things() + crag(act,flat,seed) + glow(0,-20,96,64,'#fff3c0',.4) +
      lay('pale',-66,16,.82,-24) + lay('scallop',62,10,.9,22) + lay('jar',-30,-14,.7,-14) + lay('scallop',14,-18,.86,6) + lay('cup',-84,40,.5,-10) +
      lay('whelk',-40,36,.82,-6) + lay('coins',84,42,.7) + lay('scallop2',34,34,.8,-10) + lay('key',2,54,.6,12) + lay('pearl',2,-48,1.1),
  }
}
/** The dead whale's fluke, and three of her things under it; taken, there is nothing under it. */
function fluke(act: Act, seed: number): Layers {
  const tail = shape('M0 -38C-16 -56 -44 -70 -108 -80C-102 -48 -74 -24 -34 -17C-21 -12 -19 6 -28 60H28C19 6 21 -12 34 -17C74 -24 102 -48 108 -80C44 -70 16 -56 0 -38Z',coat('#3f5064','#93a5ac'),6) + stroke('M-94 -71C-48 -62 -20 -50 -4 -32M94 -71C48 -62 20 -50 4 -32','#dfe8e0',5,.6) + stroke('M0 -26V34','#2b3a4c',5,.35)
  const bare = glow(0,-34,116,62,'#fff3c0',.5) + tail + crag(act,flat,seed)
  const shell = shape('M-24 6C-28 -14 -10 -26 8 -22C24 -18 28 0 18 14C8 26 -18 24 -24 6Z',coat('#c77f9d','#f6d6e2'),5) + path('M-10 6C-14 -8 0 -16 10 -10C20 -2 14 12 4 14C-4 14 -8 12 -10 6Z',p.leaf) + stroke('M-2 8Q-4 -4 8 -4',p.heat,5) + [[-18,4],[-15,-6],[-7,-14]].map(([x,y]) => oval(x!,y!,3,3,line())).join('')
  const watch = path(ring(0,-24,6),'none',line(),12) + path(ring(0,-24,6),'none','#d9b04e',5) + shape(ring(0,0,21),coat('#b98d3a','#f5e08c'),5) + oval(0,0,13,13,'#fffdf0') + stroke('M0 -8V0L6 4',line(),4)
  const flask = shape('M-8 -28H8V-16C20 -12 22 -2 21 20Q0 26 -21 20C-22 -2 -20 -12 -8 -16Z',coat('#5f9d84','#b8dcc2'),5) + path('M-15 6Q0 8 15 -4V15Q0 19 -15 15Z',p.heat)
  return { back: bare + at(-64,28,shell,-10) + at(66,26,flask,12) + at(2,24,watch), gone: bare }
}
const clams: Readonly<Record<Act,readonly [string,string,string]>> = { blue: ['#7f86bd','#e9ebfb','#4b4f86'], sparks: ['#9aa0d8','#f2f0ff','#51509a'], bottom: ['#565f94','#c6cdec','#353a68'] }
/** A clam, shut. */
function clam(act: Act, seed: number): Layers {
  const [back,belly,rib] = clams[act]
  const wave = (from: number, to: number, y: number) => { const n = 6; let d = ''; for (let i=0; i<n; i++) { const x = from+(to-from)*(i+1)/n; d += `Q${round(from+(to-from)*(i+.5)/n)} ${y+(i%2 ? -20 : 20)*(from < to ? 1 : -1)*(from < to ? 1 : -1)} ${round(x)} ${y}` } return d }
  const ribs = (s: 1 | -1) => [-3,-2,-1,0,1,2,3].map(i => `M${i*25} ${s*8}Q${i*24} ${s*44} ${i*10} ${s*(66-Math.abs(i)*5)}`).join('')
  return {
    back: crag(act,flat,seed) + at(0,-4,shape(`M-94 4${wave(-94,94,4)}C98 40 54 62 0 62C-54 62 -98 40 -94 4Z`,coat(back,belly),6) + stroke(ribs(1),rib,5,.5) +
      shape(`M-94 4${wave(-94,94,4)}C98 -44 50 -74 0 -74C-50 -74 -98 -44 -94 4Z`,coat(belly,back),6) + stroke(ribs(-1),rib,5,.55) + stroke(`M-66 -34Q-40 -60 0 -62`,'#ffffff',7,.75) + stroke(`M-94 4${wave(-94,94,4)}`,line(),8),-5),
    front: tuft(act,-98,62,46,-8,2,seed+4) + path(ring(82,-62,8),p.foam+'66',p.foam,4) + path(ring(96,-78,5),p.foam+'66',p.foam,3),
  }
}

const draws: Readonly<Record<Look,(act: Act, seed: number) => Layers>> = {
  fight: hole, hard: jaws, shop: station, rest: den, treasure: hoard, whale: fluke, unknown: clam,
}
const made = new Map<string,Layers>()
/** A drawing in the stops' box as a picture's address. */
export function stopImage(art: string): string {
  const { w, h } = STOP_BOX
  return image(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${-w/2} ${-h/2} ${w} ${h}" stroke-linejoin="round">${coats(lit(art))}</svg>`)
}
/** What lives at a stop of its kind, drawn; two of one kind are not alike. */
export const stopLayers = (look: Look, act: Act, seed: number): Layers => inked(act,() => draws[look](act,seed%4))
/** The same as pictures, by their addresses. */
export function stopPictures(look: Look, act: Act, seed: number): Layers {
  const name = `${look} ${act} ${seed%4}`
  let all = made.get(name)
  if (all === undefined) made.set(name,all = Object.fromEntries(Object.entries(stopLayers(look,act,seed)).map(([layer,art]) => [layer,stopImage(art)])) as Layers)
  return all
}
