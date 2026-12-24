import { sequence } from '../palette.ts'
import type { Animal } from '../figures.ts'
import { alive, hangs, moves, still, together, type Box, type Piece, type Way } from '../alive.ts'
import { bubbles, cos, define, faint, glow, gradient, oval, p, path, PI, round, shade, sin, stand, standHer, stroke, swim, use, water } from '../unknowns/kit.ts'
import { coral, mound, pipes, star, weed } from './growth.ts'
import { FLUSH, carmine } from './carmine.ts'
import { hollis } from './hollis.ts'
import { flecks, rising, shafts } from './water.ts'
import { whale } from './whale.ts'

const { atan2, hypot } = Math

/** The end of the shelf, sunlit on top and hollow under its lip, with what grows there. */
function brink() {
  const top = 'M-20 520C140 500 300 512 440 508C560 506 650 524 706 566'
  const rock = top + 'C716 596 690 616 640 620C590 634 566 668 584 706C610 740 602 770 560 786C520 812 520 850 540 890C552 940 530 980 500 1020H-20Z'
  return gradient('rock',['#a7b765','#5d8455','#2c5a48','#173a38']) + path(rock,'url(#rock)',p.ink,6) + `<clipPath id="brink"><path d="${rock}"/></clipPath><g clip-path="url(#brink)">` +
    path('M-20 640Q160 610 330 640T640 620L720 640L700 700Q560 660 420 690T-20 700Z','#1c4438').replace('/>',' opacity=".35"/>') + path('M-20 800Q200 760 380 790T600 770V830Q420 850 300 836T-20 880Z','#12302f').replace('/>',' opacity=".4"/>') +
    stroke('M40 560q60 30 40 90M240 556q-20 50 30 76M420 550q40 30 24 70M560 552q-10 34 40 56',p.ink,5,.3) + '</g>' +
    stroke(top,p.core,9,.8) + pipes(84,522,.9,'#d99a4a','#f3d9a0','#7a4a2e') + coral(640,540,.62,'#d9607c','#ffc3cb',3) + mound(330,516,.5,'#7fae6a','#d6e39a') + star(640,592,20,'#e8894a',14)
}

/** A weed that leans with the water; `pushed`: what a large one going by does to it first. */
function leaning(x: number, y: number, h: number, lean: number, leaf: string, ms: number, a = 1, pushed: readonly Way[] = []): Piece {
  const half = Math.round(h*.45+Math.abs(lean))
  return moves(weed(x,y,h,lean,['#3f7d4a',leaf],a),[x-half,y-h-20,2*half,h+30],...pushed.map(w => ({ ...w, about: [x,y] as const })),{ ms, back: true, ease: 'ease-in-out', about: [x,y], steps: [{ lean: -3, turn: -1 },{ lean: 3.4, turn: 1.4 }] })
}

/** The shelf's side, going down past them. */
const wall = () => gradient('wall',['#6f8f58','#2f5c49','#173a38']) +
  path('M-20 250C60 270 96 330 84 400C120 470 70 520 96 600C130 690 84 740 108 830C130 900 96 960 110 1020H-20Z','url(#wall)',p.ink,6) + coral(84,604,.4,'#d9607c','#ffc3cb',9)

/** One of the many far off, only its outline. */
const small = define('small',path('M-30 -13L-17 -4Q8 -18 32 0Q12 16 -17 4L-30 13L-24 0Z','#16403c'))

const red = path('M-20 -11Q-14 0 -20 11L-13 12Q-6 0 -13 -12ZM-4 -13Q3 0 -4 13L3 12Q9 0 3 -12Z',p.red)
/** One of the pack in a crowd, its arms to the right; as it flashes, red; and that red alone, to lay over one. */
export const dart = `<defs><g id="dart">${path('M-46 0L-34 -17L-20 -11Q4 -14 16 -8Q22 -4 22 0Q22 4 16 8Q4 14 -20 11L-34 17Z','#ede4e9',p.ink,2.4) + stroke('M20 -5Q34 -14 46 -8M22 -2Q36 -4 50 -1M22 2Q36 5 49 6M20 5Q32 14 44 14',p.ink,5) + stroke('M20 -5Q34 -14 46 -8M22 -2Q36 -4 50 -1M22 2Q36 5 49 6M20 5Q32 14 44 14','#dccbdc',2.6) + oval(14,-1,6,6,p.ink) + oval(15,-2,2,2,p.foam)}</g>` +
  `<g id="flashes">${glow(-8,0,54,34,'#ff5a6e',.6)}${red}</g><g id="flash">${glow(-8,0,54,34,'#ff5a6e',.6)}<use href="#dart"/>${red}</g></defs>`

