import { alive, flat, moves, still, type Piece, type Way } from '../alive.ts'
import type { Act } from '../palette.ts'
import { at, bubbles, coat, glow, gradient, inked, line, lit, oval, p, path, round, sequence, shape, stand, standHer, stroke, water, type At } from '../unknowns/kit.ts'
import { arm } from '../scenes/kit.ts'
import { coral, pipes, star, weed } from '../story/growth.ts'
import { flecks, rising, shafts } from '../story/water.ts'
import { shines } from './cleaners.ts'
import { crest } from './frame.ts'
import { heap, hermit, things } from './hoard.ts'
import { lodger, stones, swaying } from './things.ts'

type Den = {
  readonly rock: readonly [string, string, string], readonly edge: string, readonly inside: readonly [string, string, string], readonly ground: string
  /** The old one's skin: its darkest and its brightest, and his arms'. */
  readonly old: readonly [string, string], readonly arms: { readonly back: string, readonly light: string, readonly dark: string, readonly cup: string }
  readonly stones: readonly (readonly [string, string])[]
  /** What grows on his rock and who lives in that, and what hangs in the water before it. */
  grown(m: number, h: number, top: number): readonly Piece[]
  drifts(w: number, h: number): readonly Piece[]
}
/** A sea star, that has all day. */
const creeping = (x: number, y: number, color: string) => { const [u,v] = [round(x),round(y)]; return moves(star(u,v,30,color,14),[u-50,v-50,100,100],{ ms: 83000, from: 41500, back: true, ease: 'ease-in-out', about: [u,v], steps: [{ x: -7, y: -30, turn: -26 },{ x: 6, y: 26, turn: 20 }] }) }
/** Small lights of the dark at both sides, each lot in its own time. */
const sparkling = (w: number, h: number): readonly Piece[] => {
  const r = sequence(29)
  return (['#6fd6ff','#7df0b4','#ffb0ec'] as const).map((color,k) => moves(Array.from({ length: 8 },(_,i) => { const x = round(i%2 ? w*(.86+.13*r()) : w*(.01+.13*r())), y = round(h*(.06+.44*r())); return glow(x,y,20,20,color,.8) + oval(x,y,3.4,3.4,'#fcfff5') }).join(''),[0,0,round(w),round(h*.6)],
    { ms: 6100+1700*k, from: 2900*k, back: true, ease: 'ease-in-out', steps: [{ seen: .1, y: 8 },{ at: .5, seen: .5 },{ seen: 1, y: -10 }] }))
}
const dens: Readonly<Record<Act,Den>> = {
  blue: {
    rock: ['#86a35c','#47765a','#1d4a46'], edge: p.core, inside: ['#ffe9a0','#7d8f4c','#12302f'], ground: '#1f3f38', stones: [['#8aa35f','#d3dd98'],['#7c9a72','#c6d3a0'],['#a3ab68','#e6e2a6'],['#6f9069','#b9cf8f']],
    old: ['#5a2f1c','#f3cfa0'], arms: { back: '#c08556', light: '#f0cda0', dark: '#5a2f1c', cup: '#fbe9cf' },
    grown: (m,h,top) => [swaying(m-760,h*.72,380,-60,['#3f7d4a','#5c9a4e'],5300,.95), swaying(m+800,h*.76,430,60,['#3f7d4a','#5c9a4e'],6700,.95), still(coral(m-630,top+14,.8,'#d9607c','#ffc3cb',3) + pipes(m+620,top+24,.7,'#d99a4a','#f3d9a0','#7a4a2e')),
      ...lodger(m+620,top+24,.7,['#d99a4a','#f3d9a0'],['#3f6f8a','#bfe0dc']), creeping(m-640,top+190,'#e8894a')],
    drifts: (w,h) => [...shafts(w/2+120,w*.72,{ seen: .26, down: h*.7 }), ...flecks(10,51,{ box: [20,h*.08,w-40,h*.5], n: 2, y: 80, ms: 13900 })],
  },
  sparks: {
    rock: ['#7f6fa3','#4a3b70','#1f1640'], edge: '#cdbcf2', inside: ['#f1e2ff','#6e57a0','#150e2c'], ground: '#251a48', stones: [['#8a7ab4','#d3c8ee'],['#6f63a0','#b9aede'],['#7f8cc0','#cfd8f4']],
    old: ['#241a4a','#c9d6ff'], arms: { back: '#7d86c4', light: '#cdd8ff', dark: '#2f2a66', cup: '#eef2ff' },
    grown: (m,_,top) => [still(coral(m-640,top+16,.9,'#c77fe0','#f3d3ff',5) + pipes(m+630,top+24,.8,'#7fc7d8','#e4f7f4','#3a5a86')), ...lodger(m+630,top+24,.8,['#7fc7d8','#e4f7f4'],['#6a4a94','#e3b7e6']), creeping(m+650,top+190,'#ec8cd9')],
    drifts: (w,h) => [...flecks(11,51,{ box: [20,h*.04,w-40,h*.5], n: 2, y: -90, ms: 15700, color: '#d9cbf6' }), ...sparkling(w,h)],
  },
  bottom: {
    rock: ['#b7adc2','#7d728e','#3d3550'], edge: '#f6f0f6', inside: ['#ffe4c2','#96788e','#271f35'], ground: '#3a3148', stones: [['#a79db2','#efe8ee'],['#8d8399','#d9d0dc'],['#b9a9a4','#f0e4d8']],
    old: ['#6d6a80','#ffffff'], arms: { back: '#d5cfdc', light: '#ffffff', dark: '#6d6480', cup: '#fbf4fb' },
    grown: (m,_,top) => [still(pipes(m-630,top+24,.8,'#e6dfe6','#ffffff','#a5313f') + pipes(m+620,top+24,.7,'#e6dfe6','#ffffff','#a5313f')), ...lodger(m-630,top+24,.8,['#e6dfe6','#ffffff'],'plume'), ...lodger(m+620,top+24,.7,['#e6dfe6','#ffffff'],'plume',11300), creeping(m-650,top+190,'#d9607c')],
    drifts: (w,h) => flecks(15,51,{ box: [20,0,w-40,h*.62], y: -150, ms: 17300, color: p.pearl }),
  },
}

