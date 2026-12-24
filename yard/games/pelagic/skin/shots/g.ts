import { along, animal, at, band, beams, burst, coat, cord, eye, falling, food, freckles, glow, inked, lilac, line, oval, p, path, ring, scene, sequence, shape, stroke, type At, type Scenes } from '../scenes/kit.ts'
import { lidded, trunk } from './kit.ts'

const { round, sin, cos, PI } = Math
const list = (n: number) => Array.from({ length: n },(_,i) => i)
const faint = (art: string, a: number) => art.replace('/>',` opacity="${a}"/>`)
const laid = (points: readonly At[], steps = 3) => `M${along(points,steps).map(q => `${round(q.x)} ${round(q.y)}`).join('L')}`
/** The same path twice, its outline and then its colour: what is made of strokes alone. */
const drawn = (id: string, wide: number, color: string, t = '', rim = 22) => {
  const one = (c: string, w: number) => `<use href="#${id}"${t && ` transform="${t}"`} stroke="${c}" stroke-width="${w}"/>`
  return one(line(),wide+rim) + one(color,wide)
}
const kept = (id: string, d: string) => `<defs><path id="${id}" d="${d}" fill="none" stroke-linecap="round"/></defs>`

/** A feathered arm along these points: its barbs lean to the tip, `long` where they are longest. */
const quill = (points: readonly At[], long: number, steps = 5) => laid(points,steps) + along(points,steps).filter(q => q.t > .1).map(({ x,y,u,v,t }) => {
  const l = long*sin(PI*(.18+.76*t)), fx = v*l*.7, fy = -u*l*.7
  return `M${round(x+u*l+fx)} ${round(y+v*l+fy)}L${round(x)} ${round(y)}L${round(x-u*l+fx)} ${round(y-v*l+fy)}`
}).join('')
/** That arm as often as `all` says, each with its turn, its length and its colour; those that lean left are its mirror image. */
const fan = (id: string, all: readonly (readonly [turn: number, k: number, color: string])[], x: number, y: number, wide: number) =>
  all.map(([a,k,c]) => drawn(id,wide,c,`translate(${x} ${y}) rotate(${a}) scale(${a < 0 ? -k : k} ${k})`)).join('')

/** Arms that fork and fork again round `x`,`y`, `wide` times as far to the sides as up, each in a slice of its own so that none crosses another: one path for each order, thick to thin, and the last of them curl. Nothing grows where `free` says so. */
function net(x: number, y: number, wide: number, rings: readonly number[], turn: number, free: (at: At) => boolean) {
  const r = sequence(29), d = rings.slice(1).map(() => ''), on = (a: number, l: number): At => [round(x+wide*l*cos(a)),round(y+l*sin(a))]
  const go = (a: number, half: number, n: number, from: number) => {
    const b = a+(r()-.5)*half*.7, near = rings[n]!, far = rings[n+1]!*(.94+.12*r()), end = on(b,far)
    if (n > 1 && free(end)) return
    d[n] += `M${on(from,near)}Q${on(from+(from-b)*.25,near+(far-near)*.6)} ${end}`
    if (n > d.length-3) { const c = b+(half > 0 && r() < .5 ? 1.5 : -1.5); d[n] += `q${round(34*cos(b))} ${round(34*sin(b))} ${round(26*cos(b)+30*cos(c))} ${round(26*sin(b)+30*sin(c))}` }
    if (n < d.length-1) for (const k of [-1,1]) go(a+k*half/2,half/2,n+1,b)
  }
  for (const i of list(5)) go(turn+i*2*PI/5,PI/5,0,turn+i*2*PI/5)
  return d
}

