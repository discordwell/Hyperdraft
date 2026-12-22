import type { Act } from '../palette.ts'
import { actor, alight, at, bubbles, glow, inked, ledge, line, lit, octopus, oval, p, path, round, sequence, shape, stroke, water, type At } from '../unknowns/kit.ts'
import { coral, mound, pipes, weed } from '../story/growth.ts'
import { crest } from './frame.ts'

/** Where a boss has gone down: the hunter on the ground, spent, and what the ground is. Carmine's fight is the last, and nothing is left of him to take. */
type Ground = { readonly dust: string, readonly far: 'fight' | 'passage', readonly light?: string, hunter(x: number, y: number, k: number): string, grown(w: number, line: number): string }

/** An eyelid half down over an eye at `x`, `y`. */
const lid = (x: number, y: number, r: number, color: string) => at(x,y,shape(`M${-r} ${round(r*.1)}C${round(-r*.9)} ${round(-r*1.2)} ${round(r*.9)} ${round(-r*1.2)} ${r} ${round(r*.1)}Q0 ${round(-r*.16)} ${-r} ${round(r*.1)}Z`,color,4))
const grounds: Readonly<Record<Act,Ground>> = {
  // He came down in one long furrow, and his sword is in the sand.
  blue: {
    dust: '#d9dba0', far: 'fight',
    hunter: (x,y,k) => at(x,y,actor('broadbill','blue',0,0,1240) + lid(50,38,46,'#5d6e7c'),13,k),
    grown: (w,y) => weed(60,y+60,420,-50,['#3f7d4a','#5c9a4e'],.9) + weed(w-70,y+40,460,50,['#3f7d4a','#5c9a4e'],.9) + weed(w-170,y+50,300,-30,['#2f6b46','#4f8f4c'],.9) + coral(w-250,y+30,.9,'#d9607c','#ffc3cb',5),
  },
  // Her light is out.
  sparks: {
    dust: '#a996cf', far: 'passage', light: '#a99be0',
    hunter: (x,y,k) => at(x,y,alight('glim','sparks',0,0,820,'#150c26','#8d7cb4'),-13,k),
    grown: (w,y) => pipes(w-150,y+40,.9,'#7fc7d8','#e4f7f4','#3a5a86') + coral(w-290,y+36,.8,'#c77fe0','#f3d3ff',5) + mound(70,y+50,.7,'#5f7fc0','#c5d8f5'),
  },
  bottom: { dust: '#e2d8e4', far: 'passage', hunter: () => '', grown: (w,y) => pipes(w-150,y+40,.9,'#e6dfe6','#ffffff','#a5313f') },
}

/** The ground a boss went down on, and Maren come to see. What is left of it to take lies on the page (client/lying.tsx). */
export function fallenArt(act: Act, w: number, h: number) {
  const c = grounds[act], phone = h < 1000, m = w/2, y0 = h*crest(h), k = phone ? .62 : 1, r = sequence(29)
  return inked(act,() => {
    const puffs = (n: number, x: number, y: number, wide: number, a: number) => Array.from({ length: n },(_,i) => { const u = (i+.5)/n*2-1; return glow(round(x+u*wide*k),round(y-(18+34*r())*k*(1-u*u*.5)),(110+80*r())*k,(52+36*r())*k,c.dust,round(100*a*(.6+.4*r()))/100) }).join('')
    const edge: At[] = [[-20,y0-14],[w*.2,y0-6],[w*.5,y0-22],[w*.8,y0-8],[w+20,y0-20]]
    const bits = Array.from({ length: 26 },() => { const x = w*r(), y = y0+30+(h*.86-y0)*r(), q = 3+6*r(); return oval(x,y,q*1.6,q,c.dust,.5) }).join('')
    const wide = w > 1650
    return lit(`<g transform="scale(${w/1960} ${h/1000})">${water(act,{ pool: [980,420,900,460], far: [c.far,.7], foot: .8, top: act === 'blue' ? .1 : .4, ...(c.light ? { light: c.light, shine: .6 } : {}) })}</g>` +
      ledge(act,edge) + oval(m,y0+6,620*k,30*k,line(),.35) + puffs(11,m,y0-10,680,.7) + c.hunter(round(m-60*k),round(y0-(act === 'sparks' ? 226 : 170)*k),k) + puffs(12,m,y0+16,680,.95) + c.grown(w,y0) + bits +
      stroke(`M${round(m-560*k)} ${round(y0+34)}Q${round(m-820*k)} ${round(y0+30)} ${round(m-1100*k)} ${round(y0+4)}M${round(m-520*k)} ${round(y0+62)}Q${round(m-800*k)} ${round(y0+66)} ${round(m-1100*k)} ${round(y0+40)}`,line(),9,.3) +
      octopus(act,wide ? round(m-690) : 128,round(y0-(phone ? 50 : 60)),wide && !phone ? 330 : phone ? 220 : 240))
  })
}
