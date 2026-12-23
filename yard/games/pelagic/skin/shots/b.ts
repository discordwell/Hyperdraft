import { along, animal, at, band, beams, coat, eye, food, glow, ground, inked, lilac, line, oval, p, path, ring, scene, sequence, shape, stroke, type At, type Scenes } from '../scenes/kit.ts'
import { both, lidded, snow, surface } from './kit.ts'

const { round, sin, cos, PI } = Math

/** A leg like a post, from the body out to the knee and down to a foot close by; its pale side is turned to the light in the middle. */
const post = (points: readonly At[], r0: number, r1: number, skin: string) => {
  const { x,y,t } = along(points,2)[2]!
  return shape(band(points,r0,r1),skin) + path(band(points,r0*.3,r1*.3,1.7),'#c9b0ea') + shape(ring(round(x),round(y),round((r0+(r1-r0)*t)*1.5)),coat('#80778e','#bdb6c6'))
}
/** A fry from in front who has just looked up. */
const caught = () => both('half',shape('M100 10L190 -40L170 60Z',coat(p.lemon,'#b9a32a'),10)) + shape('M0 -120C80 -120 124 -60 124 14C124 90 70 122 0 122S-124 90 -124 14C-124 -60 -80 -120 0 -120Z',coat('#fbf6dc','#d9c98f')) +
  both('white',oval(58,-34,60,60,line()) + oval(58,-34,50,50,p.foam) + oval(54,-56,24,24,p.pupil)) + oval(0,66,18,22,p.pupil)

/** A brittle star's arm, all whip, with bristles down both sides. */
const whip = (points: readonly At[], skin: string, r0 = 44, r1 = 10) => {
  const hairs = along(points,5).slice(2,-1).map(({ x,y,u,v,t }) => { const l = r0+(r1-r0)*t+28; return `M${round(x+u*l+v*14)} ${round(y+v*l-u*14)}L${round(x)} ${round(y)}L${round(x-u*l+v*14)} ${round(y-v*l-u*14)}` }).join('')
  return stroke(hairs,line(),26) + stroke(hairs,'#f0cbd6',10) + shape(band(points,r0,r1),skin)
}

/** Lamps with their shine. */
const lamps = (all: readonly (readonly [x: number, y: number, r: number])[], color: string, core: string, rim: string) => all.map(([x,y,r]) => glow(x,y,r*3.2,r*3.2,color)).join('') + path(all.map(([x,y,r]) => ring(x,y,r)).join(''),core,rim,8)

const plum = '#8a3f62'
/** What is clear as glass has a thin rim. */
const clear = (d: string, fill = coat('#fff3f6','#eb9db6')) => path(d,fill,plum,12)
const limb = (d: string, w: number) => stroke(d,plum,w+18) + stroke(d,'#fde3ea',w)

/** Spines straight out of one point with a bulb of poison on each, from one angle to another. */
const urchin = (n: number, long: number, from: number, to: number) => {
  const all = Array.from({ length: n },(_,i) => { const a = from+(to-from)*i/(n-1), l = long*[1,.8,.92][i%3]!; return [round(l*cos(a*PI/180)),round(l*sin(a*PI/180)),round(a)] as const })
  const some = (odd: number) => all.filter((_,i) => i%2 === odd).map(([x,y]) => `M0 0L${x} ${y}`).join('')
  return `<defs><g id="bulb">${shape('M-20 -14Q14 -38 44 -10L104 0L44 10Q14 38 -20 14Z',coat('#f6ffc8','#a8d84a'),11)}</g></defs>` + stroke(some(0)+some(1),line(),50) + stroke(some(0),'#e0304a',28) + stroke(some(1),'#ffd23a',28) +
    all.map(([x,y,a]) => `<use href="#bulb" transform="translate(${x} ${y}) rotate(${a})"/>`).join('')
}