/** A hoop of fire that hangs in the water, seen a little from the side, its tongues blown back to the left; `near` is only its side near us, to lay over what goes through it. */
function hoop(x: number, y: number, rx: number, ry: number, near = false) {
  const half = `A${rx} ${ry} 0 0 1 ${x} `, d = `M${x} ${y-ry}${half}${y+ry}${near ? '' : `${half}${y-ry}Z`}`, on = (a: number, k = 1): At => [round(x+rx*k*cos(a)),round(y+ry*k*sin(a))]
  /** Each tongue stands on the hoop and bends up as it goes back. */
  const fire = (k: number) => [[1.62,60],[2.02,120],[2.5,80],[2.92,140],[3.4,90],[3.86,130],[4.3,90],[4.72,60]].map(([a,l]) => { const [u,v] = on(a!-.24*k), [s,t] = on(a!+.24*k), b = l!*k; return `M${u} ${v}Q${u-b*.5|0} ${v} ${(u+s)/2-b|0} ${(v+t)/2-b*.5|0}Q${s-b*.5|0} ${t} ${s} ${t}Z` }).join('')
  const ring = (c: string, w: number) => path(d,'none',c,w)
  return near ? ring(line(),56) + ring('#ff8a1e',34) + ring('#ffe98a',14) : shape(fire(1),'#f2551c',12) + ring(line(),56) + path(fire(1),'#f2551c') + ring('#ff8a1e',34) + path(fire(.55),'#ffb52a') + ring('#ffe98a',14)
}

/** The hatchetfish from the side: an axe with an eye on top. */
const axe = () => shape('M-190 10L-370 -120L-310 10L-370 140L-180 40Z',coat('#87959f'),12) + shape('M-150 -60L-130 -270L-30 -310L40 -190Z',coat('#87959f'),12) + path('M-200 0L-150 -70L-40 -190L130 -200L230 -130L250 20L200 210L160 290L-50 300L-80 180L-190 50Z',coat('#87959f','#5f707c')) +
  path('M-150 40L-60 -40L90 -10L240 -60L250 20L200 210L160 290L-50 300L-80 180Z','#f6fafc') + path('M90 -10L240 -60L250 20L200 210L120 130ZM-150 40L-60 -40L-20 180L-80 180Z','#c9d6dd') +
  path(ring(-20,258,15,25)+ring(32,258,15,25)+ring(84,256,15,25)+ring(134,250,15,25),'#bfe352') + shape('M-200 0L-150 -70L-40 -190L130 -200L230 -130L250 20L200 210L160 290L-50 300L-80 180L-190 50Z','none') + shape('M46 -200Q50 -20 114 -10Q178 -20 182 -200Z',coat('#425a56'),12) + eye(114,-212,88,[.02,-.26])

const herring = () => shape('M-110 0Q-40 -44 50 -36Q104 -18 116 4Q90 36 20 38Q-60 32 -104 8L-150 44L-138 2L-154 -40Z',coat('#f2f6ec','#b3cbc6'),9) + path('M-100 0Q-30 -40 50 -32Q90 -20 108 -4Q20 -14 -100 0Z','#64908a') + oval(80,0,15,15,line()) + oval(77,-4,6,6,p.foam)
/** `n` herring nose to tail along an oval round the middle, `k` their size, `lean` how far they turn in from its rim. */
const round_ = (n: number, rx: number, ry: number, k: number, lean: number, from = 0) => list(n).map(i => {
  const a = from+i*2*PI/n, turn = Math.atan2(ry*cos(a),-rx*sin(a))*180/PI
  return `<use href="#h" transform="translate(${round(800+rx*cos(a))} ${round(400+ry*sin(a))}) rotate(${round(turn+lean+(i%3-1)*5)}) scale(${k})"/>`
}).join('')

/** The opah, its nose at the right: cut by the top and the foot of the picture. */
function opah() {
  const dots = [[700,300,26],[770,180,34],[850,120,28],[780,300,26],[930,210,34],[1050,130,26],[800,640,36],[930,610,28],[900,730,30],[1040,690,34],[1060,560,24],[1150,620,28],[1010,330,22]] as const
  return shape('M610 330Q540 350 500 360Q420 300 370 190Q340 300 400 400Q340 500 370 610Q420 500 500 440Q540 450 610 470Z',coat(p.red,p.wine)) + shape('M1080 50Q880 -90 560 -40Q700 40 720 190ZM1080 750Q880 880 600 850Q720 760 730 620Z',coat(p.red,p.wine)) +
    shape('M570 400C610 90 860 -40 1060 0C1250 40 1390 230 1420 420C1390 600 1220 770 1040 820C820 850 610 720 570 400Z',coat(p.pink,p.red)) +
    path(dots.map(([x,y,r]) => `M${x} ${y-r}L${x-r*2.6|0} ${y}L${x} ${y+r}Z`).join(''),p.foam+'80') + path(dots.map(([x,y,r]) => ring(x,y,r)).join(''),p.foam) +
    shape('M1070 520Q950 350 720 250Q710 420 790 560Q900 612 990 596Q1066 574 1070 520Z',coat(p.red,p.wine)) + stroke('M980 500L780 330M960 540L790 440M940 566L836 540',p.wine,16) +
    eye(1180,300,112,[.24,.02],p.heat) + shape('M1300 560Q1340 480 1424 420Q1440 470 1400 530Q1360 580 1300 560Z',coat(p.red,p.wine)) + stroke('M1310 556Q1350 500 1420 470',line(),12)
}

