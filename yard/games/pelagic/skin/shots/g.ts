import { along, animal, at, beams, burst, coat, cord, eye, falling, food, freckles, glow, inked, lilac, line, oval, p, path, ring, scene, shape, stroke, type At, type Scenes } from '../scenes/kit.ts'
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

/** Arms that fork and fork again, from where each starts, its angle and its length: one path for each order, thick to thin. */
function forks(starts: readonly (readonly [x: number, y: number, angle: number, long: number])[], orders: number, bend = 1) {
  const d = list(orders).map(() => '')
  const go = (x: number, y: number, a: number, long: number, n: number) => {
    const u = x+long*cos(a), v = y+long*sin(a), c = a+.3*bend
    d[n] += `M${round(x)} ${round(y)}Q${round(x+long*.55*cos(c))} ${round(y+long*.55*sin(c))} ${round(u)} ${round(v)}`
    if (n < orders-1) { go(u,v,a+.52,long*.76,n+1); go(u,v,a-.62,long*.84,n+1) }
  }
  for (const s of starts) go(...s,0)
  return d
}

/** A hoop of fire that hangs in the water, seen a little from the side; `half` is only its side near us, to lay over what goes through it. */
function hoop(x: number, y: number, rx: number, ry: number, half = false) {
  const n = 22, all = list(half ? n/2+1 : n)
  const on = (k: number, i: number) => { const a = -PI/2+i*2*PI/n; return `${round(x+rx*k*cos(a))} ${round(y+ry*k*sin(a))}` }
  const strip = (out: number, tongue: number, inner: number) => `M${all.map(i => on(out+i%2*tongue,i)).join('L')}${half ? 'L' : 'ZM'}${all.toReversed().map(i => on(inner,i)).join('L')}Z`
  return shape(strip(1.06,.2,.82),'#ff8a1e',12) + path(strip(1,.1,.88),'#ffe98a')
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
  const dots = [[640,300,30],[720,190,34],[850,120,28],[780,300,26],[930,210,34],[1050,130,26],[690,560,30],[800,640,36],[930,610,28],[900,730,30],[1040,690,34],[1060,560,24],[1150,620,28],[1010,330,22]] as const
  return shape('M640 320Q560 330 480 120Q400 230 430 400Q400 570 480 690Q560 480 640 480Z',coat(p.red,p.wine)) + shape('M1080 50Q880 -90 560 -40Q700 40 720 190ZM1080 750Q880 880 600 850Q720 760 730 620Z',coat(p.red,p.wine)) +
    shape('M570 400C610 90 860 -40 1060 0C1250 40 1390 230 1420 420C1390 600 1220 770 1040 820C820 850 610 720 570 400Z',coat(p.pink,p.red)) +
    path(dots.map(([x,y,r]) => `M${x} ${y-r}L${x-r*4} ${y}L${x} ${y+r}Z`).join(''),p.foam+'80') + path(dots.map(([x,y,r]) => ring(x,y,r)).join(''),p.foam) +
    shape('M1050 470Q930 360 500 210Q560 330 660 420Q590 470 560 560Q700 600 860 600Q1010 600 1050 470Z',coat(p.red,p.wine)) + stroke('M980 460L640 290M950 500L700 420M940 540L660 520',p.wine,16) +
    lidded(1190,300,100,[.22,.02],p.pink,.26,16,p.heat) + shape('M1300 560Q1340 480 1424 420Q1440 470 1400 530Q1360 580 1300 560Z',coat(p.red,p.wine)) + stroke('M1310 556Q1350 500 1420 470',line(),12)
}

const spark = (x: number, y: number, c: string, pale: string) => glow(x,y,166,176,c) + path(burst(x,y,6,80,36,.3),c,line(),9) + path(burst(x,y,6,42,20,.3),pale)
/** One of the coffinfish's feet, that is a hand: four fingers up from the wrist. */
const paw = () => shape('M-74 90Q-90 10 -128 -40Q-150 -96 -108 -102Q-74 -98 -56 -56Q-68 -146 -28 -152Q8 -150 4 -72Q22 -152 58 -142Q88 -128 60 -54Q98 -106 124 -86Q142 -58 98 -10Q74 30 80 90Z',coat('#b98aa8',p.rose))