/** How far the flash of one of the pack is seen, `late` ms after Carmine's own (carmine.ts). */
const answers = (late: number): Way => ({ ...FLUSH, from: FLUSH.from-late, steps: [{ seen: .3 },{ at: .015, seen: 1 },{ at: .045, seen: .35 },{ at: .075, seen: 1 },{ at: .24, seen: .3 },{ seen: .3 }] })

/** How long the whale takes to come down into the picture (heard as `ui.whale`, audio/patches.ts), and Hollis to swim into the next. */
const FALLS_MS = 5200, COMES_MS = 3600
type Pictured = () => readonly Piece[]
export const shelf = {
  // The whale comes down out of the light past the shelf's edge, longer than their whole ledge, her shadow going over them and
  // the water she moves through the weed, and is not stopped: she sinks for as long as they look, and Whisk goes a little way
  // after her. Regression (the first ten minutes as film, 2026-12-24): she hung there as they said that she was going down.
  'intro_1': () => {
    const falls: Way = { ms: FALLS_MS, once: true, ease: 'cubic-bezier(.3,.52,.5,1)', steps: [{ x: 190, y: -610, turn: 8 },{}], about: [1275,480] }
    const pushed: Way = { ms: FALLS_MS, once: true, ease: 'ease-in-out', steps: [{},{ at: .22, lean: -9, turn: -5 },{ at: .5, lean: 5, turn: 2.5 },{ at: .74, lean: -2, turn: -1 },{}] }
    const sinks: Way = { ms: 75000, once: true, ease: 'cubic-bezier(.16,.42,.6,1)', steps: [{ x: 14, y: -34, turn: .8 },{ x: -70, y: 350, turn: -5 }], about: [1275,480] }
    return [
      still(water('blue',{ pool: [1180,330,900,420], far: ['fight',.3], foot: 1, shine: .7 }) + glow(1290,300,760,330,p.foam,.7)),
      ...shafts(1150,1500), ...flecks(20,5,{ box: [820,40,1020,620], y: 170 }),
      moves(whale(1275,480,.88,-19),[600,20,1360,900],sinks,falls,hangs(0,5,5200,0,.35,[1275,480])),
      ...together(rising((x,y,r) => bubbles([x,y,r]),[[1010,250,18],[1040,196,11],[1022,150,24],[1420,150,14],[1444,96,22],[1190,210,13]]),{ ...sinks, steps: [{},{ x: -40, y: 190 }] },{ ...falls, steps: [{ x: 60, y: -380 },{}] }),
      leaning(70,540,430,60,'#5c9a4e',4700,1,[pushed]), leaning(180,520,300,-50,'#6fae52',3900,1,[pushed]),
      still(brink(),[-20,380,760,640]),
      alive(stand('bosun','blue',232,416,290),{ from: 2100, ways: [hangs(3,3,4100)] }),
      alive(standHer('blue',486,394,350,{ arms: { 4: { to: [[576,392],[656,404],[716,380],[752,336],[744,300]] } } }),{ ways: [{ ms: 3800, back: true, ease: 'ease-in-out', about: [486,500], steps: [{ tall: .985 },{ tall: 1.02, turn: .6 }] }] }),
      alive(stand('whisk','blue',812,250,200,{ angle: 22 }),{ ms: 3600, ways: [
        { ms: FALLS_MS, once: true, ease: 'ease-in-out', about: [812,250], steps: [{},{ at: .14 },{ at: .32, x: -70, y: -38, turn: -12 },{ at: .7, x: -24, y: -10, turn: -3 },{}] },
        { ms: 11000, from: 9200, ease: 'ease-in-out', about: [812,250], steps: [{},{ at: .3 },{ at: .4, x: 96, y: 66, turn: 9 },{ at: .62, x: 108, y: 84, turn: 14 },{ at: .8, x: -8, y: -4, turn: -3 },{}] }, hangs(5,6,1900)] }),
      { ...moves(glow(520,420,900,430,'#04202a',.85),[-400,-30,1860,920],{ ms: FALLS_MS, once: true, ease: 'linear', steps: [{ x: 420, y: -560, seen: .2 },{ at: .3, x: 180, y: -120, seen: 1 },{ at: .62, x: 0, y: 260, seen: .7 },{ x: -60, y: 560, seen: 0 }] }), only: true },
    ]
  },
  // Old Hollis, close by and in no hurry, and under him the whole blue closing in on the whale. Maren has made up her mind.
  'intro_2': () => {
    const r = sequence(729), [X,Y] = [1130,668]
    const crowd = ['','','']
    for (let i=0; i<150; i++) {
      const a = PI*(.02+.96*r()), d = 250+800*r()**.8, x = X+d*cos(a)*1.25, y = Y+20+d*sin(a)*.5
      crowd[i%3] += swim('small',x,y,(.4+1.1*r())*(.5+d/900),round(atan2(Y-y,X-x)*180/PI+(r()-.5)*16),.3+.5*r())
    }
    // Each crowd goes for the whale by fits and starts, and none turns back.
    const closes = (i: number): readonly Way[] => [{ ms: 60000+9000*i, once: true, ease: 'cubic-bezier(.1,.5,.5,1)', about: [X,Y], steps: [{ size: 1.1+.03*i },{ size: .82 }] }, hangs(7-3*i,4,1700+500*i,900*i,.5,[X,Y])]
    const nears = (id: Animal, x: number, y: number, w: number, a = .72): Piece => {
      const left = x > X, d = hypot(X-x,Y-y), [u,v] = [(X-x)/d,(Y-y)/d], half = round(w*.62), box: Box = [x-half,y-half,2*half,2*half]
      return moves(faint(shade(id,'blue',x,y,w,'#103532',{ flip: left, angle: round(atan2(Y-y,X-x)*180/PI)+(left ? 180 : 0) }),a),box,
        { ms: 48000, once: true, ease: 'cubic-bezier(.12,.5,.5,1)', steps: [{ x: -80*u, y: -80*v },{ x: 110*u, y: 90*v }] }, hangs(5,5,2100+3*w,7*w,1.6,[x,y]))
    }
    return [
      still(water('blue',{ pool: [1000,330,1000,430], foot: .8, shine: .8 }) + glow(1230,250,900,330,p.core,.7) + glow(X,Y,560,250,p.foam,.8)),
      ...shafts(1000,1700), ...crowd.map((all,i) => moves(small + all,[-20,560,2000,440],...closes(i))),
      nears('blue_shark',560,860,300), nears('broadbill',1590,830,430,.8), nears('pack_squid',1770,640,240,.6), nears('blue_shark',1010,950,260,.6), nears('lancetfish',780,760,170,.55), nears('pack_squid',1400,930,260,.7),
      moves(whale(X,Y,.36,-14),[X-280,Y-190,560,380],{ ms: 60000, once: true, ease: 'cubic-bezier(.2,.5,.6,1)', about: [X,Y], steps: [{ y: -10 },{ y: 56, size: .9, turn: -3 }] },hangs(0,3,4700)),
      ...flecks(12,26,{ box: [X-140,Y-260,420,260], y: 90, ms: 9000 }),
      ...together(hollis(1230,304,1.03,-3),{ ms: 13000, from: 6500, back: true, ease: 'ease-in-out', about: [1230,304], steps: [{ x: 26, y: -6, turn: .5 },{ x: -20, y: 7, turn: -.7 }] },{ ms: COMES_MS, once: true, ease: 'cubic-bezier(.2,.6,.35,1)', about: [1230,304], steps: [{ x: 900, y: -60, turn: 5 },{}] }),
      leaning(40,330,330,90,'#5c9a4e',4300,.9), still(wall(),[-20,230,170,790]),
      alive(stand('whisk','blue',262,330,190,{ recoil: .6 }),{ ms: 3300, ways: [hangs(5,6,2100)] }),
      alive(stand('bosun','blue',290,610,300,{ angle: -4 }),{ from: 1600, ways: [hangs(3,4,4300)] }),
      alive(standHer('blue',452,440,360,{ arms: { 5: { to: [[552,480],[642,540],[712,566],[786,556]] } } }),{ from: 3000, ways: [{ ms: 4100, back: true, ease: 'ease-in-out', about: [452,440], steps: [{ x: -3, y: 3, tall: .988 },{ x: 5, y: -4, tall: 1.016, turn: 1 }] }] }),
    ]
  },
  // The pack goes round them, hundreds of them, and Carmine comes out of it to say whose the whale is: he goes red, and red runs through all of them. Maren has seen big.
  'intro_3': () => {
    const r = sequence(447), [X,Y] = [560,440]
    // By quarters round her, each with its red apart: the ones nearest him answer first.
    const quarters = ([[900,460,1080],[860,-20,1120],[-20,460,1120],[-20,-20,1080]] as const).map(([x,y,w],i) => ({ box: [x,y,w,y < 0 ? 680 : 580] as Box, late: [140,260,430,560][i]!, all: '', red: '' }))
    for (let i=0; i<560; i++) {
      const u = r(), d = 1+2.1*u**.8, a = 2*PI*r(), x = X+470*d*cos(a), y = Y+330*d*sin(a)
      if (x < -60 || x > 2020 || y < -50 || y > 1050) continue
      const put = [x,y,.34+.7*u+.14*r(),atan2(330*cos(a),-470*sin(a))*180/PI+(r()-.5)*20,false,.4+.6*u] as const
      const q = quarters[(y > 560 ? 0 : 1)+(x > (y > 560 ? 1000 : 960) ? 0 : 2)]!
      q.all += use('dart',...put)
      if (i%4 === 0) q.red += use('flashes',...put)
    }
    const round3 = (i: number): Way => { const [u,v] = ([[-1,.5],[-.6,-1],[.6,1],[1,-.5]] as const)[i]!; return hangs(13*u,10*v,5200+600*i,1300*i,1.1,[X,Y]) }
    const scout = (x: number, y: number, k: number, angle: number, flip: boolean, i: number) => { const a = (flip ? 180+angle : angle)*PI/180; return alive(stand('pack_squid','blue',x,y,460*k,{ angle, flip }),{ from: 1700*i, ways: [hangs(16*cos(a),16*sin(a),2600+400*i,900*i,1.5,[x,y])] }) }
    return [
      still(water('blue',{ pool: [X,Y,560,380], foot: 1, top: .85, shine: .62 }) + glow(1420,360,760,420,'#e0566a',.34) + glow(X,Y,430,300,p.core,.5)),
      ...quarters.flatMap(({ box, late, all, red },i) => [moves(dart + all,box,round3(i)),moves(dart + red,box,round3(i),answers(late))]),
      scout(150,96,.92,24,false,0), scout(150,800,1.05,-30,false,1), scout(760,850,.8,192,true,2), scout(1010,70,.62,160,true,3),
      ...together(carmine(1330,390,1,-12),{ ms: 9000, once: true, ease: 'cubic-bezier(.12,.6,.3,1)', about: [1330,390], steps: [{ x: 90, y: -26 },{ x: -26, y: 8 }] },hangs(7,5,4300,0,.6,[1330,390])),
      alive(stand('whisk','blue',352,290,210,{ recoil: .8 }),{ ms: 2700, ways: [hangs(5,5,1500)] }),
      alive(stand('bosun','blue',282,500,320),{ ms: 6200, ways: [{ ms: 9000, once: true, ease: 'cubic-bezier(.12,.6,.3,1)', steps: [{ x: -46 },{ x: 18, y: 4 }] },hangs(3,3,3700)] }),
      alive(standHer('blue',560,450,390,{ arms: { 1: { to: [[470,500],[410,520],[366,480],[380,440]] }, 5: { to: [[660,500],[730,520],[776,476],[756,436]], front: true } } }),{ ms: 6400, ways: [{ ms: 3300, back: true, ease: 'ease-in-out', about: [560,450], steps: [{ y: 3, tall: .985 },{ x: -4, y: -3, tall: 1.018 }] }] }),
    ]
  },
} satisfies Readonly<Record<string,Pictured>>
