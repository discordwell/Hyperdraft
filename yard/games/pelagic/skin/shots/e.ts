import { along, animal, arm, at, band, beams, blob, burst, coat, eye, food, freckles, glow, inked, line, oval, p, path, ring, scene, shape, stroke, type At, type Scenes } from '../scenes/kit.ts'
import { lidded, snow } from './kit.ts'

/** A pincer from 0,0 to the right, `gap` how far it stands open. */
const claw = (skin: string, tip: string, gap: number) => shape(`M-20 -26Q40 -70 90 ${-50-gap}Q150 ${-50-gap} 176 ${-10-gap/2}Q120 ${-24-gap/3} 84 -4Z`,tip) +
  shape(`M-24 20Q40 66 96 ${40+gap/2}Q140 ${36+gap/2} 168 ${4+gap/2}Q116 ${14+gap/3} 80 6Z`,tip) + shape(ring(6,0,46,42),skin)
/** A thin limb with its outline. */
const limb = (d: string, color: string, width: number) => stroke(d,line(),width+22) + stroke(d,color,width)
/** Rings or plates one over the other along a line, the first the hindmost: `tall` is half the height of each, `one` draws it lying across the line. */
const links = (line: readonly At[], tall: readonly number[], one: (tall: number, i: number) => string) =>
  along(line,1).map(({ x,y,u,v },i) => at(Math.round(x),Math.round(y),one(tall[i]!,i),Math.round(Math.atan2(-u,v)*180/Math.PI))).join('')

const shell = '#fbf8ec', rosy = '#e1bacc', blood = '#8f1c3a'

/** A tooth as big as a block, hanging from 0,0 (`up` 1) or standing on it. */
const block = (w: number, h: number, up: 1|-1) => `M${-w/2} ${-30*up}L${-w/2} 0Q${-w*.56} ${up*h} 0 ${up*h*1.04}Q${w*.56} ${up*h} ${w/2} 0L${w/2} ${-30*up}Z`
const gleam = (x: number, y: number, r: number) => { const k = Math.round(r*.12); return shape(`M${x} ${y-r}Q${x+k} ${y-k} ${x+r} ${y}Q${x+k} ${y+k} ${x} ${y+r}Q${x-k} ${y+k} ${x-r} ${y}Q${x-k} ${y-k} ${x} ${y-r}Z`,p.foam,8) }

/** A tooth from its root to its `tip`, slender, one edge of it in the shade. */
const fang = (x: number, y: number, [a,b]: At, w: number, bend = 0) => {
  const mx = Math.round((x+a)/2+bend), my = Math.round((y+b)/2)
  return shape(`M${x-w} ${y}Q${mx-w} ${my} ${a} ${b}Q${mx+w} ${my} ${x+w} ${y}Z`,p.foam,12) + path(`M${x+w*.2} ${y}Q${mx+w*.3} ${my} ${a} ${b}Q${mx+w*.8} ${my} ${x+w*.8} ${y}Z`,'#c3b6dc')
}
/** The pink lamp at the end of somebody. */
const lamp = (x: number, y: number, r: number) => glow(x,y,r*3.2,r*2.8,'#ffd0f0') + shape(ring(x,y,r,Math.round(r*1.1)),coat(p.lure,'#b0489a')) + oval(x-r*.08,y-r*.08,r*.56,r*.62,'#ffe5f4') + oval(x-r*.3,y-r*.36,r*.18,r*.16,p.foam)
/** One of the hunter's small squid, tail to the left and arms to the right, `look` the eye at 0,0. */
const squid = (look: string, arms = 'M40 -40Q130 -90 200 -40T300 -60M50 -14Q150 -40 220 0T330 0M50 14Q150 20 210 50T310 70M40 40Q110 80 160 100T250 140') => shape('M-250 0L-340 -96Q-260 -120 -160 -80ZM-250 0L-340 96Q-260 120 -160 80Z',coat('#d9b4c8')) +
  limb(arms,'#f3e3ec',20) +
  shape('M-310 0Q-200 -104 -40 -92Q84 -86 96 0Q84 86 -40 92Q-200 104 -310 0Z',coat('#ecd3e0','#fffafc')) + look
