import { actor, again, define, faint, food, glow, gradient, ledge, lit, octopus, oval, p, path, sequence, stroke, swim, trail, use, water, type Picture } from '../unknowns/kit.ts'
import { bare, gate, hoops, under } from './bones.ts'
import { coral, mound, pipes, star } from './growth.ts'
import { flat } from '../alive.ts'
import { hollis } from './hollis.ts'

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

export const end = {
  // Somewhere soft: Maren under the whale's jaw, her eggs hung from the bone, and no crab comes past Bosun.
  won: () => {
    const strings = ([[.25,5],[.3,4],[.345,6],[.39,4],[.43,5],[.57,5],[.61,4],[.655,6],[.7,4],[.75,5]] as const).map(([t,n],i) => { const [x,y] = under(t); return glow(x,y+20*n+20,70,40+22*n,gold,.55) + use(`string${n}`,x,y,.92,i%2 ? 3 : -3) }).join('')
    const lights = trail([[-60,420],[180,150],[560,40],[980,-10],[1400,40],[1780,150],[2020,420]],38).map((s,i) => swim('spark',s.x,s.y+(i%3-1)*34,.55+.2*(i%2),s.angle,.95)).join('')
    return lit(water('bottom',{ pool: [980,520,1100,560], far: ['fight',.4], foot: .1, top: .85, shine: .8, light: '#e8b27a' }) + glow(980,470,720,520,gold,.9) + faint(flat(hollis(1524,196,.18,2)),.5) + snow(70,6) +
      ledge('bottom',[[-20,700],[420,690],[980,684],[1500,690],[1990,704]]) + hoops(4,980,600) + glow(980,470,420,360,'#fff6d0',.9) + spark + lights + egg + [3,4,5,6].map(n => string(`string${n}`,n)).join('') + strings + gate() +
      octopus('bottom',980,535,490,{ arms: { 0: { to: [[840,490],[762,410],[750,330],[790,290]] }, 5: { to: [[1120,570],[1206,500],[1232,390],[1196,310]] }, 1: { to: [[850,600],[760,640],[700,600],[726,556]] } } }) +
      again(actor('hairy_crab','bottom',1590,470,200,{ angle: 68, flip: true }),'climber') + actor('bosun','bottom',1400,622,320) + actor('whisk','bottom',590,600,210,{ angle: -24 }) + actor('sea_pigs','bottom',190,668,350) + actor('vent_octopus','bottom',392,520,120) + actor('isopod','bottom',1748,700,250,{ flip: true }) + bank() + actor('hairy_crab','bottom',600,706,190) + food(790,730,20) + food(1190,724,18) + food(1600,748,20))
  },
  // Years on, without her. The bones are a reef, and Old Hollis still comes by.
  lost: () => lit(water('bottom',{ pool: [900,420,980,420], far: ['fight',.35], foot: .35, top: 1, shine: .55, light: '#a9b8dc' }) + faint(flat(hollis(1430,290,.52,3)),.42) + snow(110,12) + ledge('bottom',[[-20,730],[420,716],[980,712],[1500,730],[1990,760]]) +
    faint(coral(1010,740,.9,'#a5668f','#e1bacc',5),.8) + bare() + mound(840,790,.8,'#8c6f9c','#d9c2dc') + coral(300,800,1,'#c2607f','#f5b9c4',3) + coral(1250,800,.8,'#7f86b8','#c5cdf0',9) + pipes(960,800,.7,'#b98a5a','#ead6b0','#5a3d4a') + pipes(1640,800,.55,'#8f7fb5','#dccdee','#3f3360') + mound(130,812,.8,'#6f8f8a','#c5dccb') +
    actor('sea_lily','bottom',600,400,190) + actor('feather_star','bottom',1010,372,120) + actor('tube_worms','bottom',1430,730,150) + star(470,540,20,'#d9785a',-20) + star(1330,560,16,'#d9785a',30) + bank()),
} satisfies Readonly<Record<string,Picture>>
