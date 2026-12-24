import { along, animal, at, band, beams, coat, eye, food, glow, ground, inked, lilac, line, oval, p, path, ring, scene, sequence, shape, stroke, type At, type Scenes } from '../scenes/kit.ts'
import { both, lidded, snow, surface, trunk } from './kit.ts'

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
    return scene(['#3a2c70','#6550a6','#8f78c8'],beams(1000,900,5) + ground(620,'#8d74bc','#4e3b80') + oval(990,726,270,26,'#3a2c70',.6) + path('M300 404L560 330V480Z','#5a2146') + whip([[500,404],[590,420],[610,520],[560,600],[620,660]],cream,34) +
      shape('M-60 -20C160 -30 380 50 440 220Q476 292 556 322Q590 338 560 362Q440 372 300 404Q440 430 556 450Q584 478 536 508Q462 536 420 580C330 690 140 760 -60 780Z',coat('#4f86a4','#c3dbdc')) + path('M388 385l28 40 24-49zM446 375l28 46 26-51zM420 427l26-34 24 41z',p.foam,line(),8) +
      oval(340,210,84,84,line()) + oval(340,210,71,71,p.foam) + oval(376,232,28,28,p.pupil) + stroke('M250 116Q330 64 420 120',line(),18) +
      whip([c,[900,210],[950,120],[1060,140]],opal) + whip([c,[1085,300],[1175,210],[1295,270]],cream) + whip([c,[910,500],[800,540],[740,690]],cream) + whip([c,[1075,440],[1165,540],[1290,690]],opal) + shape(ring(823,360,44,38),'#ff9fb4') +
      at(...c,shape(ring(0,0,122,116),coat('#80778e','#504259')) + oval(-4,-8,94,88,coat('#ffdbe5','#c79ab4')) + path([0,1,2,3,4].map(i => ring(round(54*cos(i*1.257-1.4)),round(54*sin(i*1.257-1.4))-8,18)).join(''),p.cream,line(),7)) +
      food(700,280,52) + food(640,180,40,p.pink) + stroke('M790 430h-80M600 730h-90M680 764h-60',p.foam,18,.9),lilac)
  }),
  // From below, against the moon: up they go, and the one that went most often is the biggest.
  lanternfish: () => {
    const night = coat('#1c4a44','#06151a'), fin = coat('#3f8f78','#1b5048'), ray = '#a9ecc4', green = '#d2f878'
    const fish = trunk([[626,566],[822,546],[1005,454],[1144,310],[1240,156]],[30,88,140,162,158,134,92,30],6), root = fish.on(0), back = fish.on(.46,-.8), belly = fish.on(.25,.8), side = fish.on(.56,.05)
    const small = (x: number, y: number, k: number, turn: number) => `<use href="#small" transform="translate(${x} ${y}) rotate(${turn}) scale(${k})"/>`
    return scene(['#3a9478','#1c6154','#071f22'],surface(900,300,540,'#86d3ac') + snow(10,'#d6ffe0') +
      `<defs><g id="small">${path('M130 -6Q60 -66 -30 -52Q-90 -38 -124 -12L-214 -66Q-184 0 -214 62L-124 12Q-90 40 -30 52Q70 60 130 -6Z','#0b2a2b') + stroke('M-104 14h0M-62 28h0M-16 36h0M32 34h0M76 20h0',green,20) + oval(74,-14,24,24,green) + oval(77,-17,17,17,p.pupil)}</g></defs>` + small(374,352,.42,-34) + small(560,214,.8,-36) +
      at(back.x,back.y,shape('M120 20L-20 -150Q-80 -150 -110 -120L-90 30Z',fin),back.turn) + at(belly.x,belly.y,shape('M70 -20Q30 90 -60 130Q-110 90 -90 -20Z',fin),belly.turn) +
      at(root.x,root.y,shape('M50 -30L-40 -36Q-150 -150 -270 -190Q-240 -80 -176 0Q-240 90 -250 200Q-130 150 -40 36L50 30Z',fin) + stroke('M-20 -14L-210 -146M-20 0H-150M-20 14L-200 150',ray,11),root.turn-4,.86) +
      shape(fish.all,night) + path(fish.skin(-.84,-.6,.2,.8),'#8fe0b0') + shape(fish.skin(.5,.98,.76,.985),coat('#a9d8b4','#5d9a80'),10) + at(side.x,side.y,shape('M60 -30Q-60 -80 -190 -10Q-90 70 50 40Z',fin,11),side.turn+12) +
      eye(1108,274,84,[.12,-.22],p.glow) +
      lamps([.05,.16,.27,.38,.49,.6,.7,.79].map((t,i) => { const { x,y } = fish.on(t,.64); return [x,y,29-i*1.5] as const }),green,'#f4ffd0','none'))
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
  // Its host has heard the bite, and is not surprised. The biter will not taste anything today.
  fire_urchin: () => inked('bottom',() => {
    const crab = '#8f86b8', legs = 'M740 650L520 590L420 860M770 720L620 720L570 860M1160 650L1380 590L1480 860M1130 720L1280 720L1330 860', bulb = (x: number, y: number, a: number) => `<use href="#bulb" transform="translate(${x} ${y}) rotate(${a}) scale(.8)"/>`
    return scene(['#ffe48a','#ffb85a','#b8604a'],glow(880,300,860,520,'#fffbe0') + at(950,430,urchin(21,310,-204,24)) + shape(ring(950,430,176,150),coat('#e8324c','#8a1636')) + path('M930 300L830 440H880L942 310ZM970 300L1070 440H1020L958 310Z','#ffd23a',line(),8) +
      stroke(legs,line(),76) + stroke(legs,crab,50) + shape('M650 610Q690 470 950 470T1250 610Q1190 790 950 800T650 610Z',coat('#b9afdc','#6a5f94')) + lidded(850,540,70,[-.34,.1],crab,.46,0,p.foam) + lidded(1050,540,70,[-.34,.1],crab,.46,0,p.foam) + stroke('M840 700Q910 650 1010 672',line(),18) +
      at(366,316,shape('M-120 -40L-330 -170L-300 10L-340 180L-120 60Z',coat('#4f8f90','#2f6a70')) + path('M150 -60L50 10L130 110L170 20Z','#5a1a38') + shape('M-200 40Q-230 -40 -150 -110C-60 -170 70 -160 184 -66Q120 -40 72 12Q120 50 156 112Q90 150 0 146Q-120 150 -200 40Z',coat('#5f9c9a','#d3ece2')) +
        shape('M70 14Q170 -6 216 60Q250 130 222 208Q186 250 152 206Q150 120 70 14Z',coat('#ff7f78','#c02a48')) + stroke('M130 40Q186 90 190 170','#8a1636',10) + bulb(270,40,160) + bulb(120,220,-20) + bulb(196,-110,140) +
        stroke('M30 -84L-40 -50L24 -14',line(),20) + path('M-46 14Q-76 64 -46 78Q-16 64 -46 14Z','#bfeaff',line(),9)) + stroke('M440 136L456 66M530 156L574 98',p.foam,18))
  }),
  // The lid goes up, and somebody is there.
  flashlight_fish: () => scene(['#0c211c','#07130f','#040b09'],glow(900,500,820,460,'#c8ff6a',.6) + path('M600 420L1640 90V890L600 620Z','#e4ff9a').replace('/>',' opacity=".32"/>') + path('M1040 430L1640 300V740L1040 530Z','#123325').replace('/>',' opacity=".38"/>') +
    path('M-40 -40H440C640 20 780 160 806 330Q870 360 850 420Q800 450 740 440Q800 470 800 520C780 640 660 780 480 840H-40Z','#1c152a') + stroke('M440 -40C640 20 780 160 806 330Q870 360 850 420Q800 450 700 430M790 520C770 640 660 780 480 840','#c4f57a',16) +
    glow(520,550,420,290,'#d8ff7a',.8) + eye(500,240,122,[.26,.16],'#e5dc4a') + at(510,560,shape(ring(0,0,216,116),'#0d0818') + oval(0,0,188,90,coat('#d8ff7a','#8fe03a')) + oval(-6,-4,140,44,p.foam) + shape('M-226 -20Q-170 -150 10 -146T226 -20Q120 -96 0 -94T-226 -20Z',coat('#4a3d66','#241a38'),10),-8) +
    at(1112,480,animal('fry','blue',0,0,470,0,true) + oval(-131,-14,64,64,line()) + oval(-131,-14,52,52,p.foam) + oval(-146,-10,17,17,p.pupil),5)),
}
