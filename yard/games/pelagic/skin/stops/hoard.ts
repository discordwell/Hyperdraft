import { at, coat, define, line, oval, p, path, ring, round, sequence, shape, stroke, use, type At } from '../unknowns/kit.ts'
import { fan } from './things.ts'

/** What an old octopus drags home: shells, and what has sunk. Each has its middle at 0, 0 and is about 100 across. */
const cup = () => shape('M34 -14C66 -22 70 22 30 22L28 10C48 10 48 -4 34 -2Z',coat('#7fa7b8','#d7e8ea'),5) + shape('M-40 -30H40C40 10 28 36 0 38C-28 36 -40 10 -40 -30Z',coat('#a8c4cc','#eef5f2'),5) + path(ring(0,-30,40,11),'#2a3b45',line(),5) + stroke('M-34 -6Q0 8 34 -6','#4f7fa8',7,.7)
const jar = () => shape('M-18 -52H18V-34C44 -26 46 40 30 52H-30C-46 40 -44 -26 -18 -34Z',coat('#9a6b48','#d9b48a'),5) + path(ring(0,-52,20,7),'#33231c',line(),5) + stroke('M-37 0Q0 14 37 0M-38 12Q0 26 38 12','#5d3a28',5,.6)
const flask = () => shape('M-10 -56H10V-28C34 -20 34 46 24 52H-24C-34 46 -34 -20 -10 -28Z',coat('#5f9d84','#b8dcc2'),5) + stroke('M-18 -8V32',p.foam,6,.6)
const plate = () => shape(ring(0,0,58,30),coat('#b9c6c4','#f4f3e6'),5) + path(ring(0,-2,38,18),'none','#5f86a8',4).replace('/>',' opacity=".8"/>') + stroke('M-8 -30L-2 -10L-12 4',line(),4,.5)
const coins = () => [18,6,-6].map((y,i) => shape(ring(i%2 ? 4 : -3,y,34,14),coat('#c79a3e','#f2dc8e'),5)).join('') + stroke('M-12 -8Q2 -14 18 -7','#8a6426',4,.7)
const pearl = () => oval(0,0,24,24,line()) + oval(0,0,19,19,coat('#d8cfe0','#fffaf5')) + oval(-7,-7,5,4,p.foam)
const spoon = () => stroke('M-14 6L54 -26',line(),17) + stroke('M-14 6L54 -26','#c3cbcc',8) + shape(ring(-32,14,26,17),coat('#a9b4b8','#eef2f0'),5)
const key = () => stroke('M-10 0H52M34 0V18M48 0V14',line(),19) + stroke('M-10 0H52M34 0V18M48 0V14','#b98d4a',9) + path(ring(-30,0,22),'none',line(),20) + path(ring(-30,0,22),'none','#c99e58',10)
const whelk = () => shape('M52 10C30 34 -4 40 -30 26C-52 14 -52 -12 -34 -24C-18 -36 10 -34 20 -18C30 -20 44 -10 52 10Z',coat('#b9825e','#f3dcc0'),5) + stroke('M20 -18Q6 4 -18 0T-34 -8M-6 -28Q-14 -10 -28 -10',line(),5,.45) + shape('M52 10C36 18 14 18 4 8C16 -2 40 0 52 10Z','#5f3340',4)
const scallop = () => at(0,34,fan(52,7,'#c98a80','#f6dccb','#8a4f52'))
const pale = () => at(0,34,fan(48,7,'#b7ab8a','#f3ecd2','#7d6d4c'))
const button = () => shape(ring(0,0,28,24),coat('#8a5a78','#d9aec6'),5) + oval(-8,-4,4,4,line()) + oval(8,-4,4,4,line()) + oval(-8,7,4,4,line()) + oval(8,7,4,4,line())
const kinds = { scallop, whelk, pale, cup, jar, pearl, plate, scallop2: pale, flask, coins, spoon, key, button }
const names = Object.keys(kinds)

/** Lays the things down once, for `heap` to use. */
export const things = () => Object.entries(kinds).map(([name,art]) => define(`h-${name}`,art())).join('')

/** A heap of them from its top line `top` down to `foot`, larger the nearer they lie, `ground` in what is seen between. */
export function heap(x0: number, x1: number, top: (x: number) => number, foot: number, ground: string, seed = 11) {
  const r = sequence(seed), laid: { x: number, y: number, k: number, a: number, name: string }[] = []
  for (let y=0, row=0; y<foot; row++) {
    const k = .62+.075*row, step = 74*k
    for (let x=x0+(row%2)*step/2; x<=x1; x+=step) {
      const u = x+step*.5*(r()-.5), v = top(u)+y+20*(r()-.5)*k
      if (v < foot+40) laid.push({ x: u, y: v, k: k*(.8+.45*r()), a: (r()-.5)*96, name: names[Math.floor(r()*names.length)]! })
    }
    y += 40*k
  }
  const edge: At[] = Array.from({ length: 41 },(_,i) => { const x = x0-20+(x1-x0+40)*i/40; return [round(x),round(top(x))] })
  return path(`M${round(x0-20)} ${foot+80}${edge.map(([x,y]) => `L${x} ${y}`).join('')}L${round(x1+20)} ${foot+80}Z`,ground) + laid.map(({ x,y,k,a,name }) => use(`h-${name}`,x,y,k,a)).join('')
}
