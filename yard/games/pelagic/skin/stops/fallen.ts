import type { Animal } from '../figures.ts'
import type { Act } from '../palette.ts'
import { goes } from '../goes.ts'
import { animalOf } from '../roster.ts'
import { profile } from '../profile.ts'
import { gradient, path } from '../sea.ts'
import { PI, actor, again, alight, at, bubbles, glow, inked, ledge, line, lit, octopus, oval, round, sequence, stroke, water, type At } from '../unknowns/kit.ts'
import { coral, mound, pipes, weed } from '../story/growth.ts'
import { beaten, lain, type Body } from './beaten.ts'
import { bank, besides, crest, nearer } from './frame.ts'

type Ground = {
  readonly dust: string, readonly far: 'fight' | 'passage', readonly light?: string
  /** What grows where a boss went down, and by one of the smaller places. */
  grown(w: number, line: number): string, readonly grows: readonly ((x: number, y: number, k: number) => string)[]
}
const grounds: Readonly<Record<Act,Ground>> = {
  blue: {
    dust: '#d9dba0', far: 'fight',
    grown: (w,y) => weed(60,y+60,420,-50,['#3f7d4a','#5c9a4e'],.9) + weed(w-70,y+40,460,50,['#3f7d4a','#5c9a4e'],.9) + weed(w-170,y+50,300,-30,['#2f6b46','#4f8f4c'],.9) + coral(w-250,y+30,.9,'#d9607c','#ffc3cb',5),
    grows: [(x,y,k) => weed(x,y+20,300*k,40,['#3f7d4a','#5c9a4e'],.9), (x,y,k) => coral(x,y+14,.7*k,'#d9607c','#ffc3cb',5), (x,y,k) => mound(x,y+16,.6*k,'#7fae6a','#d6e39a')],
  },
  sparks: {
    dust: '#a996cf', far: 'passage', light: '#a99be0',
    grown: (w,y) => pipes(w-150,y+40,.9,'#7fc7d8','#e4f7f4','#3a5a86') + coral(w-290,y+36,.8,'#c77fe0','#f3d3ff',5) + mound(70,y+50,.7,'#5f7fc0','#c5d8f5'),
    grows: [(x,y,k) => pipes(x,y+14,.7*k,'#7fc7d8','#e4f7f4','#3a5a86'), (x,y,k) => coral(x,y+14,.7*k,'#c77fe0','#f3d3ff',5), (x,y,k) => mound(x,y+16,.6*k,'#5f7fc0','#c5d8f5')],
  },
  bottom: {
    dust: '#e2d8e4', far: 'passage', grown: (w,y) => pipes(w-150,y+40,.9,'#e6dfe6','#ffffff','#a5313f'),
    grows: [(x,y,k) => pipes(x,y+14,.7*k,'#e6dfe6','#ffffff','#a5313f'), (x,y,k) => mound(x,y+16,.6*k,'#a79db2','#efe8ee'), (x,y,k) => coral(x,y+14,.7*k,'#d9c9d6','#ffffff',5)],
  },
}

/** One of those who lie there: the ground under the page's middle is at `m`, `ground`, and all is drawn `k` times its size. */
function lies(own: Animal, act: Act, across: number, m: number, ground: number, k: number, { id = own, w: wide, x = 0, y, deep = .16, angle = 14, flip = false, held = {}, lid = 'shut', out }: Body, i: number) {
  const { w: long, h: high } = profile(id,act,false,held), a = angle*PI/180, tall = Math.abs(Math.sin(a))+high/long*Math.abs(Math.cos(a))
  const w = wide ?? Math.min(across,round(.62*across/tall)), up = y ?? round(w*tall*(.5-deep)), stand = { ...held, flip, lid: lid === 'open' ? undefined : lid }
  const art = Array.isArray(out) ? alight(id,act,0,0,w,out[0],out[1],stand) : Object.entries(out ?? {}).reduce((art, [lamp, left]) => art.replaceAll(lamp.slice(1),left.slice(1)),actor(id,act,0,0,w,stand))
  return at(round(m+x*k),round(ground-up*k),i ? again(art,`b${i}`) : art,angle,k)
}

/** Blood in the water over the ground: thickest over him who shed it, and thinning up to the light and out to the sides. */
function bled(w: number, h: number, m: number, ground: number, k: number) {
  const r = sequence(61), haze = gradient('blood',['#8f133c','#8f133cb0','#8f133c00'],true) + gradient('bleeds',['#7a10345c','#8f133c99','#8f133ccc'])
  const wisps = Array.from({ length: 9 },(_,i) => {
    const x = m+(i-4)*230*k+(r()-.5)*120, y = ground-(150+430*r())*k, long = (260+260*r())*k, up = (24+46*r())*k*(i%2 ? 1 : -1)
    return stroke(`M${round(x-long/2)} ${round(y)}C${round(x-long/6)} ${round(y-up)} ${round(x+long/6)} ${round(y+up)} ${round(x+long/2)} ${round(y-up/2)}`,i%3 ? '#c22a4e' : '#5e0a26',round((13+15*r())*k),.4)
  }).join('')
  return haze + path(`M0 0H${w}V${h}H0Z`,'url(#bleeds)').replace('/>',' opacity=".7"/>') + oval(m,round(ground-190*k),round(1150*k),round(560*k),'url(#blood)',.9) + wisps
}

