import { again, define, faint, food, glow, gradient, ledge, oval, p, path, sequence, stand, standHer, stroke, swim, trail, use, water } from '../unknowns/kit.ts'
import { bare, gate, hoops, under } from './bones.ts'
import { coral, mound, pipes, star } from './growth.ts'
import { alive, flat, hangs, moves, still, type Piece, type Way } from '../alive.ts'
import { hollis } from './hollis.ts'
import { flecks } from './water.ts'

export function snow(n: number, seed: number) {
  const r = sequence(seed)
  return Array.from({ length: n },() => { const k = 2+5*r()*r(); return oval(r()*1960,r()*980,k*1.2,k,p.pearl,.3+.5*r()) }).join('')
}

/** The silt drifted up in front, over the feet of what stands in it. */
const bank = () => gradient('drift',['#efe8ee','#a596b3','#5d5170']) + path('M-20 846C120 800 300 788 460 822C700 866 900 856 1080 838C1300 812 1480 800 1640 806C1780 812 1900 836 1990 826V1020H-20Z','url(#drift)') + stroke('M-20 846C120 800 300 788 460 822C700 866 900 856 1080 838C1300 812 1480 800 1640 806C1780 812 1900 836 1990 826',p.pearl,6,.8)

/** One of her eggs, somebody in it already. */
const egg = define('egg',path('M0 -30C10 -22 21 -2 19 12C17 28 8 34 0 34C-8 34 -17 28 -19 12C-21 -2 -10 -22 0 -30Z','#fff3d2','#b58a9a',3) + path('M-11 8C-12 -4 12 -4 11 8C13 20 7 28 0 28S-13 20 -11 8Z','#e7a3bd') + oval(-5,10,4,4,p.pupil) + oval(6,10,4,4,p.pupil) + oval(-7,-8,3,6,p.foam))
/** A string of them, hung by its top; `n` pairs long. */
const string = (id: string, n: number) => define(id,stroke(`M0 -8V${n*34+4}`,'#f6e6cf',4) + Array.from({ length: n },(_,i) => use('egg',-15,30+i*34,1,16) + use('egg',15,46+i*34,1,-16)).join('') + use('egg',0,50+n*34))
const spark = define('spark',glow(0,0,66,42,p.glow,.8) + path('M-34 0L-52 -15L-46 0L-52 15ZM-36 0Q-10 -21 22 -13Q38 -8 42 1Q32 15 6 15Q-18 13 -36 0Z','#24524a','#393f4b',3) + path('M-28 4Q6 18 39 3Q28 15 6 15Q-14 13 -28 4Z',p.glow) + oval(24,-3,6,6,p.foam) + oval(25,-3,3,3,p.pupil))
const gold = '#ffe08a'

const { round } = Math
/** Drifting past far off, faint: Old Hollis, whole. */
const passes = (x: number, y: number, k: number, angle: number, seen: number, by: Way): Piece => moves(faint(flat(hollis(x,y,k,angle)),seen),[round(x-1500*k),round(y-700*k),round(3000*k),round(1400*k)],by)