const spark = (x: number, y: number, c: string, pale: string) => glow(x,y,166,176,c) + path(burst(x,y,6,80,36,.3),c,line(),9) + path(burst(x,y,6,42,20,.3),pale)
/** One of the coffinfish's feet, that is a hand: four fingers up from the wrist. */
const paw = () => shape('M-74 90Q-90 10 -128 -40Q-150 -96 -108 -102Q-74 -98 -56 -56Q-68 -146 -28 -152Q8 -150 4 -72Q22 -152 58 -142Q88 -128 60 -54Q98 -106 124 -86Q142 -58 98 -10Q74 30 80 90Z',coat('#b98aa8',p.rose))

/** A sea pig from behind, a bladder on fat legs with two horns, `k` its size. The one that looks round shows its mouth at its left side, a ring of little hands. */
function pig(k: number, wide: number, looks = false) {
  const s = (t: string) => t.replace(/-?\d+/g,v => `${round(+v*k)}`), w = round(46*k)
  const legs = (d: string, feet: readonly At[]) => stroke(s(d),line(),w+wide*2) + feet.map(([x,y]) => shape(ring(round(x*k),round(y*k),round(32*k),round(19*k)),coat(p.pearl),wide)).join('') + stroke(s(d),p.pearl,w)
  const horn = (f: number) => shape(s(`M${f*24} -74Q${f*36} -132 ${f*76} -150Q${f*114} -160 ${f*136} -122Q${f*98} -132 ${f*82} -104Q${f*76} -80 ${f*78} -46Z`),coat(p.pink),wide)
  return legs('M-60 40Q-112 60 -112 112M60 40Q112 60 112 98',[[-114,122],[116,108]]) + horn(-1) + horn(1) + shape(ring(0,0,round(104*k),round(90*k)),coat(p.pink,p.pearl),wide) + legs('M-36 78V114M36 78V128',[[-38,122],[38,136]]) +
    (looks ? shape(list(8).map(i => ring(round(k*(-62+42*cos(i*.785))),round(k*(-2+36*sin(i*.785))),round(17*k))).join(''),p.pearl,wide*.7) + oval(-62*k,-2*k,30*k,25*k,p.wine) : '')
}

/** The skate from below, nose up: a white kite with nostrils and a mouth, which are a face; the tip of one wing is folded over and shows her back. */
const belly = (w: number) => shape('M0 -350Q100 -300 250 -190Q400 -130 470 -80L410 140Q250 220 130 290L46 330H-46L-130 290Q-250 220 -380 150Q-540 90 -640 10Q-480 -110 -250 -190Q-100 -300 0 -350Z',coat('#fffaf0','#eccf9e'),w) +
  path('M0 -332Q-100 -286 -250 -174Q-460 -104 -610 8Q-440 -40 -250 -90Q-90 -160 0 -262Q90 -160 250 -90L452 -66L460 -84Q400 -116 250 -174Q100 -286 0 -332Z',p.lilac) +
  shape('M470 -80Q330 -40 190 60Q300 130 410 140Q440 30 470 -80Z',coat(p.lilac),w) + path(ring(330,40,26,18)+ring(396,-6,18,13)+ring(384,86,20,14),'#6d6580') +
  stroke('M-130 -90Q-94 -156 -44 -102M130 -90Q94 -156 44 -102',line(),w*1.9) + shape('M-160 -24Q0 20 160 -24Q120 106 0 110Q-120 106 -160 -24Z',coat(p.wine),w) + path('M-128 -6Q0 26 128 -6L112 32Q0 56 -112 32Z',p.foam) +
  stroke([0,1,2].map(i => `M${-180+i*20} ${120+i*40}q-36 18 -50 42M${180-i*20} ${120+i*40}q36 18 50 42`).join(''),p.rose,w)
