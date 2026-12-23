import { animal, arm, at, band, beams, blob, burst, coat, eye, fireLight, food, freckles, glow, inked, line, oval, p, path, ring, scene, shape, stroke, type At, type Scenes } from '../scenes/kit.ts'
import { both, lidded, trunk } from './kit.ts'

/** What the squids' arms are painted with: their back, the light along it, the shade, the cups. */
const berry = { back: '#cd283c', light: '#e8707c', dark: '#9f365e', cup: '#f1e769' }, shaded = { ...berry, back: '#9f365e', light: '#cd283c' }
const devil = { back: '#b73249', light: '#d9667a', dark: '#963862', cup: '#e1bacc' }, dusky = { ...devil, back: '#963862', light: '#b73249' }
const rose = { back: '#d78a9a', light: '#f3c3cb', dark: '#b05872', cup: '#ede4e9' }, wild = { ...rose, back: '#b05872', light: '#d78a9a' }
const pearl = { back: '#ede4e9', light: '#fcfff5', dark: '#c7b5cf', cup: '#e1bacc' }, opal = { ...pearl, back: '#c7b5cf', light: '#ede4e9' }

/** One of the hunter's small squid, fin to the left, 0,0 its middle and about 430 long; `stare` is its eye, at 60,0. */
const kin = (stare: string) => [-34,-12,12,34].map((v,i) => arm([[96,v*.6],[140,v*1.3],[184,v*1.5],[222,v*2.1]],13,5,0,i%2 ? opal : pearl)).join('') +
  shape('M-210 0L-146 -66L-96 -40Q0 -62 84 -40L84 40Q0 62 -96 40L-146 66Z',coat('#ede4e9','#c7b5cf'),12) + stroke('M-60 -6h0M-34 -6h0M-8 -6h0','#996b89',16) + stare
const startled = oval(60,0,50,50,line()) + oval(60,0,40,40,p.foam) + oval(70,0,17,17,p.pupil)
/** The eye of somebody who sees nothing but rings. */
const dazed = oval(60,0,54,54,line()) + oval(60,0,43,43,p.foam) + stroke('M60 0q12 -14 18 4t-34 8t6 -36t38 24t-32 30',p.pupil,8)

const seeds = (all: readonly At[]) => { const d = all.map(([x,y]) => `M${x} ${y}l10 16`).join(''); return stroke(d,'#8a1f3c',44) + stroke(d,'#f1e769',27) }
const fry = (all: readonly (readonly [x: number, y: number, k: number, turn: number])[]) => `<defs><g id="young">${animal('fry','blue',0,0,300)}</g></defs>` +
  all.map(([x,y,k,a]) => `<use href="#young" transform="translate(${x} ${y}) rotate(${a}) scale(${k})"/>`).join('')