/** The eye of somebody dazed: it goes round and round. */
const dizzy = (x: number, y: number, r: number) => oval(x,y,r*1.18,r*1.18,line()) + oval(x,y,r,r,p.foam) +
  stroke('M'+Array.from({ length: 24 },(_,i) => `${Math.round(x+r*i/29*Math.cos(i*.7))} ${Math.round(y+r*i/29*Math.sin(i*.7))}`).join('L'),'#2f7f7a',Math.round(r*.16))

export const shots: Scenes = {
  // From down the throat, over the tongue: there is somebody at the last tooth, and it gleams.
  cleaner_shrimp: () => {
    const red = coat('#d9303f',blood), tooth = (x: number, y: number, w: number, h: number, up: 1|-1) => at(x,y,shape(block(w,h,up),coat('#ecd59c','#b07f4a')))
    const feelers = 'M842 214Q640 20 300 300M884 196Q820 60 560 90', legs = 'M640 500Q560 600 610 720M720 520Q690 620 740 720M790 500Q830 610 810 720'
    return scene(['#e2f8d2','#9fdcb4','#4fa88a'],beams(700,700,5) + tooth(420,150,210,150,1) + tooth(660,96,210,140,1) + tooth(870,80,190,110,1) + tooth(1340,190,170,130,1) + tooth(330,700,200,130,-1) + tooth(1290,690,210,150,-1) +
      at(1110,80,shape(block(280,380,1),coat('#fffef8','#e8d9d2'))) +
      path('M-40 -40H1640V840H-40Z'+ring(800,410,640,350),coat('#b02c42','#5a1230'),line(),14) + path('M-40 -40H1640V840H-40Z'+ring(800,410,730,436),'#4d0f2a') +
      shape('M160 880C240 740 520 676 800 690C1080 676 1360 740 1440 880Z',coat('#ea6f86','#a3283c')) +
      limb(legs,shell,18) + links([[372,470],[404,574],[494,618],[580,574]],[78,92,104,116],(tall,i) => shape(ring(0,0,66,tall),i%2 ? red : coat(shell,rosy))) + stroke(feelers,line(),30) + stroke(feelers,p.foam,14) +
      limb('M800 330Q850 400 910 352',shell,30) + at(912,348,claw(shell,red,40),-10,1.04) +
      at(716,410,shape('M-196 -120Q-30 -168 150 -108L330 -30L150 80Q-40 136 -196 100Z',coat(shell,rosy)) + shape('M-92 -142Q0 -156 76 -134Q126 0 66 110Q-20 128 -96 118Q-46 0 -92 -142Z',red) + eye(166,-28,54,[.24,-.04]),-46) +
      limb('M780 480Q940 700 1080 650',shell,30) + at(1090,640,claw(shell,red,44),-86,1.04) + gleam(1200,230,116))
  },
  // It is nearly not there. What it ate is, and somebody behind it has eyes for nothing else.
  glass_shrimp: () => {
    const body = 'M250 236L420 270Q560 220 780 236Q960 236 1090 280Q1210 320 1330 340L1400 300L1420 380L1410 470L1320 420Q1260 452 1216 438Q1190 484 1120 466Q1080 510 1010 490Q960 530 880 506Q700 560 500 500Q380 460 330 370Z'
    return scene(['#d5f3e2','#a9dcd6','#a79bd6'],glow(560,240,760,420,p.foam,.8) +
      shape('M1700 -100C1300 -100 1080 -20 990 130Q950 190 990 226Q1110 290 1200 390Q1100 500 1000 566Q950 620 1010 670C1170 800 1400 860 1700 870Z',coat('#8a6fb0','#cbb4dc')) +
      path('M990 220Q1120 290 1200 390Q1100 500 1004 566Q1200 590 1400 500Q1500 400 1400 300Q1200 220 990 220Z','#3a1440',line(),12) + shape('M1050 560Q1160 480 1360 470Q1330 556 1200 576Z','#e07a98',10) +
      eye(1180,120,104,[-.2,.2],'#e5d53d') + food(1130,148,20) + food(1176,154,20,p.pink) + shape('M1030 672Q1000 730 1030 760Q1062 730 1030 672Z','#d5f3ff',8) +
      stroke('M470 500L430 640M560 520L530 680M650 530L640 700M740 528L750 690M830 514L860 660','#3f8f8a',30) + stroke('M470 500L430 640M560 520L530 680M650 530L640 700M740 528L750 690M830 514L860 660','#d5f3ee',12) +
      path(body,'#e9fbf6').replace('/>',' opacity=".5"/>') + path(body,'none','#2f7f7a',18) + stroke('M820 240Q900 370 850 510M950 246Q1030 380 990 494M1070 276Q1140 390 1100 470M1190 318Q1240 390 1216 436','#2f7f7a',11,.8) +
      stroke('M430 400Q580 430 740 400T1300 384','#6fb9b2',22,.9) + stroke('M470 292Q620 256 780 270T1040 308',p.foam,28) +
      food(660,404,92) + food(930,384,92,p.pink) + eye(430,344,58,[.3,.06]) + stroke('M370 236Q430 214 480 250',line(),16) + stroke('M350 300Q160 180 -40 250M344 350Q170 400 -40 340','#2f7f7a',13))
  },
  // Somebody lived here. Now she does, and the children.
  barrel_shrimp: () => inked('sparks',() => {
    const child = (x: number, y: number, k: number, look: At = [.1,.1], turn = 0) => at(x,y,shape(ring(0,0,74,62),coat('#f0cbd6','#d59db6'),16) + eye(-30,-6,30,look,p.lure) + eye(34,-6,30,look,p.lure),turn,k)
    const hold = `<g id="hold">${limb('M600 690Q500 730 412 610',coat('#ede4e9',rosy),34)}${at(410,604,claw(coat('#ede4e9',rosy),coat('#b06a94'),44),194,1.15)}</g><use href="#hold" transform="translate(1600) scale(-1 1)"/>`
    return scene(['#2c2350','#3b2c63','#241a42'],snow(26,'#8f7fc0') + glow(800,400,860,560,'#ffcf6a',.5) + shape(ring(800,400,560,350),coat('#7fd0c4','#3f7f8a'),16) + path(ring(800,400,474,284),'#ffcf6a',line(),14) + glow(800,240,460,250,'#fff3b0') +
      child(800,170,.92) + child(640,196,.9,[0,.2],-8) + child(960,196,.9,[0,.2],8) + child(502,268,.86,[.2,.1],-14) + child(1098,268,.86,[-.2,.1],14) + child(434,392,.8,[.2,0],-6) + child(1166,392,.8,[-.2,0],6) +
      shape('M560 700C500 420 590 260 800 256C1010 260 1100 420 1040 700Q800 780 560 700Z',coat('#fbf0f0',rosy)) + lidded(686,446,124,[.08,.1],'#e6bfd0',.3,10,p.lure) + lidded(914,446,124,[-.08,.1],'#e6bfd0',.3,-10,p.lure) +
      stroke('M752 634Q800 606 848 634',line(),18) + path('M330 290Q400 120 640 72L648 96Q450 150 372 306Z',p.foam) +
      hold + child(1000,676,.84,[.3,.1],8))
  }),
  // A stone comes down the trench, and somebody small has found his strength.
  trench_amphipod: () => inked('bottom',() => {
    const steel = coat('#fbfcec','#9a96b8'), pale = coat('#ede4e9','#a9a4c0'), fist = shape(blob([[-60,12],[-54,-46],[0,-66],[58,-42],[60,18],[0,50]]),pale), feelers = 'M960 372Q1080 440 1190 372M950 420Q1060 520 1180 490'
    return scene(['#fbf0b0','#8f9490','#262c3a'],glow(880,60,620,400,'#fffbe0') + path('M-40 -40H150L250 150L196 380L360 620L420 840H-40ZM1640 -40H1450L1340 160L1400 360L1220 620L1180 840H1640Z','#1b1f28') +
      path('M150 -40L250 150L196 380L360 620L420 840H350L280 630L110 390L160 160L60 -40ZM1450 -40L1340 160L1400 360L1220 620L1180 840H1216L1280 640L1460 370L1400 170L1520 -40Z','#4c5566') +
      limb('M620 640L570 748L440 750M770 640L900 670L870 748L960 750','#ede4e9',42) +
      links([[640,690],[530,640],[466,548],[470,440],[546,352],[660,312]],[84,124,154,162,146,116],tall => shape(ring(-26,0,78,tall),'#5f7fb8') + shape(ring(14,0,72,tall),steel)) +
      limb('M690 440Q640 300 752 262','#ede4e9',46) + at(920,200,shape(blob([[-216,4],[-170,-104],[-10,-136],[150,-112],[220,0],[160,100],[0,122],[-166,100]]),coat('#c07850','#4a3038')) + stroke('M-70 -112L-12 -20L-84 60M-12 -20L116 -62',line(),16)) +
      stroke(feelers,line(),38) + stroke(feelers,'#ede4e9',15) +
      shape(blob([[690,370],[760,304],[910,316],[990,410],[940,550],[790,570],[690,490]]),steel) + eye(846,408,86,[.14,-.22],p.dusk) + path('M800 520L930 498L938 542L812 562Z',p.foam,line(),12) + stroke('M844 514L850 554M888 506L894 548',line(),9) +
      limb('M730 600Q1050 660 1066 380','#ede4e9',46) + at(1066,330,fist) + at(764,258,fist) +
      stroke('M290 520L226 512M306 380L250 344M396 262L356 208M1190 110L1250 72M1210 214L1280 218',p.foam,24))
  }),
  // Whoever rides on it gets to punch as well.
  deep_mantis_shrimp: () => inked('bottom',() => {
    const glove = (r: number) => shape(ring(0,0,r),coat('#dc3044','#74182e')) + oval(-r*.36,-r*.42,r*.26,r*.17,p.foam) + shape(ring(r*.4,r*.08,r*.23,r*.3),coat('#f1e769','#c9a52f'),12)
    const stalk = (x: number, y: number, turn: number) => at(x,y,shape(ring(0,0,104,92),coat('#f09ae0','#a84a98')) + path('M-84 -6Q0 -52 84 -6Q0 44 -84 -6Z',p.pupil) + oval(-36,-44,22,14,p.foam),turn)
    const necks = 'M1120 430Q1110 320 1050 230M1290 420Q1320 320 1370 226', arms = 'M1168 330Q1110 330 1092 280M1236 330Q1290 330 1310 280'
    return scene(['#6f7a74','#a99e80','#6f6a78'],path(burst(490,410,13,900,470,.1),'#ffe27a') + path(burst(490,410,13,620,340,.32),p.foam) + path(ring(490,410,330,330)+ring(490,410,420,420),'none','#c9a852',14) +
      at(-160,0,shape(blob([[1010,900],[960,640],[1010,470],[1130,390],[1290,390],[1420,470],[1500,640],[1500,900]]),coat('#87cba9','#3f7f6e')) + shape('M1000 600Q1200 520 1470 620L1486 690Q1210 590 984 676ZM976 740Q1220 660 1500 760V820H970Z',coat(p.heat,'#b9a32a'),10) +
      limb(necks,'#87cba9',44) + shape('M1130 470Q1060 440 1000 380Q1030 500 1120 520ZM1280 470Q1360 440 1420 390Q1390 500 1290 520Z',coat('#ec8cd9','#a84a98'),12) + shape(ring(1204,480,92,60),coat('#87cba9','#3f7f6e')) + stroke('M1160 500Q1204 470 1250 500',line(),16) +
      stalk(1046,190,17) + stalk(1374,190,-17) +
      limb(arms,rosy,20) + shape(blob([[1130,420],[1126,320],[1204,270],[1280,320],[1276,420]]),coat(shell,'#d9b9b0'),12) + oval(1176,330,30,30,p.pupil) + oval(1236,330,30,30,p.pupil) + oval(1166,320,9,8,p.foam) + oval(1226,320,9,8,p.foam) + oval(1204,382,14,12,'#733d6e') +
      shape('M1040 720L760 560L780 360L1090 600Z',coat('#f1e769','#b9a32a')) + at(1210,650,glove(100))) + at(470,410,glove(256)))
  }),
  // Snap. It never can look.
  snapping_shrimp: () => scene(['#4a4550','#332e3c','#1b1824'],inked('bottom',() => {
    const rays = Array.from({ length: 15 },(_,i) => { const a = 2*Math.PI*i/15+.1, q = (r: number, b: number) => `${Math.round(530+r*Math.cos(b))} ${Math.round(400+r*Math.sin(b))}`; return `M${q(90,a-.5)}L${q(1500,a-.035)}L${q(1500,a+.035)}L${q(90,a+.5)}Z` }).join('')
    const feelers = 'M1270 120Q1420 0 1780 80M1330 160Q1490 110 1780 230'
    return at(-110,0,glow(530,400,800,540,'#ffd34f',.9) + path(rays,'#fff3b0').replace('/>',' opacity=".42"/>') + stroke(feelers,line(),34) + stroke(feelers,p.heat,16) +
      shape('M1130 200Q1040 170 990 96Q1110 70 1230 110Z',coat('#ede6c7')) + shape(blob([[1070,340],[1100,190],[1210,110],[1350,130],[1440,260],[1420,430],[1260,520],[1100,480]]),coat('#ede6c7','#c79aa6')) + stroke('M1124 226L1214 272L1130 326M1366 222L1290 272L1378 318',line(),26) + path('M1160 380Q1240 350 1330 372L1320 412Q1240 396 1170 416Z',p.foam,line(),11) +
      shape('M960 600C900 780 600 830 390 690Q360 650 410 640Q560 650 650 600Q760 530 900 500Z',coat('#e5d53d','#7a661a')) +
      shape(blob([[850,560],[860,410],[1000,350],[1180,400],[1380,500],[1860,640],[1860,1000],[1180,900],[920,760]]),coat('#ede6c7','#8a6a70')) + shape('M1020 352Q1110 366 1190 400Q1090 580 1150 890Q1040 860 950 780Q910 560 1020 352Z',coat('#7f467a','#3f1f42')) +
      shape('M980 470C930 300 780 120 540 110Q420 110 360 160Q350 200 400 210Q560 230 640 310Q700 380 740 500Q800 580 900 570Z',coat('#f8ef7f','#a8902a')) +
      path(burst(530,410,11,190,84,.1),p.foam,'#ffe27a',12) + oval(530,410,46,46,'#ffffff'))
  }),'#ffe98a'),
  // Where the tongue was sits somebody else now, and he has very good manners.
  tongue_louse: () => inked('sparks',() => {
    const hand = `<g id="hand">${limb('M500 640Q540 520 690 566',rosy,34)}${shape('M660 520Q730 530 752 590Q716 600 694 624Q690 570 650 566Z','#733d6e',12)}</g><use href="#hand" transform="translate(1600) scale(-1 1)"/>`
    return scene(['#7f9a96','#5f7a86'],path('M-40 -40H1640V840H-40Z',coat('#9db3a6','#56707e')) + freckles([[90,120],[240,70],[1380,80],[1520,140],[60,720],[1540,700],[1430,770],[180,780]],34,'#4a6470',.6) +
      shape('M-60 420C160 170 480 84 800 84S1440 170 1660 420C1440 700 1120 790 800 790S160 700 -60 420Z',coat('#ee9ab0','#a03c66')) + path('M-60 410C240 270 520 226 800 226S1360 270 1660 410C1360 610 1080 660 800 660S240 610 -60 410Z','#3d0c2a',line(),14) + glow(800,470,760,210,'#b8406a',.9) +
      links([[800,330],[800,366],[800,410]],[190,250,306],(tall,i) => shape(ring(0,0,62+i*14,tall),i%2 ? '#d9b0b4' : '#efdcd2')) + shape(blob([[540,640],[530,440],[640,316],[800,290],[960,316],[1070,440],[1060,640],[800,720]]),coat(shell,'#d9b0b4')) +
      eye(672,452,112,[.12,.2],p.plum) + eye(928,452,112,[-.12,.2],p.plum) +
      path('M-60 400C240 590 520 640 800 640S1360 590 1660 400V900H-60Z',coat('#ee9ab0','#a03c66'),line(),14) + food(800,606,86) + hand)
  }),
  // The lamp is so pretty that the small one has not looked at what stands round it.
  viperfish: () => {
    const lashes = 'M1240 -40Q960 -60 660 40Q430 90 372 210'
    return scene(['#5f9f92','#34707a','#143040'],glow(360,320,760,560,'#e08ad0',.7) +
      shape('M1700 -60C1400 -100 1010 -60 800 80Q740 130 780 190Q900 250 1030 250L1120 430L1020 610Q820 630 690 690Q640 740 720 790C1000 880 1400 890 1700 870Z',coat('#6f88a8','#24344e')) +
      path('M782 188Q960 260 1070 250Q1112 340 1106 430Q1100 540 1030 612Q860 630 700 696Q860 700 1040 716Q1360 640 1400 430Q1360 190 1110 170Q900 170 782 188Z','#4a1f3a',line(),12) + lidded(1200,140,100,[-.26,.2],'#5f7898',.2,-14,p.heat) +
      at(560,470,squid(dizzy(0,0,74)),28,1.12,true) +
      stroke(lashes,line(),38) + stroke(lashes,p.glass,17) + lamp(350,280,72) +
      fang(870,210,[850,700],34,-26) + fang(990,236,[985,580],27,-16) + fang(1086,236,[1090,500],22) + fang(800,712,[716,40],40,-90) + fang(934,700,[920,330],28,-16) + fang(1040,690,[1040,430],23) + path(ring(1210,790,18)+ring(1330,776,18)+ring(1450,756,18),p.leaf))
  },
  // Look what it has brought you. It is alive, and it will remember this.
  handsaw_fish: () => scene(['#d9a8bc','#9a78b8','#5a4584'],inked('sparks',() => {
    const foot: At[] = [[40,776],[130,716],[222,660],[316,606],[410,556],[500,510],[580,474],[650,446]], tips: At[] = [[-120,560],[-30,400],[70,230],[196,96],[352,62],[486,170],[590,300]]
    const pane = tips.map((t,i) => { const f = foot[i]!, g = foot[i+1]!, u = tips[i+1] ?? g; return shape(`M${f[0]} ${f[1]}L${t[0]} ${t[1]}L${Math.round((t[0]+u[0])*.36+(f[0]+g[0])*.14)} ${Math.round((t[1]+u[1])*.36+(f[1]+g[1])*.14)}L${g[0]} ${g[1]}Z`,i%2 ? '#7fcfae' : '#b9ecc6') }).join('')
    return glow(260,260,760,560,'#ffe0a0') + pane + stroke(tips.map((t,i) => `M${foot[i]![0]} ${foot[i]![1]}L${t[0]} ${t[1]}`).join(''),line(),26) + stroke(tips.map((t,i) => `M${foot[i]![0]} ${foot[i]![1]}L${t[0]} ${t[1]}`).join(''),'#f3ecfa',11) +
      shape('M800 560Q940 620 1060 590Q1110 596 1090 640Q960 760 760 750Z',coat('#c7b5cf','#fcfff5')) + path('M780 470L1080 380L1070 600Q900 640 780 600Z','#7a2f5c',line(),10) + path('M900 612L926 500L966 618ZM1010 606L1042 512L1066 596Z',p.foam,line(),11) +
      at(1186,480,squid(lidded(0,-4,88,[-.24,.04],'#e9b9cf',.42,-26,p.hunt),'M50 -56Q170 -90 230 10T300 170M50 -10Q160 -10 180 90T220 230M30 40Q110 60 110 140T130 250'),-3,1.06) +
      shape('M-80 900Q240 620 600 460Q760 370 880 356Q1000 336 1110 300Q1160 300 1140 346Q1040 420 890 456Q800 490 800 580Q810 660 770 740Q660 820 540 960Z',coat('#c7b5cf','#fcfff5')) +
      path('M870 448L908 590L944 436ZM1010 404L1050 548L1078 376Z',p.foam,line(),12) +
      eye(720,474,84,[.26,-.2]) + stroke('M610 380Q680 326 772 344',line(),20) + arm([[1660,-80],[1580,90],[1470,190],[1350,196],[1270,240],[1276,310]],100,26,1)
  }),'#ffe0a0'),
  // One, two. And there is the third.
  barreleye: () => {
    const tube = (x: number) => shape(`M${x-112} 860V460Q${x-112} 360 ${x} 360T${x+112} 460V860Z`,coat('#2f8f70','#164a3a')) + at(x,426,shape(ring(0,0,124,94),coat('#5fe8a4','#2f9f74')) + oval(-26,-14,80,60,p.pupil) + oval(-52,-36,20,14,p.foam),-14)
    const fry = (x: number, y: number, k: number, a: number, turn = 0) => at(x,y,animal('fry','blue',0,0,400,turn),0,k).replace('<g',`<g opacity="${a}"`)
    return scene(['#e4f6b4','#8fcf9a','#2f7a5c'],beams(900,1000,7) + glow(560,90,900,360,p.core,.9) +
      shape('M-60 900L-80 580L60 650L200 580Q420 480 760 540Q1240 500 1380 710Q1420 800 1400 900Z',coat('#4a6660','#1f322e')) +
      shape('M330 900C270 450 520 250 800 250C1080 250 1330 450 1270 900Z',coat('#a9dcd6','#5fa39a')) + tube(660) + tube(950) +
      path('M392 700Q384 500 480 400L528 432Q452 530 462 704Z',p.foam).replace('/>',' opacity=".85"/>') + stroke('M540 366L584 336M1150 440Q1210 530 1212 660',p.foam,26,.8) +
      fry(1350,210,.62,.75,-14) + fry(1090,156,.74,.85,-6) + fry(470,176,1.1,1))
  },
  // The lid will not shut. It will be made to.
  pelican_eel: () => inked('sparks',() => {
    const tail = 'M250 420Q90 460 60 320Q50 190 170 170', heap = [[590,300,86],[1110,300,92],[760,216,96],[950,206,100],[480,400,88],[1260,396,84],[660,410,104],[1070,410,104],[860,370,118]] as const
    return scene(['#8f76c4','#5c4888','#2c2350'],glow(860,260,800,380,'#c9a8ea',.7) + stroke(tail,line(),84) + stroke(tail,'#504259',58) + lamp(196,166,58) +
      path(blob([[260,430],[600,340],[1100,340],[1480,420],[1100,600],[600,600]]),'#1c1028',line(),12) + heap.map(([x,y,r],i) => food(x,y,r,i%3 ? p.cream : p.pink)).join('') +
      shape('M170 420Q300 520 520 500Q860 470 1200 510Q1380 510 1470 400Q1520 400 1500 480C1440 760 1160 960 800 940C440 920 200 700 150 470Z',coat('#5c4a68','#2f1f3a')) + stroke('M262 540Q420 780 820 800T1440 540M230 600Q440 900 820 900M330 540Q500 680 820 700T1380 540','#ad789c',13) +
      shape('M140 440Q100 330 220 270Q420 200 600 150Q760 60 960 58Q1180 60 1330 190Q1400 240 1350 280Q1300 290 1240 240Q1100 140 950 146Q790 150 660 230Q440 300 330 400Q240 480 140 440Z',coat('#75608a','#986388')) +
      lidded(1200,130,62,[.1,.3],'#75608a',.42,12) + stroke('M1410 170L1470 130M1430 240L1500 236',p.foam,20))
  }),
  // It flees to the light. Nobody has told it whose light that is.
  whiptail_gulper: () => inked('sparks',() => {
    const down = (x: number, y: number, h: number) => `M${x-34} ${y}Q${x-10} ${y+h*.6} ${x-46} ${y+h}Q${x+34} ${y+h*.7} ${x+34} ${y}Z`
    const tail = band([[1720,40],[1540,20],[1380,60],[1260,150],[1212,290]],84,34)
    return scene(['#6a5296','#43336e','#1f1640'],glow(1190,400,640,470,'#e08ad0',.75) + shape(tail,coat('#8f4a62','#996b89')) + path(ring(1500,30,16,12)+ring(1380,80,16,12)+ring(1286,166,14,14),p.foam) +
      limb('M1190 480L1150 580M1202 490V600M1216 480L1260 574',p.lure,16) + lamp(1204,400,96) +
      path('M740 236Q420 220 240 400Q400 600 700 600L560 660Q200 660 -40 400Q200 160 560 180Z','#2a1a34',line(),12) +
      path([down(330,262,130),down(450,232,160),down(576,220,170),down(694,224,140)].join(''),p.foam,line(),11) + path([down(400,560,-120),down(520,596,-150),down(646,606,-130)].join(''),p.foam,line(),11) +
      shape('M-60 -80H440Q680 30 790 170Q830 230 770 250Q520 200 330 280Q200 340 130 400Q60 380 -60 380Z',coat('#8f4256','#5a2f4e')) + shape('M-60 390Q60 410 130 400Q260 530 440 576Q600 610 740 590Q800 610 760 670Q560 850 300 900H-60Z',coat('#80405b','#c08aa0')) +
      lidded(470,120,84,[.32,.16],'#9c5068',.4,8) +
      at(888,420,shape('M-150 0L-250 -84L-216 0L-250 84Z',coat(p.cream,'#c9c2a0')) + shape('M-60 -70L-20 -140L70 -84Z',coat(p.cream,'#c9c2a0')) + shape('M-180 0Q-70 -110 80 -92Q190 -60 200 6Q180 70 80 86Q-70 100 -180 0Z',coat(p.cream,p.pearl)) + oval(10,56,46,24,p.iris) + eye(84,-24,60,[-.3,.04]) + oval(180,34,15,20,line()),-4) +
      stroke('M650 330L596 316M640 420H576M650 510L600 530',p.foam,18,.8))
  }),
}
