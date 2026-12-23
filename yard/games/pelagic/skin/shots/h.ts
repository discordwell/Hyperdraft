import { along, animal, at, band, blob, bubbles, burst, coat, eye, falling, fireLight, food, glow, inked, line, oval, p, path, ring, scene, sequence, shape, stroke, type At, type Scenes } from '../scenes/kit.ts'
import { both, gape, lidded, snow, trunk } from './kit.ts'

const { round, sin, cos, atan2, PI } = Math
const many = (n: number, one: (i: number) => string) => Array.from({ length: n },(_,i) => one(i)).join('')

/** A gill, or one arm of a plume: a feather along a line, `r` half its width where it is widest, its barbs swept to the tip and their ribs in `rib`. */
const feather = (points: readonly At[], r: number, skin: string, rib: string, steps = 3) => {
  const spine = along(points,steps).map(s => ({ ...s, l: r*sin(PI*Math.min(1,.2+.8*s.t))**.6 })), n = (v: number) => round(v)
  const barb = (s: typeof spine[number], k: 1|-1, out: number, on: number) => `${n(s.x+(s.u*k*out+s.v*on)*s.l)} ${n(s.y+(s.v*k*out-s.u*on)*s.l)}`
  return shape(`M${spine.map(s => `${barb(s,1,.5,0)}Q${barb(s,1,1.1,.1)} ${barb(s,1,1,.8)}L`).join('')}${[...spine].reverse().map(s => `${barb(s,-1,1,.8)}Q${barb(s,-1,1.1,.1)} ${barb(s,-1,.5,0)}`).join('L')}Z`,skin) +
    stroke(spine.slice(0,-1).map(s => `M${barb(s,1,.66,.5)}L${n(s.x)} ${n(s.y)}L${barb(s,-1,.66,.5)}`).join(''),rib,9)
}
/** The plume of a tube worm, up from 0,0, as a tulip's petals: `w` wide, `h` high, `open` how far they lean out. */
const tulip = (w: number, h: number, open: number, red: string, dark: string) => [-1,1,-.5,.5,0].map(k => {
  const s = (a: number, b: number) => `${round(w*a)} ${round(-h*b)}`, a = k*open, b = k*.5
  return shape(`M${s(b*.6-.12,-.05)}C${s(b-.35,.4)} ${s(a-.3,.7)} ${s(a+k*.2,1-.16*k*k)}C${s(a+.3,.7)} ${s(b+.35,.4)} ${s(b*.6+.12,-.05)}Z`,k*k === .25 ? dark : red)
}).join('')

const use = (id: string, x: number, y: number, k: number, more = '') => `<use href="#${id}" transform="translate(${round(x)} ${round(y)}) ${more}scale(${+k.toFixed(2)})"/>`

const scarlet = '#e02c48', wine = '#a3203f', blush = '#ff9aa0', shell = '#221b31'
/** The tube worm's own plume, which the Eelpout eats. */
const mauve = ['#b56fa6','#74407a'] as const
/** One skin over all that overlaps in `d`: the outline runs round the whole of it and not between its parts. */
const whole = (d: string, fill: string, width = 24) => shape(d,fill,width).replace('/>',' paint-order="stroke"/>')