export const shots: Scenes = {
  // One eye looks up and admires the light. The other has found three things meanwhile, and hits each.
  strawberry_squid: () => scene(['#f0f49c','#86c25c','#1a4638'],glow(560,40,900,520,p.foam,.8) + beams(760,900,6) + path('M-40 840L1640 300V840Z','#0f2a2c') + stroke('M1440 480h0M1540 640h0M1400 760h0M1010 780h0','#d2f878',20) +
    shape(blob([[40,-120],[-90,120],[20,440],[270,610],[500,620],[640,420],[560,60],[330,-160]]),coat(berry.back,'#d57e8e')) + seeds([[60,60],[190,40],[110,190],[240,170],[60,330],[190,320],[160,450],[290,470],[290,580],[400,570]]) +
    arm([[800,610],[900,720],[1030,730],[1150,660]],70,26,0,shaded) + arm([[840,400],[960,280],[1090,250],[1210,190]],70,26,0,shaded) + arm([[640,640],[630,740],[560,860]],72,40,0,berry) + arm([[850,500],[1000,510],[1150,460],[1270,440]],78,28,0,berry) +
    shape(blob([[400,430],[470,640],[660,730],[850,690],[930,540],[880,350],[600,260]]),coat(berry.back,berry.dark)) + shape(ring(560,300,292,286),coat(berry.back,'#d57e8e')) + eye(560,290,238,[.02,-.16],'#dee45a') +
    shape(ring(800,570,120,112),coat(berry.dark)) + lidded(800,570,82,[.3,-.04],berry.dark,.28,15,'#7cc2f0') +
    ([[1214,186],[1276,436],[1160,652]] as const).map(([x,y]) => shape(burst(x,y,8,122,64,.3),p.foam,10) + food(x,y,42)).join('')),

  // The big one lays an arm round the smallest and looks down on him. He is not sure what for.
  humboldt_squid: () => scene(['#5c706c','#94a296','#dcc45c'],inked('bottom',() => glow(1090,440,640,520,'#ffef9a',.95) +
    arm([[420,500],[290,640],[130,730],[-90,770]],84,50,0,dusky) + arm([[540,540],[470,680],[380,800],[320,900]],88,54,0,devil) +
    shape(blob([[220,-160],[140,60],[230,250],[420,330],[690,320],[840,230],[870,60],[790,-160]]),coat(devil.back,devil.dark)) +
    path('M330 -40L440 40L360 100L500 190L470 60L570 -40ZM650 -60L640 70L720 110L690 220L800 110L740 60L790 -60Z',p.foam).replace('/>',' opacity=".92"/>') +
    arm([[640,540],[760,690],[1010,740],[1240,680],[1320,500],[1240,350],[1130,300]],88,34,-1,devil) + animal('fry','bottom',1096,480,480,6,true) + stroke('M946 556q16 -22 34 0t34 0',line(),9) + path('M1000 270Q960 334 998 352Q1036 334 1000 270ZM1070 330Q1040 376 1070 390Q1100 376 1070 330Z','#d9f2ff',line(),9) +
    arm([[560,560],[620,690],[650,800],[620,900]],84,54,0,dusky) + shape(blob([[230,330],[270,500],[460,590],[700,580],[850,470],[850,300],[720,230],[390,230]]),coat(devil.back,devil.light)) +
    oval(660,400,160,156,line()) + oval(660,400,146,142,p.foam) + oval(732,440,68,68,p.pupil) + oval(710,414,20,17,p.foam) + at(660,400,shape('M-172 -30Q0 -74 172 30Q160 -180 0 -180T-172 -30Z',coat(devil.back)))),fireLight),

  // Away it goes, tail first, and the one that bit it squints at the arm on his nose.
  octopus_squid: () => scene(['#4a3a7c','#2f4a68','#1d5a46'],glow(520,300,620,480,'#d2f878',.9) +
    shape('M-40 -120Q300 -90 440 60Q570 180 580 280Q570 340 470 350L420 470Q250 540 -40 560Z',coat('#5f7690','#c3d0da')) + path('M560 330Q420 350 180 320Q240 440 420 470L470 350Z','#5a2438',line(),10) + path('M500 344L474 400L440 346ZM410 344L380 404L346 340ZM316 336L286 390L252 328Z',p.foam,line(),8) +
    oval(440,170,76,76,line()) + oval(440,170,63,63,p.foam) + oval(468,196,25,25,p.pupil) + oval(312,150,88,88,line()) + oval(312,150,74,74,p.foam) + oval(354,180,29,29,p.pupil) + glow(584,266,180,180,p.foam) + arm([[470,300],[520,310],[580,280]],30,22,0,rose) + shape(ring(590,262,60,54),'#d2f878') + oval(576,246,24,18,p.foam) +
    ([[[760,450],[640,520],[520,520],[420,590]],[[790,520],[690,620],[570,650],[500,730]],[[840,570],[790,680],[700,740],[660,840]]] as const).map((l,i) => { const [x,y] = l[3]; return arm(l,54,24,0,i%2 ? rose : wild) + shape(ring(x,y,50,44),'#d2f878') + oval(x-9,y-9,20,15,p.foam) }).join('') +
    at(1140,500,shape(ring(0,0,400,350),coat('#dca2b2','#b05872')) + stroke('M-190 -210L-110 -250M-70 -210L30 -250M70 -200L170 -220M-200 230L-110 260M-70 210L30 250M80 210L170 220',rose.dark,28),14) +
    shape(blob([[900,300],[780,270],[680,350],[660,500],[740,610],[880,600],[950,470]]),coat(rose.back,rose.dark)) +
    shape('M880 330Q1080 310 1290 420Q1480 520 1580 700Q1380 720 1170 680Q960 640 850 560Q810 430 880 330Z',coat(rose.back,rose.cup)) + stroke('M960 420L1080 430M1160 460L1280 520M940 510L1060 540M1130 580L1260 630',rose.dark,28) +
    shape(ring(764,430,100,96),coat(rose.back)) + lidded(764,430,80,[-.26,-.12],rose.back,.22,-10,'#d4cb59')),

  // For one evening the small dead follow its lamps, out of the dark and round the bay.
  firefly_squid: () => {
    const bay = (k: number): string => band([[1760,700],[1180,680],[720,690],[380,590],[290,400],[480,240],[840,170],[1330,190]],170*k,24*k)
    const bones = '<defs><g id="bones">' + shape('M-120 0Q-50 -84 60 -62Q160 -40 176 6Q160 60 60 70Q-50 84 -120 0L-210 -66Q-184 0 -210 66Z','#e4fff8',11) + stroke('M-150 0H50M-84 -34Q-66 0 -84 34M-36 -50Q-14 0 -36 52M14 -54Q38 0 14 58','#1f7f9c',13) + oval(112,-6,24,24,'#132552') + '</g></defs>'
    return scene(['#2a2f6a','#171b44','#0d1030'],stroke('M90 90h0M250 180h0M330 60h0M150 330h0M100 540h0M700 40h0M1080 40h0M1480 60h0M1540 260h0M1050 300h0M860 380h0M1240 290h0','#e8f7ff',12,.9) + glow(760,420,860,460,'#2fc8e0',.6) + path(bay(1.15),'#1f8fb8') + path(bay(.95),'#38d6e6') + path(bay(.5),'#b8fff2') + bones +
      ([[1220,186,.4,184],[950,176,.55,174],[620,216,.76,158],[360,400,.9,106]] as const).map(([x,y,k,a]) => `<use href="#bones" transform="translate(${x} ${y}) rotate(${a}) scale(${k} ${-k})"/>`).join('') +
      at(870,560,[-44,-20,4,28].map((v,i) => arm([[270,v],[360,v*2-10],[440,v*2.2-26],[510,v*3-50]],30,8,0,i%2 ? pearl : opal)).join('') + shape('M-460 -10L-310 -150L-190 -96Q40 -150 220 -76L220 90Q40 150 -190 110L-310 160Z',coat('#ede4e9','#c7b5cf')) + eye(240,4,112,[.1,-.06],'#c3ce95') +
        Array.from({ length: 7 },(_,i) => { const x = -230+i*56, y = Math.round(56+Math.sin(i)*8); return oval(x,y,29,27,line()) + oval(x,y,21,19,'#8ffff0') }).join(''),-6),'#bfe8ff')
  },

  // Whoever is dizzy looks into it too long, and comes.
  giant_squid: () => scene(['#1f3f38','#3c4a34','#8a6a2c'],glow(1290,400,520,440,'#ffe27a',.95) + shape('M-60 -120H850Q1110 110 1080 420Q1040 720 800 920H-60Z',coat('#c62c41','#8a1f3a')) + freckles([[80,120],[60,330],[90,560],[180,720],[900,110],[1010,330],[990,560],[880,720]],50,'#8a1838',.7) +
    oval(580,400,410,384,line()) + oval(580,400,388,362,'#e8f7b8') + path(ring(580,400,352,328),'none','#a9bd62',18) + oval(590,400,304,282,p.pupil) + oval(450,250,84,56,p.foam) + `<defs><g id="kin">${kin(dazed)}</g></defs>` + '<use href="#kin" transform="translate(680 440) scale(.66)"/><use href="#kin" transform="translate(1290 400) scale(-1.16 1.16)"/>' +
    shape('M150 270Q230 -60 590 -60T1020 280Q850 110 590 112T150 270Z',coat('#a4355c')),fireLight),

  // The count draws up his cloak. To either side of him hangs a cloud, one ink and then the same again.
  vampire_squid: () => {
    const puffs = [[430,240,150],[590,170,150],[660,330,150],[500,410,170],[640,520,120],[430,560,110]] as const
    const hooks = ([[70,480],[84,570],[98,660],[190,470],[226,560],[262,650],[306,470],[362,556],[418,640]] as const).map(([x,y]) => `M${x} ${y}q34 -4 44 34q-30 -14 -54 -4Z`).join('')
    return scene(['#3f74ae','#21427c','#0f1d44'],at(800,0,both('cloud',puffs.map(([x,y,r]) => oval(x,y,r*1.2,r*1.08,'#2f7fd0',.55)).join('') + puffs.map(([x,y,r]) => oval(x,y,r*.92,r*.8,'#62c8f2')).join('') + puffs.map(([x,y,r]) => oval(x-r*.16,y-r*.16,r*.5,r*.4,'#b4efff')).join('')) +
      both('ear',shape('M130 150C200 -10 350 -60 400 40C410 150 290 220 170 240Z',coat('#c32c46','#a83459')))) + shape('M550 440C530 190 640 70 800 70S1070 190 1050 440Z',coat('#c32c46','#a83459')) + lidded(684,300,100,[.12,.16],'#a83459',.3,13,'#7cc2f0') + lidded(916,300,100,[-.12,.16],'#a83459',.3,-13,'#7cc2f0') +
      at(800,0,both('half',shape('M0 410Q170 340 330 380C400 520 470 640 580 730Q490 700 430 780Q360 710 290 800Q210 730 110 820Q60 750 0 810Z',coat('#a83459','#5e1836')) + stroke('M150 410Q210 560 280 770M280 400Q380 560 480 730','#6e1f42',18) + path(hooks,p.pearl,line(),7)) + stroke('M0 420V790','#6e1f42',18)),p.foam)
  },

  // It does not brake for anybody.
  sperm_whale: () => scene(['#7fc0d8','#3f82a8','#173a5e'],beams(1480,300,4) + glow(1500,140,420,560,p.foam,.75) + shape('M-40 790L820 730Q960 706 1000 756Q940 810 640 870H-40Z',coat('#ede4e9','#b9c2c9')) +
    shape('M-60 -90H1040Q1270 -70 1290 160Q1310 420 1240 610Q1200 720 1060 716L-60 770Z',coat('#8695a4','#66727f')) + path('M760 -80H1040Q1262 -62 1280 160Q1298 420 1230 604Q1190 706 1060 706L700 716Q820 400 760 -80Z','#a9b6c2').replace('/>',' opacity=".5"/>') + stroke('M-40 736L1000 684','#4a5662',18) +
    path(ring(600,180,66)+ring(640,420,42),'none','#c3ccd2',15) + stroke('M-20 180Q160 150 320 190M-20 300Q200 270 350 310M-20 420Q120 390 250 420','#5a6672',20) + shape(ring(430,560,82,70),coat('#66727f')) + lidded(430,560,46,[.3,.1],'#66727f',.42,6,p.foam) +
    at(975,370,([[-210,-150],[-262,30],[-200,210],[-50,276],[130,262],[240,120],[262,-60],[204,-186]] as const).map(([x,y],i) => arm([[0,20],[x*.45,y*.4+10],[x*.8,y*.86],[x,y*1.02]],36,13,0,i%2 ? pearl : opal)).join('') + shape('M-76 40C-96 -60 -66 -140 -34 -180L-120 -240L0 -320L120 -240L34 -180C66 -140 96 -60 76 40Q0 96 -76 40Z',coat('#ede4e9','#c7b5cf')) + stroke('M-20 -120h0M0 -150h0M22 -122h0','#996b89',18) + eye(-54,20,54,[-.14,-.16],p.foam) + eye(62,14,64,[.14,-.16],p.foam),12,.94) +
    stroke('M1360 40Q1420 380 1330 700M1450 160Q1484 400 1424 620',p.foam,20,.85),p.foam),

  // Round it goes, and out they fly, and in again.
  beaked_whale: () => scene(['#6f63b4','#3f6f86','#1f5a48'],glow(900,400,640,420,'#d8fff0',.9) + stroke('M700 430C690 250 1130 230 1130 400S800 560 800 420S1020 330 1030 400',p.foam,34,.8) + (() => {
    const b = trunk([[510,310],[540,500],[700,640],[930,670],[1150,590],[1270,400],[1260,240]],[44,90,114,122,122,104,40]), e = b.on(.86,-.36)
    return shape(b.all,coat('#a08570','#7d6553')) + shape(b.skin(-1,1,.7,1),coat('#f6f8e2','#cdbba6')) + stroke('M600 530L690 710M560 670L740 560M840 580L920 740M970 590L840 730',p.foam,15) + lidded(e.x,e.y,48,[-.24,.1],'#f6f8e2',.3,-10,'#d4cb59') +
      at(524,336,both('fluke',shape('M0 -200Q90 -290 220 -280Q400 -280 540 -370Q500 -170 320 -80Q150 -30 60 60H0Z',coat('#7d6553','#a08570'))),-12,.88)
  })() + fry([[800,320,1.05,-50],[1056,270,1.05,60],[980,462,1,190]])),

  // He has brought his breath down with him, and it is worth something in every colour.
  elephant_seal: () => scene(['#7a8a84','#4f585c','#25282f'],inked('bottom',() => glow(360,120,760,460,'#ffef9a',.9) + oval(330,130,104,62,p.foam) + at(430,250,both('foot',shape('M0 20Q-50 -60 -150 -90Q-160 -10 -90 60Z',coat('#6b5142'))),-40) + [[470,280,100],[520,320,150],[590,350,204],[670,370,256]].map(([x,y,r]) => shape(ring(x!,y!,r!,r!*.92),coat('#8f6f58','#6b5142'))).join('') +
    shape('M520 500Q380 580 350 760L410 730L430 780L480 734L510 780L550 726Q640 660 660 560Z',coat('#6b5142')) + shape(blob([[600,330],[600,120],[800,40],[1010,90],[1100,280],[1030,520],[830,600],[660,500]]),coat('#8f6f58','#a98067')) + stroke('M760 520Q880 590 990 500',line(),15) + shape(ring(1030,230,124,108),coat('#a98067')) + shape(ring(1120,360,152,130),coat('#a98067')) + shape(ring(1130,540,196,158),coat('#a98067','#8f6f58')) + oval(1206,610,62,42,p.pupil) + oval(1060,634,50,36,p.pupil) + lidded(830,260,76,[.3,.2],'#8f6f58',.3,12,p.cream) +
    ([[1300,690,40,'#9cc83c'],[1390,560,66,'#ffd23a'],[1340,390,56,'#b59cf0'],[1420,250,50,'#9cc83c'],[1330,150,40,'#ffd23a'],[1420,70,34,'#b59cf0']] as const).map(([x,y,r,c]) => oval(x,y,r+13,r+13,line()) + oval(x,y,r,r,coat(c,p.foam)) + oval(x-r*.34,y-r*.38,r*.26,r*.2,p.foam)).join('')),fireLight),

  // Down a road of seven ridges into a field that stings, and the first of it is eaten.
  leatherback: () => {
    const dark = coat('#6c909a','#4f7480'), ridge = [-3,-2,-1,0,1,2,3].map(i => `M${800+i*220} 860Q${800+i*112} 560 ${800+i*42} 390`).join(''), lamp = (x: number, y: number, k: number) => `<use href="#jelly" transform="translate(${x} ${y}) scale(${k})"/>`
    return scene(['#0f2c36','#1f5a4a','#8a8238'],'<defs><g id="jelly">' + glow(0,0,160,160,'#ffd86a',.85) + stroke('M-44 20Q-66 90 -32 160M0 20Q22 90 -6 176M44 20Q66 90 36 160','#ffc05a',14) + shape('M-84 20C-84 -114 84 -114 84 20Q42 46 0 20Q-42 46 -84 20Z',coat('#ff9d3a','#ffe9a8')) + '</g></defs>' + [[70,190,.6],[480,130,.62],[560,60,.3],[330,90,.46],[210,110,.34],[1010,60,.3],[1440,120,.5],[1540,200,.6],[1130,90,.34]].map(([x,y,k]) => lamp(x!,y!,k!)).join('') +
      at(800,0,both('wing',shape('M170 480Q330 260 600 240Q800 240 900 420Q700 370 560 470Q400 590 210 600Z',dark) + freckles([[640,310],[500,340],[390,420],[760,330]],30,p.foam,.9))) + shape('M40 860Q260 450 640 380Q800 340 960 380Q1340 450 1560 860Z',coat('#4f7480','#2c4a56')) + stroke(ridge,line(),46) + stroke(ridge,'#c3d8d3',25) + shape('M660 430Q640 330 680 260H930Q960 340 940 430Q800 380 660 430Z',dark) +
      shape('M880 280Q1000 300 1080 350Q1060 430 940 420Q850 410 830 340Z',coat('#dfdfd3','#6c909a')) + path('M930 300Q1030 270 1120 262Q1110 320 1066 352Q1000 330 930 300Z','#5a2438') + stroke('M1236 200Q1240 330 1040 310M1270 210Q1290 380 1050 324M1302 200Q1340 430 1060 336',line(),30) + stroke('M1236 200Q1240 330 1040 310M1270 210Q1290 380 1050 324M1302 200Q1340 430 1060 336','#ffc05a',16) + at(1268,190,'<use href="#jelly"/>',14,1.3) +
      shape(blob([[600,250],[640,120],[790,70],[950,100],[1060,170],[1150,230],[1130,300],[1060,270],[930,310],[760,360],[630,340]]),dark) + freckles([[700,150],[780,220],[680,260],[830,130],[800,300]],29,p.foam,.9) + lidded(950,190,58,[.26,.02],'#6c909a',.2,6,p.cream))
  },

  // So big it gets, on crumbs. The other one is six weeks old.
  ocean_sunfish: () => scene(['#efe6ff','#9a7fd2','#4a3488'],inked('sparks',() => beams(420,700,6) + glow(300,0,620,330,p.foam) + shape(ring(1160,400,680,660),coat('#dfdfd3',p.foam)) + [[900,130,120,66],[1200,190,150,90],[1190,580,170,110],[850,680,120,60],[1010,420,70,46]].map(([x,y,a,b]) => oval(x!,y!,a!,b!,'#bdb6c6')).join('') + shape(ring(500,420,76,104),coat('#e1bacc','#996b89')) + oval(478,420,40,64,p.pupil) + lidded(740,300,108,[-.2,.16],'#dfdfd3',.24,0,'#9bdaca') +
    food(370,410,40) + food(250,370,34) + food(140,420,28) + at(340,620,shape(burst(0,0,9,124,70,.2),coat('#f1e769','#d3a83a'),12) + eye(10,-14,46,[.2,-.24],'#9bdaca') + shape(ring(76,20,20,26),coat('#e1bacc','#996b89'),9) + oval(80,20,8,13,p.pupil))),p.foam),

  // He comes in at the back and grins. Out at the front somebody waits.
  moray: () => scene(['#eef7b4','#8cc06a','#3f8a68'],glow(1040,400,520,440,p.foam,.9) + path('M-40 -40H1640V90Q1300 40 1150 120Q1000 190 800 100Q500 40 300 90Q100 140 -40 110ZM-40 840V730Q180 660 380 720Q640 790 860 720Q1100 640 1300 730L1640 770V840Z','#2a393d') + stroke('M-40 110Q100 140 300 90Q500 40 800 100Q1000 190 1150 120Q1300 40 1640 90M-40 730Q180 660 380 720Q640 790 860 720Q1100 640 1300 730L1640 770',line(),14) +
    shape('M1640 60Q1380 60 1240 200Q1180 250 1200 290Q1240 320 1330 320Q1400 380 1390 460Q1330 520 1250 530Q1190 560 1240 620Q1400 740 1640 740Z',coat('#778a80','#dfdfd3')) + path('M1200 290Q1240 320 1330 320Q1400 380 1390 460Q1330 520 1250 530Q1440 560 1520 420Q1500 280 1200 290Z','#5a2438') + eye(1420,190,54,[-.24,.14],'#d4cb59') + at(1040,420,kin(startled),0,.8) +
    shape('M-60 180Q240 130 420 160Q680 180 860 330L880 380Q700 360 540 420Q700 480 830 570Q700 680 420 680Q200 680 -60 720Z',coat('#8f886b','#ede6c7')) + path('M540 420Q700 360 880 380L850 426L820 384L786 446L750 386L712 452L676 392L640 446L604 408ZM590 442L634 504L658 460L700 546L722 484L758 568L780 516L830 570Q700 480 540 420Z',p.cream,line(),8) + lidded(560,262,54,[.26,.12],'#8f886b',.34,12,p.cream) + freckles([[60,270],[180,240],[300,210],[420,230],[260,320],[120,400],[400,340],[690,270],[740,320],[60,540],[240,470]],30,'#3c6a4e',.8)),
}
