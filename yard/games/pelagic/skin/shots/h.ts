import { along, animal, at, band, bubbles, burst, coat, eye, falling, fireLight, food, glow, inked, line, oval, p, path, ring, scene, sequence, shape, stroke, type At, type Scenes } from '../scenes/kit.ts'
import { both, gape, lidded, snow, trunk } from './kit.ts'

const { round, sin, cos, PI } = Math
const many = (n: number, one: (i: number) => string) => Array.from({ length: n },(_,i) => one(i)).join('')

/** A gill or a plume's arm: a leaf with a saw's edge along a line, `r` half its width where it is widest. */
const frond = (points: readonly At[], r: number, steps = 3) => {
  const spine = along(points,steps)
  const side = (k: 1|-1) => spine.flatMap(({ x,y,u,v,t }): At[] => {
    const l = r*sin(PI*Math.min(1,.18+.86*t))**.7
    return [[x+u*k*l*.55,y+v*k*l*.55],[x+u*k*l+v*l*.5,y+v*k*l-u*l*.5]]
  })
  return `M${[...side(1),...side(-1).reverse()].map(([x,y]) => `${round(x)} ${round(y)}`).join('L')}Z`
}
/** The plume of a tube worm, up from 0,0, as a tulip's petals: `w` wide, `h` high, `open` how far they lean out. */
const tulip = (w: number, h: number, open: number, red: string, dark: string) => [-1,1,-.5,.5,0].map(k => {
  const s = (a: number, b: number) => `${round(w*a)} ${round(-h*b)}`, a = k*open, b = k*.5
  return shape(`M${s(b*.6-.12,-.05)}C${s(b-.35,.4)} ${s(a-.3,.7)} ${s(a+k*.2,1-.16*k*k)}C${s(a+.3,.7)} ${s(b+.35,.4)} ${s(b*.6+.12,-.05)}Z`,k*k === .25 ? dark : red)
}).join('')

const use = (id: string, x: number, y: number, k: number, more = '') => `<use href="#${id}" transform="translate(${x} ${y}) ${more}scale(${+k.toFixed(2)})"/>`

const scarlet = '#e02c48', wine = '#a3203f', shell = '#221b31'