/** The purse a pup hatches from: a dark pillow with a horn at each corner, torn open at the top. */
const purse = () => shape('M-170 -56L-112 -20L-56 -62L0 -20L56 -62L112 -20L170 -56Q196 20 170 104Q0 136 -170 104Q-196 20 -170 -56Z',coat('#4a4350','#8a7d6a'))
/** Its four horns, which lie behind it and the pup. */
const horns = () => stroke('M-160 -40Q-236 -60 -232 -130Q-218 -172 -186 -150T-196 -112M160 -40Q236 -56 236 -8Q220 26 196 4M-160 90Q-236 96 -240 40M160 84Q226 84 238 128Q234 166 204 152',line(),24)

const thorns = (all: readonly (readonly [x: number, h: number])[], y: (x: number) => number) => all.map(([x,h]) => at(x,round(y(x)),shape(`M-46 40Q-20 ${round(-h*.4)} 0 ${-h}Q20 ${round(-h*.4)} 46 40Z`,coat(p.pink,'#a0628c')),(x-800)*.02)).join('')

/** The cucumber's hood, a web between ribs, spread round its mouth at 0,0. */
function hood() {
  const n = 12, on = (i: number, k: number) => { const a = (-186+212*i/(n-1))*PI/180; return `${round(540*k*cos(a))} ${round((sin(a) < 0 ? 330 : 400)*k*sin(a))}` }
  return shape(`M0 0L${list(n).map(i => on(i,1)+(i < n-1 ? `Q${on(i+.5,.86)} ` : '')).join('')}Z`,coat(p.red,'#ff9a8a')) + stroke(list(n).map(i => `M0 0L${on(i,.97)}`).join(''),'#ff9d9d',16) +
    shape(list(n).map(i => { const [x,y] = on(i,1).split(' '); return ring(+x!,+y!,26) }).join(''),p.pink,9)
}