export const end = {
  // Somewhere soft: Maren under the whale's jaw, her eggs hung from the bone, and no crab comes past Bosun: one tries, he
  // leans to it, and it goes back up.
  won: () => {
    const hung = ([[.25,5],[.3,4],[.345,6],[.39,4],[.43,5],[.57,5],[.61,4],[.655,6],[.7,4],[.75,5]] as const).map(([t,n]) => ({ n, at: under(t) }))
    const lights = trail([[-60,420],[180,150],[560,40],[980,-10],[1400,40],[1780,150],[2020,420]],38).map((s,i) => swim('spark',s.x,s.y+(i%3-1)*34,.55+.2*(i%2),s.angle,.95))
    const TRY = 9400
    const climber = alive(stand('hairy_crab','bottom',1590,470,200,{ angle: 68, flip: true }),{ ms: 2300, ways: [{ ms: TRY, ease: 'ease-in-out', about: [1590,470], steps: [{},{ at: .3 },{ at: .5, x: -34, y: 46, turn: 5 },{ at: .6, x: -36, y: 50, turn: 5 },{ at: .68, x: 6, y: -8, turn: -2 },{}] }] })
    return [
      still(water('bottom',{ pool: [980,520,1100,560], far: ['fight',.4], foot: .1, top: .85, shine: .8, light: '#e8b27a' }) + glow(980,470,720,520,gold,.9)),
      passes(1524,196,.18,2,.5,{ ms: 60000, once: true, ease: 'linear', steps: [{ x: 40 },{ x: -240, y: 10 }] }), ...flecks(24,6),
      still(ledge('bottom',[[-20,700],[420,690],[980,684],[1500,690],[1990,704]]) + hoops(4,980,600)),
      moves(glow(980,470,420,360,'#fff6d0',.9),[540,90,880,760],{ ms: 4600, back: true, ease: 'ease-in-out', about: [980,470], steps: [{ seen: .8, size: .97 },{ size: 1.03 }] }),
      ...[0,1,2].map(i => moves(spark + lights.filter((_,j) => j%3 === i).join(''),[-130,-120,2220,680],hangs(16,7,4200+700*i,1500*i))),
      moves(hung.map(({ n, at: [x,y] }) => glow(x,y+20*n+20,70,40+22*n,gold,.55)).join(''),[260,80,1440,760],{ ms: 3300, back: true, ease: 'ease-in-out', steps: [{ seen: .62 },{ seen: 1 }] }),
      ...hung.map(({ n, at: [x,y] },i) => moves(egg + string(`string${n}`,n) + use(`string${n}`,x,y,.92,i%2 ? 3 : -3),[x-70,y-20,140,40*n+90],{ ms: 3600+260*(i*3%7), from: 900*i, back: true, ease: 'ease-in-out', about: [x,y], steps: [{ turn: -2.4 },{ turn: 2.4 }] })),
      still(gate()),
      alive(standHer('bottom',980,535,490,{ arms: { 0: { to: [[840,490],[762,410],[750,330],[790,290]] }, 5: { to: [[1120,570],[1206,500],[1232,390],[1196,310]] }, 1: { to: [[850,600],[760,640],[700,600],[726,556]] } } }),{ ways: [{ ms: 4200, back: true, ease: 'ease-in-out', about: [980,690], steps: [{ tall: .988 },{ tall: 1.016, turn: .5 }] }] }),
      { ...climber, art: again(climber.art,'climber') },
      alive(stand('bosun','bottom',1400,622,320),{ from: 1200, ways: [{ ms: TRY, ease: 'ease-in-out', about: [1400,700], steps: [{},{ at: .42 },{ at: .58, x: 34, y: -16, turn: -7 },{ at: .74, x: 34, y: -16, turn: -7 },{}] }, hangs(3,3,4300)] }),
      alive(stand('whisk','bottom',590,600,210,{ angle: -24 }),{ ms: 3200, ways: [hangs(6,7,1900)] }), alive(stand('sea_pigs','bottom',190,668,350)), alive(stand('vent_octopus','bottom',392,520,120),{ ways: [hangs(2,8,3700)] }), alive(stand('isopod','bottom',1748,700,250,{ flip: true })),
      still(bank()), alive(stand('hairy_crab','bottom',600,706,190),{ from: 800 }), still(food(790,730,20) + food(1190,724,18) + food(1600,748,20)),
    ]
  },
  // Years on, without her. The bones are a reef, and Old Hollis still comes by, and goes on.
  lost: () => [
    still(water('bottom',{ pool: [900,420,980,420], far: ['fight',.35], foot: .35, top: 1, shine: .55, light: '#a9b8dc' })),
    passes(1430,290,.52,3,.42,{ ms: 80000, once: true, ease: 'cubic-bezier(.2,.5,.6,1)', steps: [{ x: 80 },{ x: -620, y: 26, turn: -1 }], about: [1430,290] }),
    still(snow(50,12)), ...flecks(26,31,{ y: -150, ms: 16000, color: p.pearl }),
    still(ledge('bottom',[[-20,730],[420,716],[980,712],[1500,730],[1990,760]]) + faint(coral(1010,740,.9,'#a5668f','#e1bacc',5),.8) + bare() + mound(840,790,.8,'#8c6f9c','#d9c2dc') + coral(300,800,1,'#c2607f','#f5b9c4',3) + coral(1250,800,.8,'#7f86b8','#c5cdf0',9) + pipes(960,800,.7,'#b98a5a','#ead6b0','#5a3d4a') + pipes(1640,800,.55,'#8f7fb5','#dccdee','#3f3360') + mound(130,812,.8,'#6f8f8a','#c5dccb')),
    alive(stand('sea_lily','bottom',600,400,190),{ ways: [{ ms: 5200, back: true, ease: 'ease-in-out', about: [600,500], steps: [{ turn: -2 },{ turn: 2 }] }] }), alive(stand('feather_star','bottom',1010,372,120),{ ways: [hangs(1,2,3900)] }), alive(stand('tube_worms','bottom',1430,730,150)),
    still(star(470,540,20,'#d9785a',-20) + star(1330,560,16,'#d9785a',30) + bank()),
  ],
} satisfies Readonly<Record<string,() => readonly Piece[]>>