/**
 * The ground the hunter of this hunt went down on, and Maren come to see: a boss across the page, or a hard hunter, half its
 * size, on a bank further back. What is left of it to take lies before it on the page (client/lying.tsx).
 */
export function fallenArt(hunt: string, act: Act, w: number, h: number, aside = false) {
  const c = grounds[act], boss = hunt.startsWith('boss-'), phone = h < 1000, m = w/2, k = phone ? .62 : 1, r = sequence(29)
  const { who = [lain[goes(hunt)]], maren = -430, breath, red, arm = false, ground = [...hunt].reduce((n,c) => n*31+c.charCodeAt(0),7)%997 } = beaten[hunt] ?? {}
  return inked(act,() => {
    const puffs = (n: number, x: number, y: number, wide: number, a: number) => Array.from({ length: n },(_,i) => { const u = (i+.5)/n*2-1; return glow(round(x+u*wide*k),round(y-(18+34*r())*k*(1-u*u*.5)),(110+80*r())*k,(52+36*r())*k,c.dust,round(100*a*(.6+.4*r()))/100) }).join('')
    const edge = (y: number, up: readonly number[]): At[] => up.map((d,i) => [[-20,w*.2,w*.5,w*.8,w+20][i]!,y-d])
    const bits = (y: number, foot: number) => Array.from({ length: 26 },() => { const x = w*r(), v = y+30+(foot-y)*r(), q = 3+6*r(); return oval(x,v,q*1.6,q,c.dust,.5) }).join('')
    const mid = aside ? w-besides.edge : m
    const own = animalOf('foe',`hunter-${hunt}`), bodies = (y: number) => who.map((b,i) => lies(own,act,boss ? 1100 : beaten[hunt]?.who ? 560 : 480,mid,y,k,b,i)).join('')
    const floats = goes(hunt) === 'up'
    const back = (x: number, y: number, shine: number, top: number) => `<g transform="scale(${w/1960} ${h/1000})">${water(act,{ pool: [x,y,900,460], far: [c.far,.7], foot: .8, top, shine, ...(c.light ? { light: c.light } : {}) })}</g>`
    if (boss) {
      const y0 = h*crest(h), wide = w > 1650, strewn = bits(y0,h*.8)
      return lit(back(980,420,act === 'blue' ? .72 : act === 'sparks' ? .6 : .5,act === 'blue' ? .1 : .4) +
        (red ? bled(w,h,m,y0,k) : '') + ledge(act,edge(y0,[14,6,22,8,20])) + oval(m,y0+6,620*k,30*k,line(),.35) + puffs(11,m,y0-10,680,.7) + bodies(y0) + puffs(12,m,y0+16,680,.95) + c.grown(w,y0) + strewn +
        stroke(`M${round(m-560*k)} ${round(y0+34)}Q${round(m-820*k)} ${round(y0+30)} ${round(m-1100*k)} ${round(y0+4)}M${round(m-520*k)} ${round(y0+62)}Q${round(m-800*k)} ${round(y0+66)} ${round(m-1100*k)} ${round(y0+40)}`,line(),9,.3) +
        octopus(act,wide ? round(m-690) : 128,round(y0-(phone ? 50 : 60)),wide && !phone ? 330 : phone ? 220 : 240,{ stump: arm }))
    }
    // The bank rises to the sides, no two the same.
    const s = sequence(ground), y0 = h*(aside ? .78 : nearer(h)), y1 = h*(aside ? besides.bank : bank(h)), rise = [130*s(),50*s(),0,50*s(),130*s()], x0 = (who[0]?.x ?? 0)*k+mid, wide = (who[0]?.w ?? 560)*.55
    const plant = (x: number, y: number, k: number) => c.grows[Math.floor(3*s())]!(round(x),round(y),k)
    return lit(back(round(x0/w*1960),380,act === 'blue' ? .5 : .4,act === 'blue' ? .35 : .5) +
      plant(w*(.05+.05*s()),y1-60*k,1.1*k) + plant(w*(.87+.07*s()),y1-60*k,1.1*k) +
      ledge(act,edge(y1,rise),'bank') + (floats ? bodies(y1) : oval(x0,y1+4,wide*k,18*k,line(),.35) + puffs(9,x0,y1+2,1.3*wide,.8) + bodies(y1) + puffs(9,x0,y1+30,1.2*wide,.42)) +
      (breath ? bubbles(...[[0,0,11],[26,-52,16],[8,-116,22]].map(([x,y,r]): [number, number, number] => [round(m+(breath[0]+x!)*k),round(y1-(breath[1]-y!)*k),r!*k])) : '') +
      octopus(act,round(aside ? besides.edge : m+maren*k),round(y1-50*k),230*k,{ flip: maren > 0 }) +
      ledge(act,edge(y0,[20*s(),30*s(),24,30*s(),20*s()]),'near') + plant(w*(.02+.04*s()),y0+40,1.5*k) + plant(w*(.94+.04*s()),y0+40,1.3*k) + bits(y0,h*.8))
  })
}