export const shots: Scenes = {
  // As one looks at an organ: every turn another pipe, and not one of them has a mouth.
  giant_tube_worm: () => scene(['#33263a','#7c3a3c','#ff8f38'],inked('bottom',() => {
    const pipe = (x: number, w: number, y: number, plume = use('bud',x,y,w/88)) => plume + shape(`M${x-w} ${y}V860H${x+w}V${y}Z`,coat('#f6f0de','#b9a0ae')) +
      path(`M${x-w+7} ${y+40}h20V840h-20ZM${x+w-27} ${y+40}h20V840h-20Z`,'#ffb23a') + stroke(`M${x-round(w*.36)} ${y+66}V840`,p.foam,round(w*.22)) + shape(ring(x,y,w,round(w*.24)),'#5c4258')
    return glow(860,800,1250,760,'#ffe25a') + glow(1130,240,480,440,'#ffc85a',.85) + `<defs><g id="bud">${tulip(100,110,.5,...mauve)}</g></defs>` + pipe(64,84,664) + pipe(256,90,584) + pipe(462,96,500) + pipe(682,102,428) + pipe(916,108,364) + pipe(1172,122,304,at(1172,304,tulip(140,196,1.15,...mauve))) + pipe(1450,108,480) +
      `<defs>${[['a','#ff9a2a'],['b','#ffe25a']].map(([n,c]) => `<path id="${n}" fill="${c}" d="M-90 200C-130 80 -60 40 -64 -40C-20 -10 -14 30 -10 60C30 10 10 -60 -10 -110C90 -50 130 80 90 200Z"/>`).join('')}</defs>` + many(8,i => use('a',70+i*212,720+(i%2)*26,1.05+(i%3)*.14) + use('b',70+i*212,760+(i%2)*20,.8+(i%3)*.1)) + food(574,684,52) + food(1044,690,52)
  }),fireLight),
  // A tube too hot for anybody else, and out of it, in the cool, a contented face. A crumb that fell short is burning.
  ventworm: () => scene(['#d2f0f5','#86cbe1','#5a9fc4'],inked('bottom',() => {
    const w: At[] = [[500,440],[630,365],[790,325],[940,350],[1070,430]], back = along(w,3), red = '#cd283c'
    const flame = shape('M-84 40C-110 -40 -50 -70 -60 -130C-14 -104 -6 -70 0 -50C30 -90 14 -140 0 -170C90 -120 120 -20 84 40Q0 110 -84 40Z','#ff4f2a') + path('M-54 30C-70 -20 -30 -50 -34 -84C0 -60 4 -30 10 -14C30 -40 24 -70 20 -96C70 -50 84 0 54 36Q0 70 -54 30Z','#ffe25a')
    const tuft = (id: string, c: string) => `<g id="${id}">${shape('M30 20C-10 44 -74 34 -104 14C-134 4 -156 -20 -170 -46C-120 -36 -60 -46 -20 -36Q30 -24 30 20Z',c,11)}${stroke('M-96 -20Q-50 -26 -6 -12',p.foam,10)}</g>`
    return '<path d="M0 0H700Q660 200 740 390T680 800H0Z" fill="#ff6a2a"/><path d="M0 0H560Q610 210 540 420T590 800H0Z" fill="#ffb52e"/>' + glow(180,400,520,460,'#fff6b8') +
      shape('M-80 350C120 320 300 270 490 240L540 640C360 660 120 740 -80 770Z',coat('#e6d8be','#c07a5c')) + stroke('M80 336Q150 520 106 716M240 296Q320 480 276 684M390 262Q470 440 430 658',line(),11,.6) + at(514,440,shape(ring(0,0,66,204),'#ffd98a') + path(ring(4,0,42,170),'#5a2a30'),-7) +
      `<defs><g id="ga">${feather([[0,0],[40,-130],[120,-200],[230,-196]],56,red,blush)}</g><g id="gb">${feather([[0,0],[-10,-110],[30,-210],[120,-260]],54,wine,blush)}</g></defs>` + at(1046,516,'<use href="#gb"/>',232,.96) + at(1092,540,'<use href="#ga"/>',194,.88) + at(1056,400,'<use href="#gb"/>') +
      shape(band(w,108,98),coat('#d98aa0','#f3c3cc')) + stroke(back.slice(1,12).map(s => `M${round(s.x+s.u*30)} ${round(s.y+s.v*30)}Q${round(s.x+s.u*64+s.v*16)} ${round(s.y+s.v*64-s.u*16)} ${round(s.x+s.u*100)} ${round(s.y+s.v*100)}`).join(''),'#a3506e',11) +
      `<defs>${tuft('fa','#c9c3d4')}${tuft('fb','#a49db4')}</defs>` + [-1,-.6,-.16].map((k,j) => back.slice(1).map((s,i) => use((i+j)%2 ? 'fa' : 'fb',s.x+s.u*100*k,s.y+s.v*100*k,.9+.12*sin(i*2.3+j),`rotate(${round(atan2(-s.u,s.v)*180/PI+14-8*j+7*sin(i*1.9+j))}) `)).join('')).join('') +
      at(1112,410,'<use href="#ga"/>',-10) + shape(ring(1116,480,112,106),coat('#ecc3d0',p.foam)) +
      stroke('M1076 506Q1126 560 1180 500',line(),18) + stroke('M1046 456q28 24 54 2M1138 446q28 20 52 -6',line(),17) + bubbles([1300,470,26],[1354,410,16]) + at(376,622,flame,0,1.05) + food(376,622,48)
  }),fireLight),
  // Two hundred and fifty years of bends, and one of them has opened. Somebody in there has waited for it.
  old_seep_worm: () => scene(['#3d3439','#2a2329','#1a141a'],inked('bottom',() => {
    const tube = (points: readonly At[], r0: number, r1: number, c: string, d: string) => {
      const knots = along(points,6).map((s,i) => ({ ...s, r: (r0+(r1-r0)*s.t)*(i%3 ? .88 : 1.16) })), side = (k: 1|-1) => knots.map((s): At => [s.x+s.u*s.r*k,s.y+s.v*s.r*k])
      return shape(blob([...side(1),...side(-1).reverse()]),coat(c,d)) + stroke(knots.filter((_,i) => i%3 === 0).slice(1,-1).map(({ x,y,u,v,r }) => `M${round(x+u*r*.9)} ${round(y+v*r*.9)}q${round(v*26)} ${round(-u*26)} ${round(-u*1.8*r)} ${round(-v*1.8*r)}`).join(''),line(),13)
    }
    const old = '#8d6c62', far = '#5c4751', dark = '#3a2e37'
    return glow(850,290,420,440,'#ffe9a0',.95) + path('M900 -20H1120L960 640H640Z','#fff3c0').replace('/>',' opacity=".35"/>') + tube([[-60,190],[260,250],[500,120],[740,-60]],72,62,far,dark) + tube([[1660,150],[1400,230],[1190,110],[1040,-60]],78,60,far,dark) + eye(300,446,46,[.3,-.05],'#ffe04d') + eye(414,440,46,[.3,-.05],'#ffe04d') +
      tube([[250,880],[230,640],[520,540],[580,330],[340,190],[60,60]],86,70,old,dark) + tube([[1290,860],[1400,620],[1180,500],[1260,290],[1500,190]],86,70,old,dark) + tube([[-60,680],[300,750],[640,640],[980,720],[1660,570]],80,90,far,dark) +
      tube([[720,880],[640,730],[850,620],[830,440]],88,60,'#bd9580','#6a5058') + at(830,420,tulip(150,270,1,'#ff3048','#b01c38')) + shape(ring(830,424,68,20),p.paper)
  }),p.core),
  // A palm on a beach, to look at. Down in the bone the root has found the best of all that lies there.
  bone_worm: () => scene(['#1d1838','#352a5c','#5c4a86'],inked('sparks',() => {
    const roots: [from: number, to: number, way: At[]][] = [[30,5,[[640,400],[600,490],[500,450],[420,446],[324,508],[316,606],[402,672],[500,650]]],[15,4,[[430,452],[330,440],[220,480],[120,470],[20,500]]],[9,3,[[240,474],[170,540],[90,560],[30,610]]],[28,4,[[640,400],[690,500],[790,500],[890,470],[1010,490]]],[16,4,[[730,500],[820,560],[910,540],[1000,560]]],[9,3,[[840,556],[890,600],[960,600]]],[18,4,[[670,460],[650,560],[720,620],[820,636]]],[9,3,[[668,580],[620,630],[560,650]]]]
    const d = roots.map(([from,to,way]) => band(way,from,to)).join('')
    return glow(640,220,700,400,'#b59cf0',.8) + snow(9) + at(646,304,both('frond',feather([[-6,0],[-86,-56],[-166,-56],[-226,34]],46,wine,blush,2) + feather([[-6,10],[-100,-116],[-236,-134],[-340,-40]],58,scarlet,blush)) + feather([[0,0],[-14,-100],[10,-178]],54,scarlet,blush)) +
      shape('M-60 376C300 384 760 420 1050 410A145 145 0 1 1 1243 515A145 145 0 1 1 1050 624C760 640 300 730 -60 744Z',coat('#fbf4dc','#d9c79a'),16) + path('M-60 424C300 424 700 456 990 458Q1064 516 990 584C700 600 300 690 -60 700Z','#e2b878','#a8794e',10) +
      ([[60,650,24],[150,628,16],[214,560,18],[250,660,15],[540,560,20],[590,520,13],[560,604,12],[760,560,16],[1010,524,15],[850,520,13],[930,508,12]] as const).map(([x,y,r]) => oval(x,y,r*1.5,r,'#a8794e')).join('') + glow(412,566,240,190,'#ffd23a') +
      whole(d,scarlet) + food(411,566,76,'#ffd23a') + shape(band([[640,420],[634,360],[646,290]],46,34),coat('#ecc3d0','#c0708c')) + stroke('M592 392Q640 414 684 390M598 350Q640 370 676 346M606 312Q644 330 680 306',line(),10)
  })),
  // What the last one saw who came after it: his own teeth, a green sun, and a behind.
  bomber_worm: () => scene(['#0f3b38','#14504a','#1b5e4e'],(() => {
    const body = trunk([[650,520],[770,440],[900,460],[1040,430],[1170,372]],[40,84,96,92,76]), gum = '#0b2a2b'
    const blades = many(6,i => [-1,1].map(k => many(3,j => { const q = body.on(.1+i*.15,k*.7), l = 190+34*sin(i*2+j*2), a = (q.turn+k*(106+j*20))*PI/180, u = -sin(a)*15, v = cos(a)*15; return `M${round(q.x+u)} ${round(q.y+v)}L${round(q.x+l*cos(a))} ${round(q.y+l*sin(a))}L${round(q.x-u)} ${round(q.y-v)}Z` })).join(''))
    const palps: At[][] = [[[1190,320],[1280,300],[1296,232],[1244,180]],[[1200,390],[1276,424],[1312,376],[1290,322]]]
    const sac = (x: number, y: number, r = 66) => oval(x,y,r+14,r+14,line()) + oval(x,y,r,r,coat('#9cc83c','#cfef8c')) + oval(x-r*.24,y-r*.28,r*.44,r*.36,p.core)
    // The rims of his jaws, and a tooth that stands on one of them.
    const rim = (x: number, up: boolean) => { const t = (x+60)/1720, s = 2*t*(1-t); return round(up ? 300-430*s : 520+420*s) }
    const fang = (x: number, w: number, h: number) => { const y = rim(x,h > 0), l = rim(x-w,h > 0), r = rim(x+w,h > 0), b = h > 0 ? -20 : 20; return `M${x-w} ${l+b}Q${x-round(w*.4)} ${y+round(h*.5)} ${x+round(w*.1)} ${y+h}Q${x+round(w*.7)} ${y+round(h*.5)} ${x+w} ${r+b}Z` }
    return glow(480,400,760,560,'#c4f43c') + stroke('M1130 320L1096 220M1180 440L1240 540',line(),40) + stroke('M1130 320L1096 220M1180 440L1240 540','#c7a0b8',18) + sac(1086,196) + sac(1256,560) +
      whole(blades,'#fff3c8',22) + sac(806,212,60) + stroke('M898 196L950 172M906 240L960 236',p.foam,16) + palps.map(f => shape(band(f,38,10),coat('#996b89','#733d6e'))).join('') + shape(body.all,coat('#efd0d6','#c7b5cf')) + stroke(many(5,i => { const a = body.on(.17+i*.16,-.9), m = body.on(.2+i*.16), b = body.on(.17+i*.16,.9); return `M${a.x} ${a.y}Q${m.x} ${m.y} ${b.x} ${b.y}` }),'#a77f9c',9) +
      many(6,i => { const q = body.on(.1+i*.16); return at(q.x,q.y,oval(0,0,46,34,'#733d6e') + oval(-8,-10,22,10,'#b98bb0'),q.turn) }) + shape(ring(1190,364,82,76),coat('#efd0d6','#c7b5cf')) +
      shape(burst(470,400,13,290,176,.1),'#c4f43c') + path(burst(470,400,13,214,140,.2),p.foam) + shape(fang(110,100,170)+fang(300,90,120)+fang(1480,104,180)+fang(170,100,-160)+fang(1420,104,-180),'#6f9484') + shape('M-60 -60V300Q800 -130 1660 300V-60ZM-60 860V520Q800 940 1660 520V860Z',gum)
  })()),
  // It walks on. Behind it somebody holds a plate that shines and twitches, and out of the hole it left there is dinner.
  scale_worm: () => scene(['#4a3d78','#8d6f96','#f0c060'],inked('sparks',() => {
    const plate = 'M-116 -190Q0 -244 104 -176Q160 -20 74 176Q-20 236 -104 170Q-166 0 -116 -190Z', red = coat('#d9534a','#ffb08a')
    const on = Array.from({ length: 6 },(_,i): At => [860+i*170,340+round(((i-2.4)*17)**2/34)])
    const spike = (x: number, y: number, lean: number) => `M${x-30} ${y+60}Q${x-14} ${y-20} ${x-20+lean} ${y-124}Q${x+20} ${y-30} ${x+34} ${y+60}Z`
    return glow(1000,120,800,330,'#ffd9a0',.9) + glow(440,300,420,360,'#eaff8a') + shape(spike(680,280,-40)+many(11,i => spike(770+i*85,226-round(24*sin(i*.32)),-34+i*5)),'#6d6480') +
      many(9,i => shape(`M${690+i*118} 560C${680+i*118} 640 ${666+i*118} 700 ${700+i*118} 724Q${750+i*118} 740 ${782+i*118} 700Q${770+i*118} 620 ${800+i*118} 560Z`,coat('#80778e','#504864'))) +
      shape('M604 470C604 300 724 220 930 200H1700V640H860C700 640 604 600 604 470Z',coat('#80778e','#5a5070')) + `<defs><g id="plate">${shape(plate,coat('#bdb6cc','#e6e0ee'))}${stroke('M-84 -130Q-120 -10 -78 120',p.foam,16,.8)}</g></defs>` +
      on.map(([x,y],i) => i === 1 ? at(x-10,y+16,shape(plate,'#504864') + path(plate,'#c8f03c').replace('/>',' transform="translate(6 26) scale(.84 .82)"/>') + path(plate,'#fbffd8').replace('/>',' transform="translate(8 36) scale(.62)"/>')) : `<use href="#plate" x="${x}" y="${y}"/>`).join('') + glow(1026,350,330,300,'#eaff8a',.6) + food(1010,440,50) + falling(1044,636,50,130) +
      shape('M-80 290C40 220 130 190 210 225C260 145 360 125 430 185L400 248Q330 218 290 260Q264 320 306 368Q370 400 440 348L474 408C400 500 270 490 206 416Q120 440 -80 480Z',red) + at(500,296,shape(plate,coat('#d8ff5a',p.foam),22) + stroke('M-76 -110Q-104 0 -70 100',p.foam,22),16,.6) +
      shape('M340 156Q396 150 430 185L468 206L400 248Q372 232 340 232ZM368 390Q410 378 440 348L488 372L474 408Q430 456 376 462Z',coat('#ffb08a'))
  })),
  // It has bitten on iron, and the iron has not noticed.
  scaly_snail: () => scene(['#3e4c54','#66757a','#b0a88c'],inked('bottom',() => {
    const coil = 'M0 0C-20 -60 60 -90 100 -30C140 60 20 150 -90 110C-230 50 -210 -160 -40 -210C160 -260 300 -60 250 130C190 330 -100 400 -290 250', jaws = coat('#5f6f8a','#b9c8d6')
    const stalk = (d: string, x: number, y: number) => stroke(d,line(),56) + stroke(d,'#bdb6c6',30) + shape(ring(x,y,40),coat('#504259')) + oval(x-12,y-14,12,9,p.foam)
    return glow(1200,240,700,520,'#e4e2cc') + at(-46,0,shape('M250 660Q900 620 1290 650Q1400 700 1330 780Q900 860 290 820Q220 740 250 660Z',coat('#3a3546','#1c1924')) + many(8,i => shape(`M${290+i*128} 690h118q10 70 -59 92q-69 -22 -59 -92Z`,coat('#4b4658','#24202e'),10)) + stalk('M1230 520Q1190 440 1206 366',1204,352) + stalk('M1290 540Q1330 470 1318 410',1318,398) + shape('M1040 700C1030 550 1130 456 1240 490Q1360 530 1334 690Q1190 760 1040 700Z',coat('#bdb6c6','#8f86a0')) + stroke('M1210 640H1316',line(),16) +
      at(780,400,shape(ring(0,0,386,384),coat('#35313f','#15121c'),20) + stroke(coil,shell,78) + stroke(coil,'#efe6c8',46) + stroke('M-120 -324Q0 -366 110 -330',p.foam,20,.8),20) +
      shape('M20 190L74 380L140 200ZM170 190L228 384L296 196ZM330 190L384 330L420 270L452 306L476 180ZM30 640L90 500L150 650ZM180 650L244 520L300 664Z',p.foam) + shape('M-60 -60H680C740 0 720 100 640 150Q540 210 420 200Q200 190 -60 230Z',jaws) + oval(600,60,22,14,line()) + shape('M-60 610Q160 620 330 660Q400 700 340 760Q240 840 -60 860Z',jaws) +
      shape(burst(520,316,8,116,50,.2),'#ffe04d',12) + at(384,440,shape('M-60 -44L-16 -20L22 -54L60 -32L4 110Z',p.foam),40))
  }),p.foam),
  // It takes its neighbours like noodles, and thinks of something else.
  eelpout: () => scene(['#55686c','#a3a07c','#f4cf52'],inked('bottom',() => {
    const post = (x: number, w: number, y: number) => shape(`M${x-w} ${y}L${x-w-16} 860H${x+w+16}L${x+w} ${y}Z`,coat('#f3ecd6','#b9a99c')) + stroke(`M${x-w*.4} ${y+66}L${x-w*.5} 860`,p.foam,24) + shape(ring(x,y,w,30),'#6b4f66'), noodle = 'M920 420C1010 640 1060 180 1120 170T1186 330'
    return glow(760,880,1200,560,'#fff0a0') + at(1420,470,tulip(120,150,.5,...mauve)) + post(1420,98,470) + shape('M1090 330C1100 270 1130 240 1186 240T1280 330L1240 300L1210 350L1180 306L1150 350L1126 306Z',mauve[0],12) + post(1186,104,340) +
      stroke('M-60 330Q140 40 460 120',line(),250) + stroke('M-60 330Q140 40 460 120','#6b6380',222) + shape('M-80 330C80 150 380 50 610 130C780 180 850 270 846 340Q880 430 820 490C720 640 380 740 -80 720Z',coat('#80778e','#d9b0bd')) + stroke('M330 260Q430 420 330 610',line(),18) + shape('M150 480Q310 410 430 520Q400 670 240 660Q130 610 150 480Z',coat('#6b6380','#8d83a0')) +
      lidded(580,270,98,[.34,-.06],'#80778e',.46,2,p.belly) + shape('M770 320C860 280 940 330 920 400Q960 460 900 520Q810 570 742 500Q700 390 770 320Z',coat('#eab0c0','#c98aa0')) + stroke('M786 424Q860 440 924 416',line(),18) + stroke(noodle,line(),60) + stroke(noodle,mauve[0],34) + bubbles([900,190,40],[968,112,26],[850,90,18])
  }),fireLight),
  // Two hundred years old, and behind him everybody is a shoal, whatever he was before.
  orange_roughy: () => scene(['#153f58','#1f5c6a','#3f8f86'],(() => {
    const mate = shape('M60 -84L30 -140L-10 -96L-40 -136L-70 -70Z','#a03b36') + shape('M120 20C120 -90 -30 -110 -100 -20L-170 -90Q-146 0 -170 100L-100 40C-40 110 110 120 120 20Z',coat('#d9603f','#f0a070')) + stroke('M14 -70Q-6 10 20 84','#fbd5b0',14) + oval(58,-16,36,36,line()) + oval(58,-16,26,26,p.heat) + oval(62,-14,17,17,p.pupil) + stroke('M112 46Q84 26 56 58',line(),14)
    const legs = 'M-60 0L-150 -30M-60 30L-160 20M-50 56L-150 76', arms = 'M60 -10Q120 -40 150 -30M60 40Q120 60 150 50'
    const odd = stroke(legs+arms,line(),36) + stroke(legs+arms,'#b9a4e6',14) + shape('M140 -60Q190 -96 250 -66L200 -44L252 -20Q190 6 144 -10ZM140 26Q190 0 250 24L204 44L250 72Q190 100 144 72Z','#b9a4e6') + shape('M-90 30Q-80 -60 10 -60T100 26Q70 90 0 90T-90 30Z',coat('#b9a4e6','#e8ddfa')) + eye(6,-54,32,[.24,.06],p.foam) + eye(66,-50,32,[.24,.06],p.foam) + stroke('M20 58Q50 22 80 54',line(),15)
    const rows = [[130,.36,900],[212,.42,790],[304,.48,560],[410,.55,640],[530,.62,540],[664,.7,730]] as const
    return glow(1000,200,900,520,'#a8dcc0',.75) + `<defs><g id="mate">${mate}</g></defs>` + rows.map(([y,k,to],j) => many(7,i => { const x = to-i*330*k-(j%2)*50; return x < -80 || (j === 3 && i < 2) ? '' : use('mate',x,y+14*sin(i*2.2+j),k) })).join('') + at(446,400,odd,-6,.66) +
      at(1040,400,shape('M-210 -10C-250 -70 -330 -130 -380 -110Q-330 0 -380 130C-320 140 -250 80 -210 40Z',coat('#a03b36')) + shape('M60 -170L50 -250L0 -190L-20 -260L-60 -180L-90 -240L-120 -150L-160 -190L-170 -110Z','#a03b36') + shape('M-60 190L-90 250L-20 220L-10 260L40 220L60 250L90 200Z',p.cream) +
        shape('M250 60C270 -60 170 -190 0 -190C-120 -190 -190 -90 -240 -20Q-250 20 -230 50C-160 150 -90 210 20 210C150 210 240 150 250 60Z',coat('#cf5b41','#e8926c')) + path('M30 -182C150 -176 256 -66 243 60C234 146 146 202 40 203Q-30 130 0 0Q20 -90 30 -182Z',coat('#e8926c','#fbd5b0')) + stroke('M30 -170Q20 -60 0 20T30 188M10 60Q90 104 170 74M190 -90L150 -134','#fbd5b0',17) + stroke('M-80 -90q-24 26 0 52M-150 -50q-24 26 0 52M-90 0q-24 26 0 52M-160 40q-24 26 0 52','#a03b36',13) +
        shape('M-40 60Q-130 40 -170 110Q-110 160 -50 130Q-20 90 -40 60Z',coat('#a03b36','#e8926c'),11) + eye(124,-36,66,[.12,.02],p.heat) + stroke('M60 -132L192 -104',line(),24) + stroke('M232 112Q190 66 96 142',line(),40) + stroke('M232 112Q190 66 96 142','#c22f3c',18),0,.98)
  })()),
  // Somebody sinks, and here he is already, all sympathy.
  grenadier: () => scene(['#9a92c0','#4d4275','#221b40'],inked('sparks',() => glow(1180,-60,820,520,'#cfc8ea') + snow(18) + stroke('M960 40L800 -20M1370 150L1500 20M1180 330L1330 190',p.foam,14,.5) +
    at(70,22,shape('M900 90L1010 -60Q1080 20 1130 90Z',coat('#6b7a7a')) + shape('M390 130C520 20 740 10 890 90Q1220 40 1560 -190Q1330 170 1010 360C1000 590 830 730 610 720C390 720 250 600 256 430C260 290 320 190 390 130Z',coat('#7d8987','#e6e6da')) + shape('M960 400Q1090 330 1190 390Q1150 480 1010 500Q950 460 960 400Z',coat('#66757a','#9aa6a2')) + stroke('M900 250Q960 330 940 440',line(),18) +
    eye(420,350,100,[.26,.3],p.belly) + eye(720,310,128,[.26,.3],p.belly) + stroke('M322 232Q390 190 476 190M632 128Q746 118 846 186',line(),22) + stroke('M360 560Q560 690 830 510',line(),22) + stroke('M806 486Q850 500 856 540',line(),18) + shape('M690 604Q700 690 770 670T800 540Z',coat('#e08aa0','#f3bcc8'),12) + path(ring(520,470,12,18)+ring(596,462,12,18),line()) + stroke('M540 716Q520 760 548 800',line(),42) + stroke('M540 716Q520 760 548 800',p.belly,18),0,.88) +
    animal('fry','sparks',1200,590,250,150) + bubbles([1290,450,24],[1330,390,16])
  )),
  // It stands there, and stands there, and what falls, falls.
  tripod_fish: () => scene(['#6a5f9e','#a99bd2','#5a4a80'],inked('sparks',() => {
    const rod = (d: string, w: number) => stroke(d,line(),w+26) + stroke(d,p.foam,w)
    return glow(800,320,900,460,'#e6dcf8',.9) + path('M0 640Q800 590 1600 640V800H0Z','#4b3a70') + snow(8,p.foam,5) + rod('M800 500V740',26) + both('rod',rod('M-90 60L-480 344',36)+rod('M-110 -30Q-290 -140 -470 -376',26)+rod('M-120 0Q-330 -80 -590 -300',18)).replaceAll('<use ','<use y="400" x="800" ').replace('transform="scale(-1 1)"','transform="translate(1600 0) scale(-1 1)"') +
      at(800,440,shape('M-120 90L-210 200Q-130 210 -70 150ZM120 90L210 200Q130 210 70 150Z','#7d4f70') + shape('M0 -190C140 -190 216 -90 216 20S130 190 0 190S-216 120 -216 20S-140 -190 0 -190Z',coat('#8f5f80','#e1bacc')) + at(0,-60,gape(132,108,'#e9c0d0','#2b1238')) + both('ey',eye(166,50,46,[-.24,-.34]))) + falling(800,190,42,190)
  })),
  // The end of it has come off again, and wriggles away. There was plenty.
  giant_oarfish: () => scene(['#46567f','#2b2e5c','#151233'],inked('sparks',() => {
    const w: At[] = [[1130,380],[1140,500],[1070,630],[950,610],[890,450],[850,270],[760,180],[680,270],[660,440],[610,590],[530,600],[490,480],[468,360],[410,290]], bit: At[] = [[330,390],[376,480],[322,570],[366,670]]
    const spine = along(w,6), r = (t: number) => 52-24*t, silver = coat('#c9d6e0','#a9a2c6')
    const off = (s: typeof spine[number], k: number, more = 0) => `${round(s.x+s.u*(r(s.t)*k+more))} ${round(s.y+s.v*(r(s.t)*k+more))}`
    const mane = `M${off(spine[0]!,.4)}${spine.map((s,i) => i ? `Q${off(s,1,i%2 ? 46 : 10)} ${off(s,1,i%2 ? 20 : 26)}` : '').join('')}${[...spine].reverse().map(s => `L${off(s,.6)}`).join('')}Z`
    const flag = (i: number) => { const a = (-168+i*23)*PI/180, l = 196+24*sin(i*.55); return [round(1130+l*cos(a)),round(330+l*sin(a)),a] as const }
    const crest = many(7,i => { const [x,y,a] = flag(i); return `M1130 330Q${round(1130+110*cos(a-.3))} ${round(330+110*sin(a-.3))} ${x} ${y}` })
    return glow(1150,-40,1000,460,'#7f93c0',.6) + at(-16,0,shape(mane,scarlet,11) + shape(band(w,52,28),silver,12) + stroke(spine.slice(4,-3).filter((_,i) => i%4 !== 3).map((s,i) => `M${off(s,i%3 ? -.3 : .24)}h0`).join(''),'#6d6a90',19) + at(406,287,shape(ring(0,0,30,13),'#8f8bab',9),-52) +
      shape(band(bit,38,6),silver,12) + at(331,386,shape(ring(0,0,40,16),'#8f8bab',9),-34) + stroke('M1160 420Q1230 500 1190 600',line(),32) + stroke('M1160 420Q1230 500 1190 600',scarlet,12) + shape(ring(1186,616,20,32),scarlet,11) +
      stroke(crest,line(),34) + stroke(crest,scarlet,14) + many(7,i => { const [x,y,a] = flag(i); return at(x,y,shape(ring(0,0,30,20),coat(scarlet,'#ff8f8f'),11),round(a*180/PI)) }) +
      shape('M1070 400C1050 300 1110 250 1190 262Q1250 290 1290 350Q1316 380 1286 410Q1200 440 1130 440Q1080 430 1070 400Z',coat('#d3dee6','#c7b5cf'),12) + shape('M1262 322Q1310 330 1320 376Q1310 420 1268 412Q1244 366 1262 322Z',coat('#e1bacc','#c98aa0'),12) + eye(1170,336,52,[-.28,.2],p.heat) + stroke('M1262 408Q1210 420 1180 396',line(),12))
  })),
}