export const shots: Scenes = {
  // It turns its edge to you: broad, narrow, gone. The mouth shuts on either side of it.
  hatchetfish: () => scene(['#c4ead0','#6fb494','#2c6b5b'],beams(700,1000,6,260) + at(536,410,axe(),0,.78) + `<g transform="translate(832 410) scale(.26 .78)">${axe()}</g>` +
    path('M1000 130L1500 400L1010 700Q1064 420 1000 130Z','#3b1736') + shape('M1660 -40Q1240 -60 1040 60Q960 110 990 170L1440 420L1660 440Z',coat('#4c6475')) + shape('M1660 860Q1300 860 1080 770Q970 720 1000 650L1440 420L1660 400Z',coat('#4c6475','#b8cbd2')) +
    path('M1000 170L1030 262L1080 210L1112 300L1164 256L1196 338L1246 302L1280 376L1330 356ZM1010 650L1034 560L1086 610L1118 520L1168 562L1200 484L1250 516L1284 446L1334 480Z',p.foam,line(),9) +
    oval(1250,166,62,62,line()) + oval(1250,166,51,51,p.foam) + oval(1222,178,24,24,p.pupil) +
    shape('M1085 206Q1128 420 1085 660Q1042 420 1085 206Z','#f6fafc',11) + path('M1088 240Q1114 420 1088 620Z','#a9bcc6') + eye(1036,232,50,[.1,-.26]) + eye(1134,232,50,[-.1,-.26]),'#ffffff'),
  // From the heart of the ball: a gap opens, an eye looks in, and the gap is closing.
  herring_ball: () => scene(['#c9efd0','#7fc7a4','#3f8f7c'],path('M200 100H1400V700H200Z','#8fa6b6') + path('M200 100H1400V260Q800 130 200 350Z','#5d7387') + lidded(800,410,158,[-.04,.04],'#4a6072',.24,9,p.heat) + stroke('M1170 330Q1130 420 1170 520M1240 330Q1200 420 1236 530',line(),16) +
    path('M0 0H1600V800H0ZM330 400Q560 200 800 192T1280 400Q1040 610 800 620T330 400Z','#143a30').replace('/>',' fill-rule="evenodd"/>') + `<defs><g id="h">${herring()}</g></defs>` + round_(15,540,262,1.1,-8) + round_(15,740,410,1.6,-14,.2) + round_(12,990,560,2.3,-20,.1)),
  // It gets up from the dead: far down in the row of those who stay sitting, one place is empty.
  swimming_cucumber: () => scene(['#6a52a4','#4a3674','#1a1230'],inked('sparks',() => {
    const points: readonly At[] = [[450,612],[560,560],[730,470],[930,330]], body = trunk(points,[44,118,168,170],5), rim = (t: number, k: number) => { const q = body.on(t,k); return `${q.x} ${q.y}` }
    return glow(900,320,900,480,'#ff9aa0',.75) + path('M0 656Q800 610 1600 656V800H0Z','#2c2046') +
      [[90,690,50],[196,682,48],[296,676,46],[1010,668,44],[1120,672,46],[1236,678,48],[1360,684,50],[1490,692,52]].map(([x,y,r]) => shape(ring(x!,y!,r!,r!*.5),coat('#8a77a0'),8)).join('') + oval(420,676,62,24,'#0d081c') + stroke('M352 672Q360 652 420 652T488 672','#8a77a0',12) + stroke('M340 630L310 596M384 616L372 574',p.foam,14,.7) +
      `<g transform="translate(930 330)">` + hood() + '</g>' + list(6).map(i => { const q = body.on(.2+i*.13,1); return cord(`M${q.x} ${q.y}l${round(12+i*3)} ${round(34+i*6)}`,p.pink,16+i*2) }).join('') +
      shape(body.all,coat('#e2525f','#ffb0a8')) + glow(690,470,230,150,'#ffc9a8',.7) + stroke(`M${rim(.95,-.5)}Q${rim(.6,-.72)} ${rim(.27,-.46)}Q${rim(.07,0)} ${rim(.27,.46)}Q${rim(.5,.66)} ${rim(.7,.3)}`,line(),38,.85) +
      at(930,330,list(11).map(i => shape(ring(round(104*cos(i*.571)),round(166*sin(i*.571)),46),coat(p.cream),10)).join('') + shape(ring(0,0,68,124),coat(p.wine)) + oval(10,6,40,84,'#2c0f36'),-36)
  }),lilac),
  // On its toes, with ten arms: three crumbs came by, and it keeps one.
  feather_star: () => scene(['#0f0a24','#221940','#3b2d63'],inked('sparks',() => beams(1000,600,4) + glow(800,500,820,460,'#8f80d8',.6) + kept('q',quill([[0,0],[26,-120],[-6,-260],[20,-400],[90,-500]],72,6)) + kept('c',quill([[0,0],[90,-150],[230,-330],[400,-360],[450,-240],[370,-160],[300,-200]],52,5)) +
    fan('q',[[-86,1.1,p.opal],[-68,1.07,p.cream],[-50,1.02,p.opal],[-33,.98,p.cream],[-16,.96,p.opal],[2,.95,p.cream],[86,1.1,p.cream],[68,1.05,p.opal]],800,570,13) + drawn('c',13,p.cream,'translate(800 570)') +
    glow(1164,322,130,130,'#ffd84a') + food(1164,322,50,'#ffd84a') + falling(1390,250,36,150) + falling(420,140,34,120,p.pink) +
    shape('M560 840Q580 690 800 676Q1020 690 1040 840Z',coat('#5d4a80','#2f2350')) + kept('t','M790 590Q700 590 690 690M800 600Q756 640 750 706M800 600Q812 650 806 716M800 600Q850 640 862 706M810 590Q900 590 912 690') + drawn('t',20,p.cream) + shape(ring(800,570,76,54),coat(p.pink))),lilac),
  // A net with no hole in it: something fell by, and one arm has curled up round it.
  basket_star: () => scene(['#2c0f2c','#4e1f46','#743a62'],inked('sparks',() => {
    const [u,v] = [440,350], wide = [50,40,31,24,19,15], rose = '#c48db0', colors = [rose,p.cream,rose,p.cream,p.cream,rose]
    const d = net(900,400,1.6,[60,120,190,270,350,425,490],-.35,([x,y]) => Math.hypot(x-u,y-v) < 190 || y < -30 || y > 830 || x > 1640)
    const curl = laid(list(12).map((i): At => { const a = .35+i*.62, l = 175-i*8.5; return [round(u+l*cos(a)),round(v+l*sin(a))] }))
    const twigs = list(9).map(i => { const a = .7+i*.62, l = 170-i*5; return `M${round(u+l*cos(a))} ${round(v+l*sin(a))}q${round(40*cos(a+.7))} ${round(40*sin(a+.7))} ${round(74*cos(a+.2))} ${round(74*sin(a+.2))}` }).join('')
    d[3] += curl; d[5] += twigs
    return glow(900,400,800,460,'#a0628c',.5) + d.map((q,i) => kept('o'+i,q)).join('') + d.map((_,i) => `<use href="#o${i}" stroke="${line()}" stroke-width="${wide[i]!+20}"/>`).join('') + shape(ring(900,400,98,82),coat('#c9b4e6')) +
      d.map((_,i) => `<use href="#o${i}" stroke="${colors[i]}" stroke-width="${wide[i]}"/>`).toReversed().join('') + food(u,v,54)
  }),lilac),
  // It has had enough of itself, and goes both ways.
  splitting_star: () => scene(['#efe4e8','#e0cbd6','#c4a9c0'],inked('sparks',() => {
    const old = '#a86f90', young = '#d6bfd2'
    const right = [[[930,330],[1010,170],[1090,60],[1220,-20]],[[960,370],[1120,290],[1290,250],[1440,170]],[[960,450],[1120,520],[1290,540],[1450,630]],[[930,490],[1000,640],[1090,740],[1210,830]]] as const, left = [[[670,330],[590,200],[500,130]],[[640,370],[500,310],[370,320]],[[640,450],[500,500],[380,490]],[[670,490],[600,620],[500,690]]] as const
    const arms = [...right.map(q => [trunk(q,[84,76,58,14],2).all,old] as const),...left.map(q => [trunk(q,[74,64,30],2).all,young] as const)]
    const halves = 'M880 214C1020 196 1080 300 1080 405S1020 610 880 596L926 540L866 474L936 405L866 336L926 270Z', other = 'M720 214C580 196 520 300 520 405S580 610 720 596L674 540L734 474L664 405L734 336L674 270Z'
    const dots = (d: string, w: number) => path(d,'none',p.cream,w).replace('/>',` stroke-linecap="round" stroke-dasharray="0 ${round(w*2.1)}"/>`)
    return `<g fill="#8d6f94" opacity=".5" transform="translate(16 60)"><path d="${halves+other}"/>${arms.map(([d]) => `<path d="${d}"/>`).join('')}</g>` + arms.map(([d,c]) => shape(d,coat(c,c === old ? p.wine : p.lilac))).join('') + shape(halves,coat(old,p.wine)) + shape(other,coat(young,p.lilac)) +
      stroke('M880 214L926 270L866 336L936 405L866 474L926 540L880 596M720 214L674 270L734 336L664 405L734 474L674 540L720 596',p.red,30) + stroke('M734 336Q764 344 776 372Q776 396 756 392M866 474Q836 462 826 436Q828 412 846 418M720 214Q742 190 734 160M880 596Q858 620 866 650',p.red,20) + path(burst(800,404,8,46,18,.2),p.foam,line(),8) +
      right.map(q => dots(laid(q),26)).join('') + left.map(q => dots(laid(q),22)).join('') + dots('M990 290Q1050 400 990 520M610 290Q560 400 610 520',34)
  }),p.foam),
  // Under this umbrella it rains, and two have come to stand in it.
  sea_lily: () => scene(['#5350a0','#8a80cc','#d8c9ee'],inked('sparks',() => {
    const [x,y] = [800,120], n = 12, all = list(n).map((i): At[] => { const a = (8+164*i/(n-1))*PI/180, u = 480*cos(a), v = 90+210*sin(a); return list(5).map((j): At => [round(x+u*j*(12-j)/32),round(y+v*j*j/16-j*(4-j)*6)]) })
    const barbs = all.map(q => along(q,4).filter(q => q.t > .2).map(({ x,y,u,v }) => `M${round(x+u*26+v*14)} ${round(y+v*26-u*14)}L${round(x)} ${round(y)}L${round(x-u*26+v*14)} ${round(y-v*26-u*14)}`).join('')).join('')
    const fry = animal('fry','sparks',0,0,330).replace('stroke-width="5"','stroke-width="24"')
    return faint(path(`M${x} ${y}Q560 120 ${all.at(-1)!.at(-1)!.join(' ')}L${all.toReversed().map(q => q.at(-1)!.join(' ')).join('L')}Q1040 120 ${x} ${y}Z`,'#3f2f86'),.6) + cord('M800 130Q830 480 770 840',p.cream,40) + stroke('M784 490L834 494M776 640L820 646',p.rose,9,.7) + kept('r',all.map(q => laid(q,3)).join('')) +
      stroke(barbs,p.cream,10) + drawn('r',17,p.cream,'',20) + shape(ring(x,y,64,46),coat('#c9b4e6')) +
      falling(400,480,28,90) + falling(700,500,32,90) + falling(912,520,30,90) + falling(1190,520,34,110) + falling(1050,470,26,60) + `<defs><g id="new">${fry}</g></defs><use href="#new" transform="translate(520 622) rotate(-28)"/><use href="#new" transform="translate(1080 622) scale(-1 1) rotate(-28)"/>`
  }),p.foam),
  // Out by the back door. Has anybody seen it? You have.
  pearlfish: () => scene(['#110d28','#251b46','#43326c'],inked('sparks',() => {
    const points: readonly At[] = [[430,670],[376,520],[420,310],[620,176],[840,190],[1000,300]], b = trunk(points,[40,54,74,92,104,112],4), pale = '#d9f7ec'
    const ribs = list(18).map(i => { const t = .16+.74*i/18, m = b.on(t), l = b.on(t-.035,-.62), r = b.on(t-.035,.62); return `M${l.x} ${l.y}L${m.x} ${m.y}L${r.x} ${r.y}` }).join('')
    return glow(840,300,700,440,'#6f9fc8',.45) + thorns([[140,150],[690,120],[900,140],[1110,120],[1320,150],[1520,130]],x => 566+Math.abs(x-800)*.09) + shape('M-40 840V680Q300 560 800 560T1640 680V840Z',coat(p.pink,'#a0628c')) + shape(ring(440,660,140,68),coat(p.rose,p.wine)) + oval(440,664,104,44,'#2c0f36') +
      path(b.all,'#1c3344') + faint(path(b.all,'#a9e6d2'),.34) + faint(path(b.skin(-.5,.5),'#2f8f78'),.8) + path(b.all,'none',pale,10) + stroke(laid(points,4),p.foam,20) + stroke(ribs,p.foam,11) + path('M300 660Q310 728 440 728T580 660L544 664Q520 706 440 706T336 664Z',coat(p.rose,p.wine),line(),12) +
      thorns([[190,120],[760,130],[1000,120],[1230,130],[1450,120]],() => 722) + shape('M880 280C910 130 1110 90 1220 200C1320 310 1270 480 1120 500C980 510 860 440 880 280Z',coat('#8fcfba','#e4f8ee')) + path('M908 392Q956 340 994 396Q988 454 944 466Q896 442 908 392Z',p.red,line(),9) +
      eye(1070,290,100,[-.05,.05],p.core) + eye(1244,300,60,[-.12,.05],p.core) + stroke('M950 172Q1016 130 1076 146M1216 196Q1260 196 1290 226',line(),18) + stroke('M1130 450Q1176 414 1222 444',p.wine,20)
  }),lilac),
  // Three hoops of fire, and it went through every one.
  opah: () => scene(['#a9dcef','#3f86b8','#143a66'],hoop(262,400,58,210) + hoop(396,400,74,265) + hoop(550,400,90,320) + at(201,94,opah(),0,.765) + hoop(550,400,90,320,true),p.foam),
  // Her pup is out of its purse, and has her laugh.
  vent_skate: () => scene(['#5f6a6c','#8f8a78','#eaa64a'],inked('bottom',() => {
    const tail: readonly At[] = [[780,650],[860,742],[1040,756],[1240,716],[1390,600],[1440,440],[1400,300]]
    return glow(400,840,1000,460,'#ffd23a') + [[180,420,14],[230,250,11],[1500,260,13],[1290,130,11],[1180,96,8]].map(([x,y,r]) => glow(x!,y!,r!*3.4,r!*3.4,'#ffb52a') + oval(x!,y!,r!,r!,'#fff2a8')).join('') +
      along(tail,2).slice(3,12).map(({ x,y,u,v }) => at(round(x),round(y),shape('M-26 -10Q-10 -34 34 -58Q30 -26 24 -6Z',p.foam,8),round(Math.atan2(-u,v)*180/PI))).join('') + shape(band(tail,34,8),coat(p.lilac)) + at(850,380,belly(14),12,.92) +
      at(420,622,horns(),-14) + at(490,462,belly(32),-14,.4) + at(420,622,purse(),-14)
  })),
  // Somebody very big has sunk, and left everything. The whole plain is on its way.
  sea_pigs: () => scene(['#2f2358','#6f55a0','#c79ac0'],inked('sparks',() => {
    const rim: readonly At[] = [[340,330],[390,210],[540,120],[720,90],[890,130],[1010,210],[1100,240],[1190,130],[1270,110],[1250,250],[1280,390],[1190,370],[1100,320],[1010,400],[820,450],[620,460],[440,430],[340,330]]
    const pearl = oval(0,0,33,33,line()) + oval(0,0,28,28,coat(p.cream,'#f3c9d6')) + oval(-8,-10,7,5,p.foam), lay = (all: readonly At[]) => all.map(([x,y]) => `<use href="#a" x="${x}" y="${y}"/>`).join('')
    return glow(800,300,900,300,'#f0d8e8',.8) + path('M0 350Q800 300 1600 350V800H0Z','#b3955a') + oval(830,440,540,58,'#7d6440') + `<defs><g id="a">${pearl}</g><g id="pig">${pig(1,14)}</g></defs><pattern id="heap" width="58" height="100" patternUnits="userSpaceOnUse">${lay([[0,0],[58,0],[29,50],[0,100],[58,100]])}</pattern>` +
      path(laid(rim,3)+'Z','url(#heap)') + lay(along(rim,3).slice(1).map(({ x,y }): At => [round(x),round(y)])) + oval(478,262,42,42,line()) +
      [[1280,508,.3],[1194,544,.4],[1076,574,.52],[920,598,.66],[734,608,.82]].map(([x,y,k]) => `<use href="#pig" transform="translate(${x} ${y}) scale(${k})"/>`).join('') + at(470,580,pig(1.12,14,true))
  }),'#ffe98a'),
  // It holds its breath, and three sparks in it: not yet.
  coffinfish: () => scene(['#e6f8ff','#9bd8ee','#5bacd2'],glow(800,360,900,520,p.foam,.9) + shape('M800 64C1000 64 1120 130 1180 270C1300 360 1320 560 1190 664C1080 750 940 758 800 758S520 750 410 664C280 560 300 360 420 270C480 130 600 64 800 64Z',coat(p.pink,p.lure)) + spark(462,500,'#8edb2a','#f4ffc9') + spark(1138,500,'#ffb914','#fff6c0') + spark(800,676,'#a06cf2','#efe2ff') +
    shape([[566,150,34],[660,104,22],[1040,150,36],[950,100,20],[1150,290,26],[446,296,28],[352,410,20],[1252,410,24]].map(([x,y,r]) => ring(x!,y!,r!)).join(''),p.heat,9) +
    lidded(656,300,112,[.36,.08],p.pink,.24,12,p.hunt) + lidded(944,300,112,[-.36,.08],p.pink,.24,-12,p.hunt) + cord('M780 80Q750 10 820 14Q880 40 802 220',p.rose,24) + shape(ring(800,258,42),coat(p.foam),10) +
    stroke('M590 450Q520 520 580 590M1010 450Q1080 520 1020 590',line(),16) + shape('M640 560Q680 470 800 500Q920 470 960 560Q930 600 800 566Q670 600 640 560Z',coat(p.lure,'#c04f96')) + stroke('M664 556Q800 500 936 556',line(),14) +
    at(610,716,paw(),16) + at(990,716,paw(),-16,1,true)),
}