export const shots: Scenes = {
  // From the ground, in a hall of legs: the roof has bent down, and it has brought a straw.
  sea_spider: () => inked('sparks',() => {
    const pair = ([kx,ky,mx,my,x]: readonly [number,number,number,number,number], a: number, b: number, skin: string) => both('leg'+x,post([[50,0],[kx,ky],[mx,my],[x,my+380]],a,b,skin))
    return scene(['#4d3480','#8d63a8','#4b3570'],glow(800,270,860,580,'#ffc877') + glow(800,240,440,340,'#fffbe0') + ground(630,'#8a6aa8','#33244f') +
      at(800,230,pair([80,-50,230,150,330],10,22,'#8468a8') + pair([230,-76,370,270,600],14,48,'#694f92') + pair([400,-150,590,250,730],20,104,'#4f3a78')) + shape('M772 280L786 440L766 466H846L826 440L840 280Z',coat('#d5cde0','#80778e')) +
      shape('M680 206Q690 130 756 136Q800 98 844 136Q910 130 920 206Q930 280 856 308Q800 334 744 308Q670 280 680 206Z',coat('#6d5390','#2c1f48')) + eye(752,216,44,[.12,.36],p.lemon) + eye(848,216,44,[-.12,.36],p.lemon) +
      oval(806,716,150,26,'#33244f',.7) + at(806,592,caught()))
  }),
  // It leaves an arm to whoever bit it, and is off on the other four.
  brittle_star: () => inked('sparks',() => {
    const c = [945,340] as const, cream = coat('#fff8e2','#e6c3cc'), opal = coat('#e6d6f2','#b496cc')
    return scene(['#3a2c70','#6550a6','#8f78c8'],beams(1000,900,5) + ground(620,'#8d74bc','#4e3b80') + oval(990,726,270,26,'#3a2c70',.6) + whip([[500,400],[590,420],[610,520],[560,600],[620,660]],cream,34) +
      shape('M-60 -20C160 -30 380 60 450 260Q520 400 420 520C330 680 140 760 -60 780Z',coat('#4f86a4','#c3dbdc')) + shape('M340 362C400 280 520 280 540 350Q546 390 500 396L330 400ZM330 412L500 404Q550 420 530 466C490 530 390 510 340 456Z',coat('#ff9fb4','#b0567a')) + stroke('M330 406H500',line(),12) +
      oval(340,210,84,84,line()) + oval(340,210,71,71,p.foam) + oval(376,232,28,28,p.pupil) + stroke('M250 116Q330 64 420 120',line(),18) +
      whip([c,[900,210],[950,120],[1060,140]],opal) + whip([c,[1085,300],[1175,210],[1295,270]],cream) + whip([c,[910,500],[800,540],[740,690]],cream) + whip([c,[1075,440],[1165,540],[1290,690]],opal) + shape(ring(823,360,44,38),'#ff9fb4') +
      at(...c,shape(ring(0,0,122,116),coat('#80778e','#504259')) + oval(-4,-8,94,88,coat('#ffdbe5','#c79ab4')) + path([0,1,2,3,4].map(i => ring(round(54*cos(i*1.257-1.4)),round(54*sin(i*1.257-1.4))-8,18)).join(''),p.cream,line(),7)) +
      food(700,280,52) + food(640,180,40,p.pink) + stroke('M790 430h-80M600 730h-90M680 764h-60',p.foam,18,.9),lilac)
  }),
  // From behind and below, at night: one beat of the tail and up, and the others go up too.
  lanternfish: () => {
    const night = coat('#1c4a44','#06151a'), fin = coat('#24584f','#0b2527'), up = (x: number, y: number, k: number) => `<use href="#up" transform="translate(${x} ${y}) rotate(-24) scale(${k})"/>`
    return scene(['#62bb92','#297a66','#08242a'],surface(1080,120,500,'#a4e6ba') + snow(12,'#d6ffe0') +
      `<defs><g id="up">${path('M-150 60Q-60 -60 90 -70Q130 -60 120 -30Q40 60 -150 60ZM-140 60L-230 20L-210 130Z','#0b2527') + stroke('M-110 56h0M-60 48h0M-10 34h0M36 14h0M76 -12h0','#d2f878',24)}</g></defs>` + up(470,180,.6) + up(1330,600,.76) +
      shape('M850 290Q750 170 610 160Q620 310 730 420Z',fin) + shape('M640 600C620 470 760 270 960 170C1090 108 1262 104 1310 170C1322 300 1190 480 1010 590C870 670 690 690 640 600Z',night) + path('M740 420Q850 260 1000 196Q1100 160 1190 160Q1090 190 1010 230Q860 300 740 420Z','#8fe0b0') +
      eye(1160,256,92,[.12,-.24],p.glow) + stroke('M1290 220Q1280 270 1250 300','#06151a',14) + shape('M1060 550Q1150 630 1130 740Q990 710 930 620Z',fin) + shape('M690 600C560 520 420 330 210 200C240 390 290 490 380 580C290 640 250 730 230 890C430 830 610 730 710 640Z',fin) + stroke('M670 598L270 280M650 606L390 582M660 628L290 820','#8fe0b0',11) +
      lamps([[740,628,30],[830,632,29],[916,604,27],[996,556,25],[1068,496,23],[1130,430,21],[1180,362,19]],'#d2f878','#f4ffd0','none'))
  },
  // In the middle of them. One puts its lamps on, and the next one answers.
  krill: () => inked('sparks',() => {
    const r = sequence(9), one = '<path id="one" stroke-width="12" d="M-70 10Q-60 -40 0 -44Q60 -40 90 40L60 70Q40 10 -10 12Q-50 20 -70 10ZM-40 14L-50 50M-14 14L-20 50M12 18L6 50M-66 -6Q-120 -50 -170 -40"/>'
    const few = [[-300,-50,.9,8],[-90,40,1,-10],[130,-40,.8,14],[320,50,1.05,-6]].map(([x,y,k,a]) => `<use href="#one" transform="translate(${x} ${y}) rotate(${a}) scale(${k})"/>`).join('')
    const rows = [[96,.2,11,'#f3b3c6'],[180,.27,9,'#f0a5bc'],[280,.36,7,'#ea95b0'],[400,.48,6,'#e385a3'],[540,.62,5,'#da7496'],[690,.8,4,'#d06488']] as const
    return scene(['#d9efc4','#bfe3b8','#7fc6a0'],glow(800,370,1000,520,'#ffd3de') + glow(800,400,900,420,'#f9c3d1') + `<defs>${one}<g id="few">${few}</g></defs>` +
      rows.map(([y,k,n,c],j) => `<g fill="${c}" stroke="${c}">` + Array.from({ length: n },(_,i) => `<use href="#few" transform="translate(${round(1700*(i+.5*(j%2))/(n-1)-50)} ${round(y+44*(r()-.5))}) rotate(${round(24*r()-12)}) scale(${k})"/>`).join('') + '</g>').join('') +
      at(1236,560,`<use href="#one" fill="#ffe3ec" stroke="${plum}"/>` + lamps([[-46,18,11],[-10,20,11],[26,28,11],[52,58,11]],'#46b8ff','#dff6ff',plum),-6,1.35) +
      clear('M1160 176L1220 90L1306 116L1280 190L1336 250L1240 284Z',coat('#f3a9c0','#c9688a')) + [[1170,246,64],[1096,256,90],[1014,284,116],[922,322,140],[820,370,160]].map(([x,y,h],i) => at(x!,y!,clear(ring(0,0,72+i*8,h!)),34-i*7)).join('') +
      limb('M560 520Q470 590 500 700M640 560Q570 620 600 730M720 580Q680 640 700 740M800 570Q790 640 800 730',18) + limb('M540 300Q440 130 290 170M640 270Q620 130 470 90',13) +
      clear('M600 210L660 280C790 280 850 380 820 480C790 580 700 610 610 600C510 590 440 540 440 440C440 340 510 280 570 280Z') + eye(490,410,86,[-.1,.1],'#5a2146') + eye(730,420,86,[-.1,.1],'#5a2146') + stroke('M580 512Q610 532 640 512',plum,12) +
      lamps([[550,572,25],[640,586,25],[726,562,25],[830,520,24],[920,462,23],[1006,396,22],[1084,336,20]],'#46b8ff','#dff6ff',plum))
  }),
  // Its host has heard the bite, and is not surprised.
  fire_urchin: () => inked('bottom',() => {
    const crab = '#8f86b8', legs = 'M470 650L250 590L150 860M500 720L350 720L300 860M890 650L1110 590L1210 860M860 720L1010 720L1060 860', bulb = (x: number, y: number, a: number) => `<use href="#bulb" transform="translate(${x} ${y}) rotate(${a}) scale(.8)"/>`
    return scene(['#ffe48a','#ffb85a','#b8604a'],glow(680,300,860,520,'#fffbe0') + at(680,430,urchin(21,310,-204,24)) + shape(ring(680,430,176,150),coat('#e8324c','#8a1636')) + path('M660 300L560 440H610L672 310ZM700 300L800 440H750L688 310Z','#ffd23a',line(),8) +
      stroke(legs,line(),76) + stroke(legs,crab,50) + shape('M380 610Q420 470 680 470T980 610Q920 790 680 800T380 610Z',coat('#b9afdc','#6a5f94')) + lidded(580,540,70,[.24,.1],crab,.46,0,p.foam) + lidded(780,540,70,[.24,.1],crab,.46,0,p.foam) + stroke('M600 690Q680 650 760 680',line(),18) +
      at(1210,320,shape('M120 -40L330 -170L300 10L340 180L120 60Z',coat('#4f8f90','#2f6a70')) + shape('M-120 -20C-90 -130 40 -170 150 -110Q230 -40 200 40Q120 150 0 140Q-110 120 -120 -20Z',coat('#5f9c9a','#d3ece2')) + bulb(-150,80,140) +
        shape('M-70 10C-130 60 -210 30 -206 -30C-200 -100 -90 -110 -60 -50Z',coat('#ff7f78','#c02a48')) + shape('M-64 14C-110 0 -200 16 -196 74C-184 140 -80 130 -50 74Z',coat('#ff7f78','#c02a48')) + oval(-160,-46,22,14,'#ffd0c8') + bulb(-150,-60,220) + bulb(-104,100,110) +
        stroke('M-20 -80L50 -46L-14 -10',line(),20) + path('M50 14Q20 64 50 78Q80 64 50 14Z','#bfeaff',line(),9)) + stroke('M1080 170L1030 110M1144 140L1120 74',p.foam,18))
  }),
  // The lid goes up, and somebody is there.
  flashlight_fish: () => scene(['#0c211c','#07130f','#040b09'],glow(900,500,820,460,'#c8ff6a',.6) + path('M600 420L1640 90V890L600 620Z','#e4ff9a').replace('/>',' opacity=".32"/>') + path('M1040 430L1640 300V740L1040 530Z','#123325').replace('/>',' opacity=".38"/>') +
    path('M-40 -40H440C640 20 780 160 806 330Q870 360 850 420Q800 450 740 440Q800 470 800 520C780 640 660 780 480 840H-40Z','#1c152a') + stroke('M440 -40C640 20 780 160 806 330Q870 360 850 420Q800 450 700 430M790 520C770 640 660 780 480 840','#c4f57a',16) +
    glow(520,550,420,290,'#d8ff7a',.8) + eye(500,240,122,[.26,.16],'#e5dc4a') + at(510,560,shape(ring(0,0,216,116),'#0d0818') + oval(0,0,188,90,coat('#d8ff7a','#8fe03a')) + oval(-6,-4,140,44,p.foam) + shape('M-226 -20Q-170 -150 10 -146T226 -20Q120 -96 0 -94T-226 -20Z',coat('#4a3d66','#241a38'),10),-8) +
    at(1112,480,animal('fry','blue',0,0,470,0,true) + oval(-131,-14,64,64,line()) + oval(-131,-14,52,52,p.foam) + oval(-146,-10,17,17,p.pupil),5)),
}