/** A sea pig from behind, a bladder on fat legs with two horns, `k` its size. The one that looks round shows its mouth, a ring of little hands. */
function pig(k: number, wide: number, looks = false) {
  const s = (t: string) => t.replace(/-?\d+/g,v => `${round(+v*k)}`), w = round(46*k)
  const legs = (d: string, feet: readonly At[]) => stroke(s(d),line(),w+wide*2) + feet.map(([x,y]) => shape(ring(round(x*k),round(y*k),round(32*k),round(19*k)),coat(p.pearl),wide)).join('') + stroke(s(d),p.pearl,w)
  const horn = (f: number) => shape(s(`M${f*24} -74Q${f*36} -132 ${f*76} -150Q${f*114} -160 ${f*136} -122Q${f*98} -132 ${f*82} -104Q${f*76} -80 ${f*78} -46Z`),coat(p.pink),wide)
  return legs('M-60 40Q-112 60 -112 112M60 40Q112 60 112 98',[[-114,122],[116,108]]) + horn(-1) + horn(1) + shape(ring(0,0,round(104*k),round(90*k)),coat(p.pink,p.pearl),wide) + legs('M-36 78V114M36 78V128',[[-38,122],[38,136]]) +
    (looks ? shape(list(8).map(i => ring(round(k*(-30+42*cos(i*.785))),round(k*(-2+36*sin(i*.785))),round(17*k))).join(''),p.pearl,wide*.7) + oval(-30*k,-2*k,30*k,25*k,p.wine) : '')
}

/** The skate from below, nose up: a white kite with nostrils and a mouth, which are a face. */
const belly = (w: number) => shape('M0 -400Q150 -330 330 -200Q620 -140 780 60Q640 110 480 170Q300 230 170 330L60 370H-60L-170 330Q-300 230 -480 170Q-640 110 -780 60Q-620 -140 -330 -200Q-150 -330 0 -400Z',coat('#fffaf0','#eccf9e'),w) +
  path('M0 -384Q-150 -330 -330 -186Q-600 -126 -752 54Q-560 -50 -330 -90Q-120 -170 0 -300Q120 -170 330 -90Q560 -50 752 54Q600 -126 330 -186Q150 -330 0 -384Z',p.lilac) +
  stroke('M-130 -110Q-94 -176 -44 -122M130 -110Q94 -176 44 -122',line(),w*1.9) + shape('M-160 -44Q0 0 160 -44Q120 86 0 90Q-120 86 -160 -44Z',coat(p.wine),w) + path('M-128 -26Q0 6 128 -26L112 12Q0 36 -112 12Z',p.foam) +
  stroke([0,1,2,3].map(i => `M${-200+i*18} ${84+i*42}q-40 20 -56 46M${200-i*18} ${84+i*42}q40 20 56 46`).join(''),p.rose,w)

const thorns = (all: readonly (readonly [x: number, h: number])[], y: (x: number) => number) => all.map(([x,h]) => at(x,round(y(x)),shape(`M-46 40Q-20 ${round(-h*.4)} 0 ${-h}Q20 ${round(-h*.4)} 46 40Z`,coat(p.pink,'#a0628c')),(x-800)*.02)).join('')

/** The cucumber's hood, a web between ribs, spread round its mouth at 0,0. */
function hood() {
  const n = 12, on = (i: number, k: number) => { const a = (-186+212*i/(n-1))*PI/180; return `${round(540*k*cos(a))} ${round((sin(a) < 0 ? 330 : 400)*k*sin(a))}` }
  return shape(`M0 0L${list(n).map(i => on(i,1)+(i < n-1 ? `Q${on(i+.5,.86)} ` : '')).join('')}Z`,coat(p.red,'#ff9a8a')) + stroke(list(n).map(i => `M0 0L${on(i,.97)}`).join(''),'#ff9d9d',16) +
    shape(list(n).map(i => { const [x,y] = on(i,1).split(' '); return ring(+x!,+y!,26) }).join(''),p.pink,9)
}