/** An old octopus at his door with all he has brought home heaped before it, and Maren come to look. Three things of it lie before him on the page (client/lying.tsx). */
export const treasureArt = (act: Act, w: number, h: number) => lit(flat(treasurePieces(act,w,h)))
/**
 * The same cut into what moves by itself. What lies on the page is what one looks at, so all of it is small or goes slowly,
 * and most of it at the edges: he breathes over his hoard, and a shell of it at the far side is not empty.
 */
export function treasurePieces(act: Act, w: number, h: number): readonly Piece[] {
  const c = dens[act], phone = h < 1000, m = w/2, line0 = h*crest(h), reach = Math.min(440,line0-90), top = line0-reach
  /** How far apart the things on the page lie; he looks out between the middle one and the next. */
  const pitch = phone ? 560 : 455, at0 = m+pitch/2+(phone ? 30 : 46)
  return inked(act,() => {
    const r = sequence(17), X = (x: number) => round(m+x), Y = (y: number) => round(y)
    const mass = `M${X(-1010)} ${h+30}C${X(-960)} ${Y(line0)} ${X(-820)} ${Y(top+190)} ${X(-720)} ${Y(top+60)}C${X(-640)} ${Y(top-30)} ${X(-500)} ${Y(top-70)} ${X(-330)} ${Y(top-96)}C${X(-120)} ${Y(top-150)} ${X(160)} ${Y(top-150)} ${X(340)} ${Y(top-92)}C${X(520)} ${Y(top-70)} ${X(660)} ${Y(top-20)} ${X(740)} ${Y(top+70)}C${X(830)} ${Y(top+190)} ${X(960)} ${Y(line0)} ${X(1010)} ${h+30}Z`
    const wide = phone ? 760 : 560
    const door = `M${X(-wide)} ${Y(line0+120)}C${X(-wide-30)} ${Y(line0-reach*.4)} ${X(-wide*.72)} ${Y(top+30)} ${X(-wide*.3)} ${Y(top)}C${X(-60)} ${Y(top-18)} ${X(80)} ${Y(top-14)} ${X(wide*.34)} ${Y(top+4)}C${X(wide*.76)} ${Y(top+36)} ${X(wide+30)} ${Y(line0-reach*.36)} ${X(wide)} ${Y(line0+120)}Z`
    let pits = ''
    for (let i=0; i<34; i++) { const x = X(-940+1880*r()), y = Y(top-90+(h-top)*r()); pits += path(`M${x} ${y}q${round(30+40*r())} ${round(-14*r())} ${round(56+60*r())} ${round(10*r())}`,'none',line(),6).replace('/>',' stroke-linecap="round" opacity=".22"/>') }
    const old = phone ? 330 : 430, head = Y(line0-reach*.46)
    const breath: Way = { ms: 8900, ease: 'ease-in-out', about: [round(at0),Y(line0)], steps: [{},{ at: .38, tall: 1.014, size: 1.004 },{ at: .5, tall: 1.014, size: 1.004 },{}] }
    const body = alive(stand('vent_octopus',act,round(at0),head,old,{ flip: true }),{ ms: 15100, blinks: 11300, from: 3000, light: c.old, ways: [breath] })
    // What has grown on him in all his years: barnacles, weed, and the folds round his eye.
    const barnacle = (x: number, y: number, k: number) => at(x,y,shape('M-17 12L-9 -10H9L17 12Z',coat('#b9b3a2','#f4efe0'),4) + oval(0,-10,9,4,line()) + stroke('M-6 -2L-9 10M5 -2L8 10',line(),3,.5),(x > 40 ? 24 : 8)-x*.1,k)
    const on = (art: string, ...ways: readonly Way[]) => moves(at(round(at0),head,art,0,old/430),[round(at0-old*.5),round(head-old*.75),round(old),round(old)],breath,...ways)
    const to = (x: number, y: number): At => [round(at0+x*old/430),round(head+y*old/430)]
    const age = [on(weed(92,-118,120,44,['#4f7d46','#86a95c']) + weed(74,-150,90,-26,['#4f7d46','#86a95c']),{ ms: 4300, from: 1700, back: true, ease: 'ease-in-out', about: to(84,-124), steps: [{ lean: -5, turn: -3 },{ lean: 6, turn: 3 }] }),
      on([[86,-116,1.2],[60,-146,1],[108,-84,.9],[-14,-172,.9],[14,-184,1.1]].map(([x,y,k]) => barnacle(x!,y!,k!)).join('') + stroke('M-86 14Q-52 32 -14 12M-78 28Q-50 42 -20 26M2 -44Q14 -24 6 -2',c.old[0],5,.5)),
      // Now and then his brow goes up at what they may be about to take.
      on(stroke('M-92 -52Q-56 -86 -6 -54',line(),19) + stroke('M-92 -52Q-56 -86 -6 -54',p.foam,11),{ ms: 23900, from: 9000, ease: 'ease-in-out', about: to(-50,-60), steps: [{},{ at: .7 },{ at: .715, y: -13, turn: 4 },{ at: .765, y: -12, turn: 4 },{ at: .785 },{}] })]
    const side = (s: 1 | -1) => arm(([[70,-150],[140,-70],[230,-40],[330,-22],[400,-60],[404,-120],[360,-146],[336,-112]] as const).map(([x,y]): At => [round(at0+s*x),round(line0+y)]),36,9,s === 1 ? -1 : 1,c.arms)
    /** He has an arm round it on either side, and never holds it quite still. */
    const holds = (s: 1 | -1) => moves(side(s),[round(at0+(s < 0 ? -470 : 0)),round(line0-220),470,300],{ ms: s < 0 ? 7300 : 9700, from: 2600, back: true, ease: 'ease-in-out', about: [round(at0+s*80),round(line0-130)], steps: [{ turn: -1.1*s },{ at: .4, turn: .3*s },{ turn: 1.4*s }] })
    const mound0 = (x: number) => { const d = Math.abs(x-m)/m; return line0-16+(phone ? 60 : 210)*Math.max(0,d-.5)**1.5+14*Math.sin(x/90) }
    const pay = [[250,h*.83],[300,h*.79],[312,h*.74]] as const
    const all = (art: string) => still(art)
    return [
      all(`<g transform="scale(${w/1960} ${h/1000})">${water(act,{ pool: [980,300,900,420], far: [act === 'blue' ? 'fight' : 'passage',.7], foot: .8, top: .2 })}</g>`),
      ...c.drifts(w,h).map(piece => ({ ...piece, only: true as const })),
      all(gradient('den',[...c.rock]) + path(mass,'url(#den)',line(),6) + pits + stroke(mass.slice(mass.indexOf('C',4),-1).replace(/^C[^C]*C/,`M${X(-720)} ${Y(top+60)}C`).replace(/C[^C]*$/,''),c.edge,7,.6) +
        `<radialGradient id="within" gradientUnits="userSpaceOnUse" cx="${round(at0)}" cy="${head}" r="${wide}"><stop offset="0" stop-color="${c.inside[0]}"/><stop offset=".34" stop-color="${c.inside[1]}"/><stop offset="1" stop-color="${c.inside[2]}"/></radialGradient>` + path(door,'url(#within)',line(),6) + stones([[-wide-20,line0+30],[-wide-26,line0-reach*.35],[-wide*.76,top+34],[-wide*.32,top-8],[wide*.04,top-22],[wide*.38,top-4],[wide*.8,top+40],[wide+26,line0-reach*.33],[wide+20,line0+30]].map(([x,y]): At => [m+x!,y!]),phone ? 24 : 21,phone ? 78 : 104,c.stones)),
      ...c.grown(m,h,top), holds(-1), holds(1), body, ...age,
      all(things() + heap(-20,w+20,mound0,h,c.ground) +
        `<linearGradient id="deep" x2="0" y2="1"><stop offset="0" stop-color="${c.ground}" stop-opacity="0"/><stop offset="1" stop-color="${c.ground}" stop-opacity=".82"/></linearGradient>` + path(`M0 ${Y(line0)}H${w}V${h}H0Z`,'url(#deep)')),
      ...hermit(w-(phone ? 150 : 204),mound0,phone ? .9 : .78),
      ...[shines(w*.72,h*.8,22,12700,0), shines(w*.33,h*.79,18,17300,9100), shines(w*.93,h*.74,24,10900,4700)].map(piece => ({ ...piece, only: true as const })),
      ...rising((x,y,k) => bubbles([x,y,k]),[[round(w*.955),Y(line0-40),7],[round(w*.045),Y(line0-90),6]],{ up: 260, ms: 12100 }).map(piece => ({ ...piece, only: true as const })),
      alive(standHer(act,150,Y(h-154),270,{ arms: { [act === 'bottom' ? 5 : 4]: { to: pay } } }),{ from: 1200, ways: [{ ms: 3900, back: true, ease: 'ease-in-out', about: [150,Y(h-70)], steps: [{ tall: .988 },{ tall: 1.018, turn: .5 }] }] }),
    ]
  })
}
