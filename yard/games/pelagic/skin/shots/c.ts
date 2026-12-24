import { animal, arm, at, band, beams, blob, burst, coat, eye, fireLight, food, freckles, glow, inked, line, oval, p, path, ring, scene, shape, stroke, type At, type Scenes } from '../scenes/kit.ts'
import { COATS, CUTTLE } from '../cuttle.ts'
import { both, lidded, trunk } from './kit.ts'

/** What the squids' arms are painted with: their back, the light along it, the shade, the cups. */
const berry = { back: '#cd283c', light: '#e8707c', dark: '#9f365e', cup: '#f1e769' }, shaded = { ...berry, back: '#9f365e', light: '#cd283c' }
const devil = { back: '#b73249', light: '#d9667a', dark: '#963862', cup: '#e1bacc' }, dusky = { ...devil, back: '#963862', light: '#b73249' }
const rose = { back: '#d78a9a', light: '#f3c3cb', dark: '#b05872', cup: '#ede4e9' }, wild = { ...rose, back: '#b05872', light: '#d78a9a' }
const pearl = { back: '#ede4e9', light: '#fcfff5', dark: '#c7b5cf', cup: '#e1bacc' }, opal = { ...pearl, back: '#c7b5cf', light: '#ede4e9' }

/** One of the hunter's small squid, fin to the left, 0,0 its middle and about 430 long; `stare` is its eye, at 60,0. */
const kin = (stare: string) => [-34,-12,12,34].map((v,i) => arm([[96,v*.6],[140,v*1.3],[184,v*1.5],[222,v*2.1]],13,5,0,i%2 ? opal : pearl)).join('') +
  shape('M-210 0L-146 -66L-96 -40Q0 -62 84 -40L84 40Q0 62 -96 40L-146 66Z',coat('#ede4e9','#c7b5cf'),12) + stroke('M-60 -6h0M-34 -6h0M-8 -6h0','#996b89',16) + stare
/** The eye of somebody who sees nothing but rings. */
const dazed = oval(60,0,54,54,line()) + oval(60,0,43,43,p.foam) + stroke('M60 0q12 -14 18 4t-34 8t6 -36t38 24t-32 30',p.pupil,8)

/** The cuttlefish of her arms (../cuttle.ts), upright, 200 high about 0,0, in one of its coats. */
const cuttle = (skin: string, stripe: string) => {
  const arms = CUTTLE.arms.join('')
  return stroke(arms,line(),21) + stroke(arms,skin,12) + shape(CUTTLE.fin,p.foam,7) + shape(CUTTLE.body,skin,6) + CUTTLE.stripes.map((d) => stroke(d,stripe,13)).join('') +
    shape(CUTTLE.head,skin,7) + CUTTLE.eyes.map((x) => oval(x,45,17,17,line()) + oval(x,45,13,13,p.foam) + at(x,45,stroke(CUTTLE.pupil,p.pupil,6))).join('')
}

/** Shapes grown together: one outline round them all and none between them. */
const whole = (...parts: readonly (readonly [d: string, fill: string])[]) => path(parts.map(([d]) => d).join(''),line(),line(),26) + parts.map(([d,fill]) => path(d,fill)).join('')

const seeds = (all: readonly At[]) => { const d = all.map(([x,y]) => `M${x} ${y}l10 16`).join(''); return stroke(d,'#8a1f3c',44) + stroke(d,'#f1e769',27) }
const fry = (all: readonly (readonly [x: number, y: number, k: number, turn: number])[]) => `<defs><g id="young">${animal('fry','blue',0,0,300)}</g></defs>` +
  all.map(([x,y,k,a]) => `<use href="#young" transform="translate(${x} ${y}) rotate(${a}) scale(${k})"/>`).join('')