export const shots: Scenes = {
  // It turns its edge to you: broad, narrow, gone. What wanted to bite it bites the water.
  hatchetfish: () => scene(['#f0fde8','#a9dcb4','#4f9f86'],beams(900,1100,7,260) + at(488,404,axe(),0,.95) + `<g transform="translate(925 404) scale(.42 .95)">${axe()}</g>` +
    shape('M1175 108Q1240 400 1175 692Q1110 400 1175 108Z','#f6fafc',12) + path('M1178 150Q1222 400 1178 650Z','#a9bcc6') + oval(1175,590,10,26,'#bfe352') + eye(1112,164,66,[.1,-.26]) + eye(1238,164,66,[-.1,-.26]) +
    shape('M1660 60Q1420 70 1340 250Q1330 320 1390 340L1660 420L1390 500Q1340 530 1360 580Q1440 720 1660 740Z',coat('#4c6475','#b8cbd2')) + path('M1390 340L1420 410L1450 358L1490 430L1520 380L1560 446L1660 420L1560 400L1530 456L1490 410L1460 474L1430 430L1390 500L1660 440V400Z',p.foam,line(),8) + oval(1484,220,62,62,line()) + oval(1484,220,50,50,p.foam) + oval(1460,224,22,22,p.pupil),'#ffffff'),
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
  // A hundred fingers for one crumb.
  basket_star: () => scene(['#7a5fa3','#b79bd0','#ecd3e0'],inked('sparks',() => glow(1060,380,900,560,'#fff6dc') + (() => {
    const wide = [64,44,30,19,17], colors = ['#7d4676','#935885','#b987a0',p.cream,p.cream], x = 1080, y = 400
    const d = forks([[330,330,-1.5,170],[290,400,2.9,170],[330,480,1.7,170]],5)
    // Two arms go round what has come, and all their twigs close on it with one turn, as a hand does.
    const above = along([[420,340],[600,170],[860,80],[1120,40],[1350,110],[1480,280]],8), below = along([[420,470],[600,640],[850,730],[1110,760],[1350,690],[1480,520]],8)
    for (const arm of [above,below]) {
      const part = (from: number, to: number) => laid(arm.slice(from,to).filter((_,i) => i%2 === 0).map((q): At => [q.x,q.y]),1)
      d[0] += part(0,24); d[1] += part(22,41)
    }
    for (const turn of [-144,-112,-80,-48,-16,16,48,80,112,144]) {
      const a = turn*PI/180, start = (turn < 0 ? above : below).reduce((m,q) => { const off = (r: typeof q) => Math.abs(Math.atan2(r.y-y,r.x-x)-a); return off(q) < off(m) ? q : m })
      const far = Math.hypot(start.x-x,start.y-y), on = (r: number, t: number) => `${round(x+r*cos(a+t))} ${round(y+r*sin(a+t))}`, mid = 150+(far-150)*.5
      d[2] += `M${round(start.x)} ${round(start.y)}Q${on(mid+(far-mid)*.4,.02)} ${on(mid,.16)}`
      d[3] += `M${on(mid,.16)}Q${on(150,.22)} ${on(128,-.16)}`
      d[4] += `M${on(mid,.16)}Q${on(mid-10,.4)} ${on(mid-70,.5)}M${round(start.x)} ${round(start.y)}Q${on(far+60,.02)} ${on(far+110,.16)}`
    }
    return d.map((q,i) => kept('o'+i,q)).join('') + d.map((_,i) => `<use href="#o${i}" stroke="${line()}" stroke-width="${wide[i]!+22}"/>`).join('') + d.map((_,i) => `<use href="#o${i}" stroke="${colors[i]}" stroke-width="${wide[i]}"/>`).join('')
  })() + shape(ring(360,405,128,116),coat(p.rose,'#5c2f58')) + stroke('M360 405V330M360 405L290 380M360 405L430 380M360 405L316 470M360 405L404 470',p.cream,16) + glow(1080,400,200,200,'#ffd84a') + food(1080,400,84,'#ffd86a')),lilac),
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
  // A lamp in the street: two have just come, and it lights crumbs on them.
  sea_lily: () => scene(['#33285c','#604c8c','#a48fc4'],inked('sparks',() => faint(path('M600 330L1200 250L1460 820H520Z','#fff3e4'),.55) + cord('M300 840Q260 500 340 270Q430 50 680 70Q800 80 840 160',p.cream,54) + stroke('M274 640L322 636M272 540L320 542M286 440L332 446M310 340L356 356M364 226L404 256M452 110L478 150M570 52L574 100',p.rose,13) +
    `<g transform="translate(860 176) rotate(-10)">` + kept('q',quill([[0,0],[20,100],[-10,220],[30,320]],60,5)) + [[74,1.36,p.cream],[-74,1.3,p.pink],[55,1.26,p.pink],[-55,1.2,p.cream],[36,1.14,p.cream],[-36,1.1,p.pink],[13,1.06,p.pink],[-13,1.04,p.cream]].map(([a,k,c]) => drawn('q',14,c as string,`rotate(${a}) scale(${+a! < 0 ? -k! : k} ${k})`)).join('') + shape(ring(0,0,84,66),coat(p.rose)) + '</g>' +
    falling(700,520,36,120,'#ffe08a') + falling(960,610,46,130,'#ffe08a') + falling(1230,470,36,120,'#ffe08a') + `<defs><g id="new">${animal('fry','sparks',0,0,400)}</g></defs><use href="#new" transform="translate(700 660) rotate(-42)"/><use href="#new" transform="translate(1220 650) scale(-1 1) rotate(-42)"/>`),p.foam),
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
  opah: () => scene(['#c9ebf7','#5fa6d0','#1f5488'],`<g transform="translate(-50 0)">` + glow(300,400,520,460,'#ffb04a',.8) + hoop(110,400,44,150) + hoop(275,400,80,230) + hoop(500,400,130,320) + opah() + hoop(500,400,130,320,true) + '</g>' + stroke('M30 690H200M100 750H360M40 80H200M1440 250H1560M1460 600H1600',p.foam,16,.8),p.foam),
  // Her pup is out of its purse, and has her laugh.
  vent_skate: () => scene(['#5f6a6c','#8f8a78','#eaa64a'],inked('bottom',() => glow(900,840,1100,480,'#ffd23a') + cord('M880 660Q960 760 1140 750T1420 600Q1470 540 1540 560',p.pearl,34) + [[1010,740,-10],[1180,738,-30],[1330,670,-44],[1450,570,-30]].map(([x,y,a]) => at(x!,y!,shape('M-22 0L-6 -56L22 0Z',p.foam,9),a)).join('') + at(760,340,belly(14),-13,1.06) +
    at(1090,640,shape('M-70 -70Q-130 -120 -170 -90M-70 70Q-130 120 -170 90','none',22) + shape('M-90 -80Q0 -110 90 -90L60 -40L100 0L60 40L90 90Q0 110 -90 80Q-60 0 -90 -80Z',coat('#4a4350')),-20) + at(1200,560,belly(34),16,.33) + stroke('M260 730V670M430 700V620M120 640V590M620 750V700M1480 730V690',p.heat,20))),
  // The last of the herd, and what they are all trotting to: somebody has sunk, and left everything.
  sea_pigs: () => scene(['#5b4578','#c0909a','#ffe2a0'],inked('sparks',() => glow(1120,190,640,330,'#fff0a8') + `<defs><g id="a">${food(0,0,40,'#ffd86a')}</g><g id="b">${food(0,0,40)}</g></defs>` + [0,1,2].map(j => list(8-2*j).map(i => `<use href="#${(i+j)%3 ? 'a' : 'b'}" x="${1120-(3.5-j-i)*66}" y="${216-j*54}"/>`).join('')).join('') + path('M0 246Q800 206 1600 246V800H0Z','#6d4c74') + faint(path('M900 234H1340L1720 800H620Z','#c496a4'),.55) +
    `<defs><g id="pig">${pig(1,16)}</g></defs>` + [[1010,266,.24],[1100,262,.24],[1190,266,.24],[1050,310,.36],[1190,306,.36],[980,372,.54],[1130,380,.56],[1290,372,.56],[1390,456,.8],[1210,470,.8]].map(([x,y,k]) => `<use href="#pig" transform="translate(${x} ${y}) scale(${k})"/>`).join('') + at(1430,590,pig(1.1,12)) + at(1080,580,pig(1.3,12,true)) +
    at(500,450,pig(2.75,14)) + stroke('M506 590Q524 650 500 694',p.rose,18) + freckles([[390,330],[560,280],[650,380],[330,460],[620,500],[470,420]],28,p.rose,.8)),'#ffe98a'),
  // It holds its breath, and three sparks in it: not yet.
  coffinfish: () => scene(['#e6f8ff','#9bd8ee','#5bacd2'],glow(800,360,900,520,p.foam,.9) + shape('M800 64C1000 64 1120 130 1180 270C1300 360 1320 560 1190 664C1080 750 940 758 800 758S520 750 410 664C280 560 300 360 420 270C480 130 600 64 800 64Z',coat(p.pink,p.lure)) + spark(462,500,'#8edb2a','#f4ffc9') + spark(1138,500,'#ffb914','#fff6c0') + spark(800,676,'#a06cf2','#efe2ff') +
    shape([[566,150,34],[660,104,22],[1040,150,36],[950,100,20],[1150,290,26],[446,296,28],[352,410,20],[1252,410,24]].map(([x,y,r]) => ring(x!,y!,r!)).join(''),p.heat,9) +
    lidded(656,300,112,[.36,.08],p.pink,.24,12,p.hunt) + lidded(944,300,112,[-.36,.08],p.pink,.24,-12,p.hunt) + cord('M780 80Q750 10 820 14Q880 40 802 220',p.rose,24) + shape(ring(800,258,42),coat(p.foam),10) +
    stroke('M590 450Q520 520 580 590M1010 450Q1080 520 1020 590',line(),16) + shape('M640 560Q680 470 800 500Q920 470 960 560Q930 600 800 566Q670 600 640 560Z',coat(p.lure,'#c04f96')) + stroke('M664 556Q800 500 936 556',line(),14) +
    at(610,716,paw(),16) + at(990,716,paw(),-16,1,true) + stroke('M230 300L160 260M200 430H120M1370 300L1440 260M1400 430H1480',p.foam,20)),
}