export const shots: Scenes = {
  // As one looks at an organ: every turn another pipe, and not one of them has a mouth.
  giant_tube_worm: () => scene(['#33263a','#7c3a3c','#ff8f38'],inked('bottom',() => {
    const rose = ['#dc5a78','#99395e'] as const
    const pipe = (x: number, w: number, y: number, plume = use('bud',x,y,w/88)) => plume + shape(`M${x-w} ${y}V860H${x+w}V${y}Z`,coat('#f6f0de','#b9a0ae')) +
      path(`M${x-w+7} ${y+40}h20V840h-20ZM${x+w-27} ${y+40}h20V840h-20Z`,'#ffb23a') + stroke(`M${x-round(w*.36)} ${y+66}V840`,p.foam,round(w*.22)) + shape(ring(x,y,w,round(w*.24)),'#5c4258')
    return glow(860,800,1250,760,'#ffe25a') + glow(1130,240,480,440,'#ffc85a',.85) + `<defs><g id="bud">${tulip(100,110,.5,...rose)}</g></defs>` + pipe(64,84,664) + pipe(256,90,584) + pipe(462,96,500) + pipe(682,102,416) + pipe(916,108,336) + pipe(1172,122,262,at(1172,262,tulip(140,196,1.15,...rose))) + pipe(1450,108,480) +
      stroke('M972 152L918 116M1042 76L1010 30M1372 152L1426 116M1302 76L1334 30',p.foam,18) + `<defs>${[['a','#ff9a2a'],['b','#ffe25a']].map(([n,c]) => `<path id="${n}" fill="${c}" d="M-90 200C-130 80 -60 40 -64 -40C-20 -10 -14 30 -10 60C30 10 10 -60 -10 -110C90 -50 130 80 90 200Z"/>`).join('')}</defs>` + many(8,i => use('a',70+i*212,720+(i%2)*26,1.05+(i%3)*.14) + use('b',70+i*212,760+(i%2)*20,.8+(i%3)*.1)) + food(574,684,52) + food(1044,690,52)
  }),fireLight),
  // Its tail sits in the boil, its head hangs out in the cold. Two crumbs lie there, and one is on the wrong side.
  ventworm: () => scene(['#c0e8f0','#86cbe1','#5a9fc4'],inked('bottom',() => {
    const w: At[] = [[120,470],[270,410],[430,450],[590,440],[740,390],[900,350],[1040,400],[1110,510]], spine = along(w,2)
    const mane = (long: number) => `M${spine.slice(1,13).flatMap((s,i) => [0,1].map(k => { const l = 60+(k ? long*(1+.2*sin(i*2.1)) : 20), b = k*60; return `${round(s.x-s.u*l-s.v*b)} ${round(s.y-s.v*l+s.u*b)}` })).join('L')}${spine.slice(1,13).reverse().map(s => `L${round(s.x)} ${round(s.y)}`).join('')}Z`
    const flame = shape('M-84 40C-110 -40 -50 -70 -60 -130C-14 -104 -6 -70 0 -50C30 -90 14 -140 0 -170C90 -120 120 -20 84 40Q0 110 -84 40Z','#ff4f2a') + path('M-54 30C-70 -20 -30 -50 -34 -84C0 -60 4 -30 10 -14C30 -40 24 -70 20 -96C70 -50 84 0 54 36Q0 70 -54 30Z','#ffe25a')
    const wall = (y: number) => shape(`M-40 ${y}H790Q830 ${y+30} 790 ${y+60}H-40Z`,coat('#e2d3bb','#a48f86'))
    return '<path d="M0 0H820Q750 200 840 390T780 800H0Z" fill="#ff6a2a"/><path d="M0 0H650Q720 210 620 420T680 800H0Z" fill="#ffb52e"/>' + glow(160,400,520,460,'#fff6b8') + path('M-40 170H790V570H-40Z','#7d2f34').replace('/>',' opacity=".8"/>') + path('M-40 170H560Q640 360 540 570H-40Z','#ff8a26') + glow(60,400,420,260,'#ffe98a') + wall(130) + wall(552) + bubbles([90,290,46],[210,262,30],[60,520,28]) +
      shape(mane(92),'#b9b2c8') + path(mane(40),p.foam) + shape(band(w,54,70),coat('#d9688a','#f6c3cc')) + shape(frond([[1090,440],[1130,300],[1230,200],[1320,230]],52),wine) + shape(frond([[1050,560],[960,650],[870,640]],46),wine) + shape(ring(1124,520,108,104),coat('#ecc3d0',p.foam)) + shape(frond([[1196,450],[1300,390],[1390,460]],50),scarlet) + shape(frond([[1150,610],[1140,690],[1060,740]],44),scarlet) +
      stroke('M1094 546Q1134 592 1184 540',line(),18) + stroke('M1070 498q26 20 46 2M1154 486q24 18 46 -4',line(),16) + bubbles([1290,560,36],[1366,510,22]) + at(420,672,flame,0,.94) + food(420,676,46) + food(1256,672,46)
  }),fireLight),
  // Two hundred and fifty years of bends, and one of them has opened. Somebody in there has waited for it.
  old_seep_worm: () => scene(['#3d3439','#2a2329','#1a141a'],inked('bottom',() => {
    const tube = (points: readonly At[], r0: number, r1: number, c: string, d: string) => shape(band(points,r0,r1),coat(c,d)) + stroke(along(points,3).slice(1,-1).map(s => { const r = (r0+(r1-r0)*s.t)*.92; return `M${round(s.x+s.u*r)} ${round(s.y+s.v*r)}q${round(s.v*24)} ${round(-s.u*24)} ${round(-s.u*2*r)} ${round(-s.v*2*r)}` }).join(''),line(),13)
    const old = '#8d6c62', far = '#5c4751', dark = '#3a2e37'
    return glow(850,290,420,440,'#ffe9a0',.95) + path('M900 -20H1120L960 640H640Z','#fff3c0').replace('/>',' opacity=".35"/>') + tube([[-60,190],[260,250],[500,120],[740,-60]],72,62,far,dark) + tube([[1660,150],[1400,230],[1190,110],[1040,-60]],78,60,far,dark) + eye(300,446,46,[.3,-.05],'#ffe04d') + eye(414,440,46,[.3,-.05],'#ffe04d') +
      tube([[250,880],[230,640],[520,540],[580,330],[340,190],[60,60]],86,70,old,dark) + tube([[1290,860],[1400,620],[1180,500],[1260,290],[1500,190]],86,70,old,dark) + tube([[-60,680],[300,750],[640,640],[980,720],[1660,570]],80,90,far,dark) +
      tube([[720,880],[640,730],[850,620],[830,440]],88,60,'#bd9580','#6a5058') + at(830,420,tulip(150,270,1,'#ff3048','#b01c38')) + shape(ring(830,424,68,20),p.paper)
  }),p.core),
  // A cut through a whale's rib: among all that lies in it, the root has found the best.
  bone_worm: () => scene(['#1d1838','#352a5c','#5c4a86'],inked('sparks',() => {
    const leaf = (k: number, up = 0) => shape(frond([[800,320],[800-k*130,190-up],[800-k*280,150-up],[800-k*370,250-up]],50,3),up ? wine : scarlet)
    const vein = (d: string, w: number) => stroke(d,line(),w+26) + stroke(d,scarlet,w)
    return snow(10) + at(80,56,[1,-1].map(k => leaf(k)).join('') + [.56,-.56].map(k => leaf(k,60)).join('') + shape(frond([[800,330],[812,190],[800,30]],56,4),scarlet),0,.9) + shape('M-60 350Q400 290 800 340T1660 330V730Q1200 700 800 740T-60 720Z','#fbf4dc') + path('M-60 410Q400 360 800 406T1660 394V664Q1200 628 800 672T-60 658Z','#e9c892') +
      glow(440,570,340,230,'#ffb52e') + vein('M590 480Q470 400 340 460T190 430M1050 480Q1180 380 1320 440T1450 420M1120 520Q1240 520 1300 600T1440 620M740 540Q730 620 690 650M890 560Q960 600 980 660M650 440Q590 380 500 390',16) + vein('M780 360Q760 480 740 560M820 360Q850 480 890 580',28) + food(440,574,96,'#ffd23a') +
      vein('M790 350C740 450 640 420 540 440C400 430 300 500 316 600Q340 700 450 700T566 610M810 350C860 440 960 440 1060 484T1160 540',36) + shape('M706 356Q722 246 800 246T894 356Q800 392 706 356Z',coat('#e1bacc','#c0607e'))
  })),
  // What the last one saw who came after it: his own teeth, two green suns, and a behind.
  bomber_worm: () => scene(['#124a40','#1c6a4c','#2f8a50'],(() => {
    const body = trunk([[850,590],[930,480],[1040,480],[1100,370],[1200,330]],[24,58,70,66,58]), gum = '#0b2a2b'
    const hairs = (long: number) => many(6,i => [-1,1].map(k => { const q = body.on(.05+i*.145,k*.7), a = (q.turn+128*k)*PI/180, l = long*(.86+.14*sin(i*2)); return `M${q.x} ${q.y}l${round(l*cos(a))} ${round(l*sin(a))}M${q.x} ${q.y}l${round(l*.88*cos(a-.42*k))} ${round(l*.88*sin(a-.42*k))}` }).join(''))
    const sac = (x: number, y: number) => oval(x,y,68,68,line()) + oval(x,y,54,54,coat('#9cc83c','#cfef8c')) + oval(x-13,y-15,25,20,p.core)
    const sun = (x: number, y: number, r: number, t: number) => shape(burst(x,y,11,r,r*.58,t),'#c4f43c') + path(burst(x,y,11,r*.74,r*.47,t+.1),p.foam)
    // The rims of his jaws, and a tooth that stands on one of them.
    const rim = (x: number, up: boolean) => { const t = (x+60)/1720, s = 2*t*(1-t); return round(up ? 300-360*s : 520+350*s) }
    const fang = (x: number, w: number, h: number) => { const y = rim(x,h > 0), l = rim(x-w,h > 0), r = rim(x+w,h > 0), b = h > 0 ? -20 : 20; return `M${x-w} ${l+b}Q${x-round(w*.4)} ${y+round(h*.5)} ${x+round(w*.1)} ${y+h}Q${x+round(w*.7)} ${y+round(h*.5)} ${x+w} ${r+b}Z` }
    return glow(540,410,900,560,'#d2f97a',.95) + stroke('M1210 320L1170 230M1220 310L1306 250M1230 330L1370 380M1220 350L1300 480',line(),30) + sac(1166,220) + sac(1312,246) + sac(1376,384) + sac(1290,500) + stroke(hairs(140),line(),46) + stroke(hairs(132),'#fff3c8',24) + shape(body.all,coat('#e9c4cc','#c7b5cf')) + many(4,i => { const q = body.on(.24+i*.2); return at(q.x,q.y,oval(0,0,40,28,'#733d6e'),q.turn) }) + shape(ring(1212,336,68,64),coat('#efd0d6','#c7b5cf')) +
      sun(540,390,300,.1) + sun(836,270,150,.3) + shape(fang(96,100,170)+fang(300,96,130)+fang(690,76,130)+fang(1010,96,130)+fang(1500,100,170)+fang(180,100,-150)+fang(980,90,-90)+fang(1180,96,-130)+fang(1410,104,-190),'#e6efc8') + shape('M-60 -60V300Q800 -60 1660 300V-60ZM-60 860V520Q800 870 1660 520V860Z',gum) +
      shape('M200 900Q250 690 500 660Q780 670 860 900Z',coat('#8a3050','#c4567a')) + stroke('M506 716Q520 760 516 820',line(),16)
  })()),
  // The roof has lost a tile, and whoever has it does not know what to think.
  scale_worm: () => scene(['#5b4a80','#a08098','#e8c46a'],inked('sparks',() => {
    const edge = (y: number) => 870-round((y-200)**2/2400), red = coat('#d9534a','#ffb08a')
    const tile = shape('M-128 -120H128Q150 60 0 128Q-150 60 -128 -120Z',coat('#80778e','#cfc8d8')) + stroke('M-92 -40Q-88 30 -20 76',p.pearl,14,.75)
    const peeper = (x: number, y: number, r: number, lean: number) => stroke(`M${x} ${y}L${x+lean} 860`,line(),66) + stroke(`M${x} ${y}L${x+lean} 860`,'#d9534a',38) + eye(x,y,r,[-.12,-.24],p.foam)
    return glow(1130,250,620,460,'#f4ff9c',.95) + many(7,i => { const y = 30+i*124, x = edge(y); return shape(`M${x-60} ${y-46}L${x+110} ${y+34}L${x-60} ${y+56}Z`,'#8d83a0') }) + shape(`M-60 -60H${edge(-60)}Q${edge(200)+60} 300 ${edge(860)} 860H-60Z`,'#4a3f5c') + glow(510,450,350,300,'#f0ff8a') + `<defs><g id="tile">${tile}</g></defs>` +
      [3,2,1,0].map(r => many(5,i => { const x = -80+i*240+(r%2)*120, y = 86+r*192; return x > edge(y)-70 || (r === 2 && i === 2) ? '' : `<use href="#tile" x="${x}" y="${y}"/>` })).join('') +
      food(420,556,46) + food(560,610,46) +
      shape('M1700 60C1540 20 1440 40 1360 110C1280 60 1190 60 1130 130L1180 190Q1250 150 1300 190Q1330 260 1290 330Q1220 370 1150 330L1110 390C1190 480 1330 470 1400 370Q1440 300 1700 290Z',red) + at(1110,250,shape('M-128 -120H128Q150 60 0 128Q-150 60 -128 -120Z',coat('#e6ff7a',p.foam),18) + stroke('M-86 -40Q-84 24 -20 70',p.foam,16),-14,.86) + shape('M1180 190Q1160 140 1130 130L1230 86L1262 160ZM1150 330Q1130 370 1110 390L1240 440L1262 350Z',red) +
      stroke('M968 118L916 78M1056 96L1040 40M930 250H870',p.foam,20) + peeper(1066,612,72,60) + peeper(1230,592,82,40)
  })),
  // It has bitten on iron, and the iron has not noticed.
  scaly_snail: () => scene(['#3e4c54','#66757a','#b0a88c'],inked('bottom',() => {
    const coil = 'M0 0C-20 -60 60 -90 100 -30C140 60 20 150 -90 110C-230 50 -210 -160 -40 -210C160 -260 300 -60 250 130C190 330 -100 400 -290 250', jaws = coat('#5f6f8a','#b9c8d6')
    const stalk = (d: string, x: number, y: number) => stroke(d,line(),56) + stroke(d,'#bdb6c6',30) + shape(ring(x,y,40),coat('#504259')) + oval(x-12,y-14,12,9,p.foam)
    return glow(1200,240,700,520,'#e4e2cc') + at(-46,0,shape('M250 660Q900 620 1290 650Q1400 700 1330 780Q900 860 290 820Q220 740 250 660Z',coat('#4f4560','#2b2738')) + many(8,i => shape(`M${290+i*128} 690h118q10 70 -59 92q-69 -22 -59 -92Z`,coat('#6b6480','#3a3448'),10)) + stalk('M1230 520Q1190 440 1206 366',1204,352) + stalk('M1290 540Q1330 470 1318 410',1318,398) + shape('M1040 700C1030 550 1130 456 1240 490Q1360 530 1334 690Q1190 760 1040 700Z',coat('#bdb6c6','#8f86a0')) + stroke('M1210 640H1316',line(),16) +
      at(780,400,shape(ring(0,0,386,384),coat('#574f6a','#2b2738')) + stroke(coil,shell,78) + stroke(coil,'#efe6c8',46) + stroke('M-120 -324Q0 -366 110 -330',p.foam,20,.8),20) +
      shape('M20 190L74 380L140 200ZM170 190L228 384L296 196ZM330 190L384 330L420 270L452 306L476 180ZM30 640L90 500L150 650ZM180 650L244 520L300 664Z',p.foam) + shape('M-60 -60H680C740 0 720 100 640 150Q540 210 420 200Q200 190 -60 230Z',jaws) + oval(600,60,22,14,line()) + shape('M-60 610Q160 620 330 660Q400 700 340 760Q240 840 -60 860Z',jaws) +
      shape(burst(520,316,8,116,50,.2),'#ffe04d',12) + at(384,440,shape('M-60 -44L-16 -20L22 -54L60 -32L4 110Z',p.foam),40))
  }),p.foam),
  // It takes its neighbours like noodles, and thinks of something else.
  eelpout: () => scene(['#55686c','#a3a07c','#f4cf52'],inked('bottom',() => {
    const post = (x: number, w: number, y: number) => shape(`M${x-w} ${y}L${x-w-16} 860H${x+w+16}L${x+w} ${y}Z`,coat('#f3ecd6','#b9a99c')) + stroke(`M${x-w*.4} ${y+66}L${x-w*.5} 860`,p.foam,24) + shape(ring(x,y,w,30),'#6b4f66'), noodle = 'M920 420C1010 640 1060 180 1120 170T1186 330'
    return glow(760,880,1200,560,'#fff0a0') + at(1420,470,tulip(120,150,.5,scarlet,wine)) + post(1420,98,470) + shape('M1090 330C1100 270 1130 240 1186 240T1280 330L1240 300L1210 350L1180 306L1150 350L1126 306Z',scarlet,12) + post(1186,104,340) +
      stroke('M-60 330Q140 40 460 120',line(),250) + stroke('M-60 330Q140 40 460 120','#6b6380',222) + shape('M-80 330C80 150 380 50 610 130C780 180 850 270 846 340Q880 430 820 490C720 640 380 740 -80 720Z',coat('#80778e','#d9b0bd')) + stroke('M330 260Q430 420 330 610',line(),18) + shape('M150 480Q310 410 430 520Q400 670 240 660Q130 610 150 480Z',coat('#6b6380','#8d83a0')) +
      lidded(580,270,98,[.34,-.06],'#80778e',.46,2,p.belly) + shape('M770 320C860 280 940 330 920 400Q960 460 900 520Q810 570 742 500Q700 390 770 320Z',coat('#eab0c0','#c98aa0')) + stroke('M786 424Q860 440 924 416',line(),18) + stroke(noodle,line(),60) + stroke(noodle,scarlet,34) + bubbles([900,190,40],[968,112,26],[850,90,18])
  }),fireLight),
  // Two hundred years old, and behind him everybody is a shoal, whatever he was before.
  orange_roughy: () => scene(['#1d4a63','#2f6f7c','#79b7a0'],(() => {
    const mate = shape('M-120 20C-120 -90 30 -110 100 -20L160 -80Q140 0 160 90L100 40C40 110 -110 120 -120 20Z',coat('#d9603f','#f0a070'),20) + oval(-66,-10,26,26,p.heat) + oval(-66,-8,16,16,p.pupil)
    const odd = shape('M-90 30L-150 90M-60 60L-90 130M90 30L150 90M60 60L90 130','none',30) + stroke('M-90 30L-150 90M-60 60L-90 130M90 30L150 90M60 60L90 130','#b9a4e6',12) + shape('M-96 -20C-190 -40 -190 -130 -120 -150L-110 -100L-70 -140Q-50 -70 -80 -10ZM96 -20C190 -40 190 -130 120 -150L110 -100L70 -140Q50 -70 80 -10Z','#b9a4e6') + shape('M-110 20Q-90 -60 0 -60T110 20Q80 84 0 84T-110 20Z',coat('#b9a4e6','#e8ddfa')) + eye(-36,-50,34,[-.2,.1],p.foam) + eye(36,-50,34,[-.2,.1],p.foam) + stroke('M-34 50Q0 24 34 50',line(),14)
    // The stream, from the far end: up behind the mountain, over its top, and down to us.
    const way = along([[560,70],[760,70],[960,90],[1130,120],[1270,190],[1330,300],[1250,400]],5), r = sequence(9)
    return glow(1000,120,900,420,'#d2f0cc',.75) + path('M640 860L880 520L960 420L1040 250L1120 180L1190 260L1290 420L1400 560L1660 860Z','#0f2c36') + path('M1120 180L1040 250L960 420L1060 380L1090 300ZM880 520L960 420L930 600L780 860H640Z','#1f4a52') +
      `<defs><g id="mate">${mate}</g></defs>` + way.slice(0,-2).map(({ x,y,t }) => [0,1].map(() => { const k = .05+.42*t*t, w = 60+220*k, left = t > .72; return use('mate',round(x+w*(r()-.5)),round(y+w*(r()-.5)),k,`rotate(${left ? -36 : round(20*t)}) ${left ? '' : 'scale(-1 1) '}`) }).join('')).join('') + at(1204,480,odd,-8,.88) +
      at(596,450,shape('M210 -10C250 -70 330 -130 380 -110Q330 0 380 130C320 140 250 80 210 40Z',coat('#a03b36')) + shape('M-60 -170L-50 -250L0 -190L20 -260L60 -180L90 -240L120 -150L160 -190L170 -110Z','#a03b36') + shape('M60 190L90 250L20 220L10 260L-40 220L-60 250L-90 200Z',p.cream) +
        shape('M-250 60C-270 -60 -170 -190 0 -190C120 -190 190 -90 240 -20Q250 20 230 50C160 150 90 210 -20 210C-150 210 -240 150 -250 60Z',coat('#cf5b41','#e8926c')) + path('M-30 -182C-150 -176 -256 -66 -243 60C-234 146 -146 202 -40 203Q30 130 0 0Q-20 -90 -30 -182Z',coat('#e8926c','#fbd5b0')) + stroke('M-30 -170Q-20 -60 0 20T-30 188M-10 60Q-90 104 -170 74M-190 -90L-150 -134','#fbd5b0',17) + stroke('M80 -90q24 26 0 52M150 -50q24 26 0 52M90 0q24 26 0 52M160 40q24 26 0 52','#a03b36',13) +
        shape('M40 60Q130 40 170 110Q110 160 50 130Q20 90 40 60Z',coat('#a03b36','#e8926c'),11) + lidded(-124,-36,64,[-.06,.12],'#e8926c',.2,-10,p.heat) + stroke('M-232 112Q-190 66 -96 142',line(),40) + stroke('M-232 112Q-190 66 -96 142','#c22f3c',18),0,1.2)
  })()),
  // Somebody sinks, and here he is already, all sympathy.
  grenadier: () => scene(['#9a92c0','#4d4275','#221b40'],inked('sparks',() => glow(1180,-60,820,520,'#cfc8ea') + snow(18) + stroke('M960 40L800 -20M1370 150L1500 20M1180 330L1330 190',p.foam,14,.5) +
    at(38,0,shape('M900 90L1010 -60Q1080 20 1130 90Z',coat('#6b7a7a')) + shape('M390 130C520 20 740 10 890 90Q1220 40 1560 -190Q1330 170 1010 360C1000 590 830 730 610 720C390 720 250 600 256 430C260 290 320 190 390 130Z',coat('#7d8987','#e6e6da')) + shape('M960 400Q1090 330 1190 390Q1150 480 1010 500Q950 460 960 400Z',coat('#66757a','#9aa6a2')) + stroke('M900 250Q960 330 940 440',line(),18) +
    lidded(420,350,100,[.26,.3],'#7d8987',.16,-6,p.belly) + lidded(720,310,128,[.26,.3],'#7d8987',.16,6,p.belly) + stroke('M360 560Q560 690 830 510',line(),22) + stroke('M806 486Q850 500 856 540',line(),18) + shape('M690 604Q700 690 770 670T800 540Z',coat('#e08aa0','#f3bcc8'),12) + path(ring(520,470,12,18)+ring(596,462,12,18),line()) + stroke('M540 716Q520 760 548 800',line(),42) + stroke('M540 716Q520 760 548 800',p.belly,18)) +
    animal('fry','sparks',1200,590,250,150) + bubbles([1290,450,24],[1330,390,16])
  )),
  // It stands there, and stands there, and what falls, falls.
  tripod_fish: () => scene(['#6a5f9e','#a99bd2','#5a4a80'],inked('sparks',() => {
    const rod = (d: string, w: number) => stroke(d,line(),w+26) + stroke(d,p.foam,w)
    return glow(800,320,900,460,'#e6dcf8',.9) + path('M0 640Q800 590 1600 640V800H0Z','#4b3a70') + snow(8,p.foam,5) + rod('M800 500V740',26) + both('rod',rod('M-90 60L-480 344',36)+rod('M-110 -30Q-290 -140 -470 -376',26)+rod('M-120 0Q-330 -80 -590 -300',18)).replaceAll('<use ','<use y="400" x="800" ').replace('transform="scale(-1 1)"','transform="translate(1600 0) scale(-1 1)"') +
      at(800,440,shape('M-120 90L-210 200Q-130 210 -70 150ZM120 90L210 200Q130 210 70 150Z','#7d4f70') + shape('M0 -190C140 -190 216 -90 216 20S130 190 0 190S-216 120 -216 20S-140 -190 0 -190Z',coat('#8f5f80','#e1bacc')) + at(0,-60,gape(132,108,'#e9c0d0','#2b1238')) + both('ey',eye(166,50,46,[-.24,-.34]))) + falling(800,190,42,190)
  })),
  // The end of it has come off again. There was plenty.
  giant_oarfish: () => scene(['#46567f','#2b2e5c','#151233'],inked('sparks',() => {
    const w: At[] = [[430,290],[460,470],[610,610],[790,520],[890,330],[1020,250],[1140,350],[1170,500]], bit: At[] = [[1200,600],[1220,680],[1290,720],[1360,670]]
    const flag = (i: number) => { const a = (-150+i*24)*PI/180, l = 210+40*sin(i*.6), x = round(420+l*cos(a)), y = round(240+l*sin(a)*.86); return `M420 230Q${round(420+l*.6*cos(a-.2))} ${round(240+l*.6*sin(a-.2))} ${x} ${y}` }
    const crest = many(7,flag), tips = many(7,i => { const [x,y] = flag(i).split(' ').slice(-2).map(Number) as [number,number]; return shape(ring(x,y,30,22),scarlet) })
    return glow(500,-40,1100,460,'#7f93c0',.6) + snow(12) + at(66,34,shape(band(w,86,50,-.3),scarlet) + shape(band(w,74,42),coat('#c9d6e0','#b7a6cc')) + stroke(crest,line(),36) + stroke(crest,scarlet,14) + tips + shape('M400 180C520 160 560 260 520 340Q440 390 360 360L300 340Q270 320 280 290Q310 200 400 180Z',coat('#d3dee6','#c7b5cf')) +
      shape('M312 280Q270 270 262 306Q270 350 320 344Q344 310 312 280Z',coat('#e1bacc','#c98aa0')) + lidded(420,262,54,[-.1,.1],'#aebccb',.44,-4) + shape(band(bit,50,10),coat('#c9d6e0','#b7a6cc')) + shape(ring(1172,512,40,16),'#e9a0b4') + shape(ring(1198,600,46,18),'#e9a0b4') + stroke('M1100 570L1060 600M1270 560L1316 536',p.foam,16),0,.92)
  })),
}