export const shots: Scenes = {
  // One eye looks up and admires the light. The other has found three things meanwhile, and hits each.
  strawberry_squid: () => scene(['#f0f49c','#86c25c','#1a4638'],glow(560,40,900,520,p.foam,.8) + beams(760,900,6) + path('M-40 840L1640 300V840Z','#0f2a2c') + stroke('M1440 480h0M1540 640h0M1400 760h0M1010 780h0','#d2f878',20) +
    shape(blob([[40,-120],[-90,120],[20,440],[270,610],[500,620],[640,420],[560,60],[330,-160]]),coat(berry.back,'#d57e8e')) + seeds([[60,60],[190,40],[110,190],[240,170],[60,330],[190,320],[160,450],[290,470],[290,580],[400,570]]) +
    arm([[800,610],[900,720],[1030,730],[1150,660]],70,26,0,shaded) + arm([[840,400],[950,280],[1070,250],[1180,190]],70,26,0,shaded) + arm([[640,640],[630,740],[560,860]],72,40,0,berry) + arm([[850,500],[990,510],[1120,470],[1230,440]],78,28,0,berry) +
    shape(blob([[400,430],[470,640],[660,730],[850,690],[930,540],[880,350],[600,260]]),coat(berry.back,berry.dark)) + shape(ring(560,300,292,286),coat(berry.back,'#d57e8e')) + eye(560,290,238,[.02,-.16],'#dee45a') +
    shape(ring(800,570,120,112),coat(berry.dark)) + eye(800,570,84,[.3,-.04],'#7cc2f0') +
    ([[1190,186],[1238,436],[1150,652]] as const).map(([x,y]) => shape(burst(x,y,8,122,64,.3),p.foam,10) + food(x,y,42)).join('')),

  // The big one lays an arm round the smallest and looks down on him. He is not sure what for.
  humboldt_squid: () => scene(['#5c706c','#94a296','#dcc45c'],inked('bottom',() => glow(1090,440,640,520,'#ffef9a',.95) +
    arm([[420,500],[290,640],[130,730],[-90,770]],84,50,0,dusky) + arm([[540,540],[470,680],[380,800],[320,900]],88,54,0,devil) +
    shape(blob([[220,-160],[140,60],[230,250],[420,330],[690,320],[840,230],[870,60],[790,-160]]),coat(devil.back,devil.dark)) +
    path('M330 -40L440 40L360 100L500 190L470 60L570 -40ZM650 -60L640 70L720 110L690 220L800 110L740 60L790 -60Z',p.foam).replace('/>',' opacity=".92"/>') +
    arm([[640,540],[760,690],[1010,740],[1240,680],[1320,500],[1240,350],[1130,300]],88,34,-1,devil) + animal('fry','bottom',1096,480,480,6,true) + stroke('M946 556q16 -22 34 0t34 0',line(),9) + path('M1000 270Q960 334 998 352Q1036 334 1000 270ZM1070 330Q1040 376 1070 390Q1100 376 1070 330Z','#d9f2ff',line(),9) +
    arm([[560,560],[620,690],[650,800],[620,900]],84,54,0,dusky) + shape(blob([[230,330],[270,500],[460,590],[700,580],[850,470],[850,300],[720,230],[390,230]]),coat(devil.back,devil.light)) +
    oval(660,400,160,156,line()) + oval(660,400,146,142,p.foam) + oval(732,440,68,68,p.pupil) + oval(710,414,20,17,p.foam) + at(660,400,shape('M-172 -30Q0 -74 172 30Q160 -180 0 -180T-172 -30Z',coat(devil.back)))),fireLight),

  // It comes at us tail first and looks back once. Far behind, the one that bit it squints at what is left on his nose.
  octopus_squid: () => {
    const b = trunk([[850,300],[730,358],[590,430],[450,512],[300,616]],[84,108,130,106,8]), wing = coat('#bd6b84','#d99aac')
    const lamp = (x: number, y: number) => glow(x,y,130,130,'#d2f878',.6) + shape(ring(x,y,46,41),'#d2f878') + oval(x-9,y-9,19,14,p.foam)
    return scene(['#5a4a94','#33507a','#174a44'],glow(1120,560,420,340,'#d2f878',.75) + stroke('M330 100L560 0M210 300L40 390M300 720L130 810',p.foam,18,.7) +
      at(1352,612,shape('M290 -230C80 -240 -60 -190 -136 -90Q-190 -30 -166 20Q-140 66 -60 72L-40 140Q60 200 290 210Z',coat('#5f7690','#c3d0da')) + path('M-146 40Q-20 90 200 54Q160 160 40 166L-40 140L-60 72Z','#5a2438',line(),10) + path('M-90 62L-66 108L-40 70ZM10 76L38 118L66 74ZM116 68L140 106L166 62Z',p.foam,line(),7) +
        [[-90,-80,52],[8,-94,60]].map(([x,y,r]) => oval(x!,y!,r!+11,r!+11,line()) + oval(x!,y!,r!,r!,p.foam) + oval(x!-r!*.44,y!+r!*.3,r!*.36,r!*.36,p.pupil)).join('')) +
      arm([[1194,592],[1168,582],[1144,558]],24,19,0,rose) + lamp(1128,532) +
      at(16,22,([[[880,240],[960,170],[1010,90],[1080,110]],[[900,280],[1000,230],[1090,250],[1150,220]],[[900,310],[1000,340],[1060,350],[1104,356]]] as const).map((l,i) => arm(l,44,20,0,i%2 ? rose : wild) + lamp(l[3][0],l[3][1])).join('') + arm([[900,320],[990,400],[1016,446]],38,34,0,wild) + shape(ring(1022,456,38,22),'#ffdfe6',10) +
      shape('M700 330C650 190 500 104 380 160C286 210 262 330 306 394C346 450 344 520 340 590L620 420Z',wing) + shape('M776 420C850 560 800 720 680 756C590 780 510 740 490 680C460 630 400 600 330 604L600 440Z',wing) + stroke('M568 300L516 208M494 340L438 244M426 386L366 304M704 540L752 620M634 580L686 678M562 620L606 704',rose.dark,26) +
      shape(ring(884,284,94,92),coat(rose.back,rose.dark)) + shape(b.all,coat('#eba6b6','#c26f88')) + path(b.skin(-.66,-.36,.2,.8),rose.light).replace('/>',' opacity=".8"/>') + stroke('M760 390L690 424M640 450L570 490M520 520L460 556',rose.dark,20) + eye(852,192,62,[.22,.2],'#d4cb59') + eye(936,366,66,[.22,.2],'#d4cb59'),0,.92))
  },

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
  giant_squid: () => scene(['#1f3f38','#3c4a34','#8a6a2c'],glow(310,400,520,440,'#ffe27a',.95) + shape('M1660 -120H780Q530 110 560 420Q600 720 830 920H1660Z',coat('#c62c41','#8a1f3a')) + freckles([[1520,120],[1540,330],[1510,560],[1420,720],[700,110],[590,330],[610,560],[720,720]],50,'#8a1838',.7) +
    oval(1040,400,410,384,line()) + oval(1040,400,388,362,'#e8f7b8') + path(ring(1040,400,352,328),'none','#a9bd62',18) + oval(1030,400,304,282,p.pupil) + oval(900,250,84,56,p.foam) + `<defs><g id="kin">${kin(dazed)}</g></defs>` + '<use href="#kin" transform="translate(936 440) scale(-.66 .66)"/><use href="#kin" transform="translate(424 400) scale(.92)"/>' +
    shape('M1470 270Q1390 -60 1030 -60T600 280Q770 110 1030 112T1470 270Z',coat('#a4355c')),fireLight),

  // The count draws up his cloak and looks to the side: there hangs his ink, and there it hangs again.
  vampire_squid: () => {
    const lobes = [[-96,-20,104],[-20,-92,108],[84,-44,110],[60,66,106],[-54,72,100]] as const
    const puff = lobes.map(([x,y,r]) => oval(x,y,r+14,r+14,line())).join('') + lobes.map(([x,y,r]) => oval(x,y,r,r,'#6f7fd6')).join('') + lobes.map(([x,y,r]) => oval(x+8,y+10,r-20,r-20,'#2c2463')).join('') + oval(0,0,90,90,'#2c2463') +
      ([[-120,-40],[-70,-70],[-20,-130],[30,-110],[110,-70],[150,-20],[60,-40],[-10,-40],[-60,0],[-130,30],[-90,90],[-30,130],[20,60],[90,20],[120,80],[50,130],[-10,30]] as const).map(([x,y],i) => oval(x,y,8+i*5%9,8+i*5%9,i%3 ? '#8fe6ff' : p.foam)).join('')
    const hooks = ([[60,520],[72,600],[84,676],[164,510],[196,590],[228,666],[262,520],[312,600],[362,676]] as const).map(([x,y]) => `M${x} ${y}q34 -4 44 34q-30 -14 -54 -4Z`).join('')
    return scene(['#a6d8ee','#4a8cc0','#1c3f78'],`<defs><g id="puff">${puff}</g></defs>` + [330,1270].map(x => glow(x,300,330,330,'#c8f2ff',.8) + `<use href="#puff" x="${x}" y="300"/>`).join('') +
      at(800,0,both('ear',shape('M90 250C110 120 180 60 240 80C300 110 270 220 180 300Z',coat('#c32c46','#a83459')))) + shape('M572 500C550 270 650 160 800 160S1050 270 1028 500Z',coat('#c32c46','#a83459')) + eye(702,372,86,[.26,.04],'#7cc2f0') + eye(898,372,86,[.26,.04],'#7cc2f0') + stroke('M610 268Q690 240 768 286M830 262Q900 190 990 250','#5e1836',26) +
      at(800,0,both('half',shape('M0 446Q150 370 290 420C350 540 410 640 500 714Q420 690 370 752Q310 690 250 764Q180 700 96 774Q50 720 0 768Z',coat('#a83459','#5e1836')) + stroke('M130 446Q180 580 240 740M240 440Q320 570 410 706','#6e1f42',18) + path(hooks,p.pearl,line(),7)) + stroke('M0 456V750','#6e1f42',18)),p.foam)
  },

  // It does not brake for anybody. One tried.
  sperm_whale: () => scene(['#a8dcea','#3f82a8','#173a5e'],beams(1480,300,4) + glow(1480,200,460,620,p.foam,.8) +
    `<g transform="rotate(4 800 400)">` + path('M-120 520H1070L1010 650H-120Z','#3a2136') + shape('M-120 648L860 614Q1030 600 1054 634Q1048 684 890 700L-120 758Z',coat('#fbf6f4','#b9c2c9')) + shape('M480 640L494 576Q510 562 526 576L540 638ZM610 634L624 570Q640 556 656 570L670 632ZM740 628L754 564Q770 550 786 564L800 626ZM870 624L884 560Q900 546 916 560L930 620Z',p.foam,10) +
    shape('M-120 20Q500 -40 960 10Q1200 30 1244 200Q1274 370 1200 500Q1160 566 1040 568L-120 606Z',coat('#8695a4','#66727f')) + path('M900 12Q1190 30 1236 200Q1266 370 1194 496Q1156 560 1040 560L920 562Q800 300 900 12Z','#b4c0cb').replace('/>',' opacity=".6"/>') +
    path(ring(640,160,62)+ring(700,420,38),'none','#c3ccd2',15) + stroke('M-20 210Q140 180 280 220M-20 320Q100 290 220 330M-20 490Q90 470 210 500M326 520Q440 552 550 514M350 566Q440 584 530 560','#5a6672',20) + eye(434,428,66,[.06,0],p.foam) +
    at(1056,300,([[-210,-150],[-262,30],[-200,210],[-50,276],[130,262],[240,120],[262,-60],[204,-186]] as const).map(([x,y],i) => arm([[0,20],[x*.45,y*.4+10],[x*.8,y*.86],[x,y*1.02]],36,13,0,i%2 ? pearl : opal)).join('') + shape('M-76 40C-96 -60 -66 -140 -34 -180L-120 -240L0 -320L120 -240L34 -180C66 -140 96 -60 76 40Q0 96 -76 40Z',coat('#ede4e9','#c7b5cf')) + eye(-50,20,44,[0,0],p.foam) + eye(54,14,52,[0,0],p.foam),12,.62) + '</g>' +
    stroke('M1370 60Q1440 380 1350 700M1460 160Q1500 400 1440 620',p.foam,20,.85),p.foam),

  // Its call goes out in rings, and the rings meet nobody.
  // Four arms up for four cards, and one animal in all of them.
  cuttlefish: () => scene(['#7a5bb0','#4a3480','#1c1440'],glow(800,330,1000,560,'#d9c4ff',.55) + beams(700,1100,5) +
    ([[250,COATS.glow,-9,[[640,900],[470,760],[330,690],[250,620],[190,560]]],[620,COATS.drift,-3,[[740,900],[690,780],[650,700],[620,640],[570,580]]],
      [985,COATS.heat,4,[[860,900],[910,780],[950,700],[985,640],[1035,580]]],[1355,COATS.plain,10,[[960,900],[1130,760],[1270,690],[1355,620],[1415,560]]]] as const).map(([x,coat,turn,way]) =>
      at(x,370,path('M-136 -262h272q18 0 18 18v488q0 18 -18 18h-272q-18 0 -18 -18v-488q0 -18 18 -18Z',p.foam,line(),14) + path('M-124 -248h248q6 0 6 6v484q0 6 -6 6h-248q-6 0 -6 -6v-484q0 -6 6 -6Z','#2b1a4a') + `<g transform="scale(2.2)">${cuttle(coat[0],coat[1])}</g>`,turn) +
      arm(way,58,26,x < 800 ? 1 : -1)).join(''),'#d9c4ff'),

  loneliest_whale: () => {
    const hide = coat('#5f86b4','#dfeaf2'), rings = [150,270,410,570,750].map((r,i) => path(ring(930,392,Math.round(r*1.34),r),'none','#bfe6ff',22-i*3).replace('/>',` opacity="${[.95,.72,.5,.32,.18][i]}"/>`)).join('')
    return scene(['#2f66ae','#173f7c','#0a1c48'],glow(930,392,620,420,'#8fd0ff',.7) + beams(760,300,2) + rings +
      at(760,400,shape('M-196 6Q-250 -66 -330 -76Q-306 -20 -262 6Q-314 30 -330 86Q-250 78 -190 30Z',coat('#466a96'),11) + shape('M-216 8C-140 -30 -80 -92 50 -96C150 -98 224 -40 262 6C230 84 150 118 40 112C-60 106 -140 50 -216 24Z',hide,12) +
        path('M262 8C214 34 120 34 40 26C-10 66 0 96 40 112C150 118 230 84 262 8Z','#e9f2f6',line(),9) + stroke('M224 44Q130 62 40 50M204 66Q120 84 40 72M170 88Q110 100 44 92','#8fa9c4',8) + shape('M30 74Q-20 100 -40 176Q30 166 76 100Z',coat('#466a96'),10) + shape('M-96 -50Q-120 -92 -152 -94Q-142 -56 -146 -24Z',coat('#466a96'),9) +
        eye(118,2,20,[.1,-.2]) + freckles([[-40,-40],[20,-64],[70,-40],[-90,-10],[0,-16]],12,'#a9c4de',.8),-9,1) +
      ([[120,120,9],[300,650,12],[1500,90,10],[1420,690,12],[60,470,8],[1180,60,7]] as const).map(([x,y,r]) => oval(x,y,r,r,'#bfe6ff',.55)).join(''),'#bfe6ff')
  },

  // Seen from the sand. She spreads her wings over the whole gang, and the light of the small fish on her back falls on everyone.
  manta: () => {
    const belly = coat('#f4f8f4','#a9c0cc'), back = coat('#2f5e8c','#1c3a5e'), light = '#d9fb7c'
    const falls = ([[250,612,150],[600,668,150],[990,664,150],[1342,622,160]] as const).map(([x,y,w]) => path(`M${700+(x-800)*.4} 60L${x-w} ${y}Q${x} ${y+130} ${x+w} ${y}L${900+(x-800)*.4} 60Z`,light).replace('/>',' opacity=".3"/>') + glow(x,y,w*1.7,170,light,.95)).join('')
    return scene(['#d6f3ea','#3c86ac','#12365a'],glow(800,60,900,330,'#f2ffd0',.95) + beams(800,900,5) +
      at(560,86,animal('anglers_mate','blue',0,10,170,-8)) + animal('pilotfish','blue',800,94,210,-6) + animal('remora','blue',1040,104,230,8,true) + falls +
      shape('M800 150C900 120 960 150 1030 190C1210 180 1400 230 1580 420C1420 380 1290 384 1180 420C1080 452 960 470 800 470S520 452 420 420C310 384 180 380 20 420C200 230 390 180 570 190C640 150 700 120 800 150Z',back) +
      path('M800 200C900 190 1000 220 1080 236C1220 236 1370 280 1490 366C1370 344 1250 356 1150 394C1050 430 950 446 800 446S550 430 450 394C350 356 230 344 110 366C230 280 380 236 520 236C600 220 700 190 800 200Z',belly) +
      shape('M690 176C700 236 740 262 800 262S900 236 910 176Q800 128 690 176Z','#4a2038',11) + shape('M700 190C672 236 676 290 700 316Q724 284 722 230Z',back,11) + shape('M900 190C928 236 924 290 900 316Q876 284 878 230Z',back,11) +
      stroke('M716 300Q748 312 780 306M712 330Q746 342 780 336M718 360Q748 370 780 364M884 300Q852 312 820 306M888 330Q854 342 820 336M882 360Q852 370 820 364','#7d97a8',11) + eye(664,206,34,[0,.4],'#e8d48a') + eye(936,206,34,[0,.4],'#e8d48a') +
      stroke('M800 470Q812 560 786 640',line(),20) + stroke('M800 470Q812 560 786 640','#1c3a5e',9) +
      animal('goatfish','blue',250,612,270,-10) + animal('rockfish','blue',600,676,270,-8) + animal('fry','blue',800,744,130,-12) + animal('king_crab','blue',990,690,250,0) + animal('moray','blue',1342,630,330,-6,true),light)
  },

  // Down it goes in one long bow, and what swam behind it goes round, out and in again.
  beaked_whale: () => {
    const b = trunk([[320,280],[440,214],[600,180],[790,200],[960,290],[1066,396],[1130,480]],[22,54,104,130,128,112,80]), brown = coat('#a08570','#6d5546'), web = coat('#7d6553','#a08570')
    return scene(['#6f63b4','#3f6f86','#1f5a48'],glow(640,520,640,420,'#d8fff0',.9) + stroke('M240 430C220 640 420 770 640 740S960 560 830 460S480 420 480 560S700 680 730 580',p.foam,32,.8) +
      whole(['M396 214Q290 190 190 96Q150 180 214 276Q130 330 120 440Q250 424 330 340Q380 310 420 262Z',web],['M510 110L560 40Q610 74 650 96Z',brown],[b.all,brown],['M980 224C1140 290 1212 390 1226 480Q1240 560 1306 646Q1316 676 1290 692Q1250 704 1210 672Q1140 610 1060 600Q960 580 876 420Z',coat('#fbfdf0','#cdbba6')]) + shape('M850 340Q880 470 806 540Q740 510 750 410Z',web,12) +
      stroke('M560 120Q660 170 700 280M636 104Q736 150 780 270M712 104Q810 146 856 250',p.foam,10) + stroke('M1276 676Q1196 590 1100 550Q1070 530 1064 500',line(),12) + shape('M1234 610Q1240 566 1262 560Q1278 580 1272 632ZM1276 634Q1286 594 1308 592Q1320 614 1306 660Z',p.foam,10) + eye(1090,420,46,[.2,.2],'#d4cb59') + fry([[520,570,.95,-60],[790,640,.95,150],[710,460,.9,20]]))
  },

  // He falls on us nose first with his cheeks full, and what he lets go is worth something in every colour.
  elephant_seal: () => scene(['#f1e2a0','#9a9a80','#2f333c'],inked('bottom',() => glow(560,200,900,560,'#fff3b0',.95) + shape('M330 130Q250 110 170 30Q140 90 190 140Q130 170 120 240Q240 250 340 190Z',coat('#6b5142')) + 
    whole(['M280 130Q420 70 620 90Q860 90 1000 260L900 700Q620 760 500 560Q380 320 280 210Z',coat('#8f6f58','#6b5142')]) + path('M400 340Q500 350 640 470L760 740Q600 720 506 570Q440 450 400 340Z','#dcb4b0') + stroke('M450 380Q520 560 640 700M510 380Q580 540 700 690M570 400Q630 520 740 650','#b98580',17) + shape('M560 560Q460 580 380 680Q360 740 410 730Q420 780 470 750Q500 790 540 750Q640 720 670 620Z',coat('#6b5142')) +
    at(900,400,shape('M0 -290C180 -290 290 -190 290 -50C290 110 180 200 0 200S-290 110 -290 -50C-290 -190 -180 -290 0 -290Z',coat('#8f6f58','#a98067')) + both('cheek',shape(ring(196,96,142,126),coat('#c39a7c','#8f6f58')) + stroke('M250 80h0M296 116h0M236 140h0',line(),16)) + eye(-140,-100,70,[.16,.1],p.cream) + eye(140,-100,70,[-.16,.1],p.cream) + stroke('M-230 -200Q-170 -250 -96 -216M230 -200Q170 -250 96 -216','#5a4236',22) +
      shape('M-60 -90C-100 -30 -196 30 -200 150C-204 260 -110 300 0 300S204 260 200 150C196 30 100 -30 60 -90Q0 -130 -60 -90Z',coat('#b98d70','#8f6f58')) + stroke('M-116 20Q0 76 116 20M-172 100Q0 176 172 100',line(),13,.5) + oval(-84,222,48,36,p.pupil) + oval(84,222,48,36,p.pupil),-10) +
    ([[1236,122,54,'#ffd23a'],[1166,236,42,'#b59cf0'],[1254,340,62,'#9cc83c'],[1206,476,44,'#ffd23a'],[1166,590,50,'#b59cf0'],[1070,644,36,'#9cc83c']] as const).map(([x,y,r,c]) => oval(x,y,r+13,r+13,line()) + oval(x,y,r,r,coat(c,p.foam)) + oval(x-r*.34,y-r*.38,r*.26,r*.2,p.foam)).join('')),fireLight),

  // Down a road of seven ridges into a field that stings, and the first of it is eaten.
  leatherback: () => {
    const dark = coat('#6c909a','#4f7480'), ridge = [-3,-2,-1,0,1,2,3].map(i => `M${800+i*220} 860Q${800+i*112} 560 ${800+i*42} 390`).join(''), lamp = (x: number, y: number, k: number) => `<use href="#jelly" transform="translate(${x} ${y}) scale(${k})"/>`
    return scene(['#0f2c36','#1f5a4a','#8a8238'],'<defs><g id="jelly">' + glow(0,0,160,160,'#ffd86a',.85) + stroke('M-44 20Q-66 90 -32 160M0 20Q22 90 -6 176M44 20Q66 90 36 160','#ffc05a',14) + shape('M-84 20C-84 -114 84 -114 84 20Q42 46 0 20Q-42 46 -84 20Z',coat('#ff9d3a','#ffe9a8')) + '</g></defs>' + [[70,190,.6],[480,130,.62],[560,60,.3],[330,90,.46],[210,110,.34],[1010,60,.3],[1440,120,.5],[1540,200,.6],[1130,90,.34]].map(([x,y,k]) => lamp(x!,y!,k!)).join('') +
      at(800,0,both('wing',shape('M170 480Q330 260 600 240Q800 240 900 420Q700 370 560 470Q400 590 210 600Z',dark) + freckles([[640,310],[500,340],[390,420],[760,330]],30,p.foam,.9))) + shape('M40 860Q260 450 640 380Q800 340 960 380Q1340 450 1560 860Z',coat('#4f7480','#2c4a56')) + stroke(ridge,line(),46) + stroke(ridge,'#c3d8d3',25) + shape('M660 430Q640 330 680 260H900Q930 340 940 430Q800 380 660 430Z',dark) +
      at(-76,0,shape('M880 280Q1000 300 1080 350Q1060 430 940 420Q850 410 830 340Z',coat('#dfdfd3','#6c909a')) + path('M930 300Q1030 270 1120 262Q1110 320 1066 352Q1000 330 930 300Z','#5a2438') + stroke('M1236 200Q1240 330 1040 310M1270 210Q1290 380 1050 324M1302 200Q1340 430 1060 336',line(),30) + stroke('M1236 200Q1240 330 1040 310M1270 210Q1290 380 1050 324M1302 200Q1340 430 1060 336','#ffc05a',16) + at(1268,190,'<use href="#jelly"/>',14,1.3) +
      shape(blob([[600,250],[640,120],[790,70],[950,100],[1060,170],[1150,230],[1130,300],[1060,270],[930,310],[760,360],[630,340]]),dark) + freckles([[700,150],[780,220],[680,260],[830,130],[800,300]],29,p.foam,.9) + lidded(950,190,60,[.26,-.02],'#6c909a',.2,176,p.cream)))
  },

  // So big it gets, on crumbs. The other one is six weeks old.
  ocean_sunfish: () => scene(['#efe6ff','#9a7fd2','#4a3488'],inked('sparks',() => beams(420,700,6) + glow(300,0,620,330,p.foam) + at(110,0,shape(ring(1160,400,680,660),coat('#dfdfd3',p.foam)) + [[900,130,120,66],[1200,190,150,90],[1190,580,170,110],[850,680,120,60],[1010,420,70,46]].map(([x,y,a,b]) => oval(x!,y!,a!,b!,'#bdb6c6')).join('') + shape(ring(500,420,76,104),coat('#e1bacc','#996b89')) + oval(478,420,40,64,p.pupil) + lidded(740,300,108,[-.2,.16],'#dfdfd3',.24,0,'#9bdaca') +
    food(370,410,40) + food(250,370,34) + food(140,420,28) + at(340,620,shape(burst(0,0,9,124,70,.2),coat('#f1e769','#d3a83a'),12) + eye(10,-14,46,[.2,-.24],'#9bdaca') + shape(ring(76,20,20,26),coat('#e1bacc','#996b89'),9) + oval(80,20,8,13,p.pupil)))),p.foam),

  // He winds in at the back and grins. Out at the front somebody waits.
  moray: () => scene(['#f4fbc4','#a4d47a','#4a9a72'],glow(990,380,560,460,p.foam,.9) + at(-90,0,path('M-40 -40H1740V60Q1300 10 1100 70Q900 110 740 60L560 90Q520 330 400 400Q300 380 290 240Q260 120 -40 60ZM-40 840V520Q60 560 110 660Q200 780 420 780Q560 760 600 640Q660 540 760 560Q880 600 940 720Q1100 780 1300 740L1740 780V840H-40Z','#2a393d') + path('M560 90Q520 330 400 400Q420 240 440 100ZM600 640Q660 540 760 560Q720 620 700 720ZM940 720Q1100 780 1300 740L1200 800H980Z','#4c6767') + (() => {
    const skin = coat('#a39d78','#e6dfbd'), pout = coat('#f3d3cc','#d9a8a4')
    return shape('M1740 70H1520Q1340 90 1262 200Q1220 260 1230 330L1380 420L1240 530Q1230 610 1310 670Q1430 750 1740 770Z',coat('#5d7268','#90a096')) + [[1312,136,42],[1412,100,46],[1520,86,44]].map(([x,y,r]) => shape(ring(x!,y!,r!,r!),coat('#425a56'),12)).join('') + path('M1250 340H1420V540H1250Q1330 440 1250 340Z','#3a1a30') +
      shape('M1222 552C1190 600 1236 634 1290 624C1376 606 1440 540 1444 420L1376 416C1362 480 1316 520 1268 522Q1236 526 1222 552Z',pout) + shape('M1210 344C1176 290 1212 240 1280 246C1366 254 1436 320 1446 424Q1408 434 1374 420C1356 372 1306 352 1258 360Q1226 366 1210 344Z',pout) + stroke('M1220 282Q1250 264 1296 278',p.foam,14,.8) + eye(1490,236,54,[-.26,.14],'#d4cb59') +
      whole([band([[-80,190],[90,250],[180,420],[290,560],[440,560],[530,420],[610,330],[740,330]],84,110),skin],['M690 240C790 150 930 170 1010 226Q1090 270 1110 330L1110 356Q1000 350 880 400Q1000 440 1084 516Q990 574 850 540Q720 500 660 440Z',skin]) + path('M880 400Q1000 350 1110 356L1096 396L1066 362L1040 412L1008 368L980 424L952 376L926 424ZM926 420L954 470L972 432L1006 496L1024 456L1050 520L1064 486L1084 516Q1000 440 880 400Z',p.cream,line(),8) + eye(880,270,46,[.3,.06],p.cream) + freckles([[20,240],[110,330],[170,470],[270,570],[400,590],[500,490],[590,360],[700,300],[760,420],[800,220],[960,270]],26,'#3c6a4e',.8)
  })() + at(1140,424,shape('M-60 0C-34 -40 26 -44 60 0C26 40 -34 38 -60 0ZM-54 0L-96 -34L-88 0L-96 34Z',coat('#e0705a','#ffd9c0'),11) + oval(24,-6,21,21,line()) + oval(24,-6,15,15,p.foam) + oval(18,-6,8,8,p.pupil),4))),
}
