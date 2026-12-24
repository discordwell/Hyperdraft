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

/** A tooth as big as a block, hanging from 0,0. */
const block = (w: number, h: number) => `M${-w/2} -30L${-w/2} 0Q${-w*.56} ${h} 0 ${h*1.04}Q${w*.56} ${h} ${w/2} 0L${w/2} -30Z`
const gleam = (x: number, y: number, r: number) => { const k = Math.round(r*.12); return shape(`M${x} ${y-r}Q${x+k} ${y-k} ${x+r} ${y}Q${x+k} ${y+k} ${x} ${y+r}Q${x-k} ${y+k} ${x-r} ${y}Q${x-k} ${y-k} ${x} ${y-r}Z`,p.foam,8) }

/** The pink lamp at the end of somebody. */
const lamp = (x: number, y: number, r: number) => glow(x,y,r*3.2,r*2.8,'#ffd0f0') + shape(ring(x,y,r,Math.round(r*1.1)),coat(p.lure,'#b0489a')) + oval(x-r*.08,y-r*.08,r*.56,r*.62,'#ffe5f4') + oval(x-r*.3,y-r*.36,r*.18,r*.16,p.foam)
/** One of the hunter's small squid, tail to the left and arms to the right, `look` the eye at 0,0; `back`, `foot` and `fins` its colours. */
const squid = (look: string, arms = 'M40 -40Q130 -90 200 -40T300 -60M50 -14Q150 -40 220 0T330 0M50 14Q150 20 210 50T310 70M40 40Q110 80 160 100T250 140', [back,foot,fins] = ['#ecd3e0','#fffafc','#d9b4c8']) => shape('M-250 0L-340 -96Q-260 -120 -160 -80ZM-250 0L-340 96Q-260 120 -160 80Z',coat(fins!)) +
  limb(arms,'#f3e3ec',20) +
  shape('M-310 0Q-200 -104 -40 -92Q84 -86 96 0Q84 86 -40 92Q-200 104 -310 0Z',coat(back!,foot)) + look
/** The eye of somebody dazed: it goes round and round. */
const dizzy = (x: number, y: number, r: number) => oval(x,y,r*1.18,r*1.18,line()) + oval(x,y,r,r,p.foam) +
  stroke('M'+Array.from({ length: 24 },(_,i) => `${Math.round(x+r*i/29*Math.cos(i*.7))} ${Math.round(y+r*i/29*Math.sin(i*.7))}`).join('L'),'#2f7f7a',Math.round(r*.16))

export const shots: Scenes = {
  // From down the throat, over the tongue: there is somebody at the last tooth, and it gleams.
  cleaner_shrimp: () => {
    const red = coat('#d9303f',blood), white = coat(shell,rosy), ivory = coat('#f6ecca','#cdb98a')
    const teeth = [[352,160,150],[502,100,170],[652,70,180],[802,60,180],[946,66,170],[1312,190,130]].map(([x,y,h]) => at(x!,y!,shape(block(134,h!),ivory))).join('')
    const feelers = 'M850 226Q640 262 540 330T340 356M846 240Q660 300 520 440', legs = 'M640 500Q560 600 610 720M720 520Q690 620 740 720M790 500Q830 610 810 720'
    const fan = (turn: number, fill: string) => at(372,508,shape('M-24 10Q-46 -84 0 -128Q46 -84 24 10Z',fill),turn)
    return scene(['#d9f2c4','#8fd2a8','#3f9a7e'],beams(700,700,5) + teeth + at(1112,80,shape(block(230,372),coat('#fdf9ee','#dccfb4'))) +
      path('M-40 -40H1640V840H-40Z'+ring(800,410,640,350),coat('#b02c42','#5a1230'),line(),14) + path('M-40 -40H1640V840H-40Z'+ring(800,410,730,436),'#4d0f2a') +
      shape('M160 880C240 740 520 676 800 690C1080 676 1360 740 1440 880Z',coat('#ea6f86','#a3283c')) +
      stroke(feelers,line(),28) + stroke(feelers,p.foam,13) + limb(legs,shell,18) +
      fan(-62,white) + fan(30,white) + fan(-16,red) + links([[384,526],[424,572],[482,594],[542,582],[592,548]],[62,76,90,102,112],(tall,i) => shape(ring(0,0,50,tall),i%2 ? white : red)) +
      limb('M800 330Q850 400 910 352',shell,30) + at(912,348,claw(shell,red,40),-10,1.04) +
      at(716,410,shape('M-196 -120Q-30 -168 150 -108L330 -30L150 80Q-40 136 -196 100Z',white) + shape('M-92 -142Q0 -156 76 -134Q126 0 66 110Q-20 128 -96 118Q-46 0 -92 -142Z',red) + eye(166,-28,54,[.24,-.04]),-46) +
      limb('M780 480Q940 700 1080 650',shell,30) + at(1090,640,claw(shell,red,44),-86,1.04) + gleam(1230,322,94))
  },
  // It is nearly not there. What it ate is, and the biggest of them opens wide and shuts his eyes.
  glass_shrimp: () => {
    const clear = (d: string, a: number) => path(d,'#eafff6').replace('/>',` opacity="${a}"/>`) + stroke(d,p.foam,11,.95)
    const legs = Array.from({ length: 7 },(_,i) => `M${660+i*46} ${470-i*4}q${-34+i*5} 60 -6 100t${20+i*4} 62`).join('')
    const fan = (turn: number) => at(396,560,clear('M-18 0Q-44 90 0 136Q44 90 18 0Z',.3),turn)
    const tail: At[] = [[640,362],[560,352],[486,378],[430,440],[400,530]], rings = along(tail,2).slice(1,-1).map(({ x,y,u,v,t }) => { const r = 100-54*t, q = (k: number, on: number) => `${Math.round(x+u*r*k+v*on)} ${Math.round(y+v*r*k-u*on)}`; return `M${q(1,0)}Q${q(0,34)} ${q(-1,0)}` }).join('')
    return scene(['#3f9a80','#2a6a80','#3e2f78'],glow(700,330,700,380,'#7fd8b4',.45) + at(-72,0,shape('M1700 -140C1500 -110 1370 -20 1290 110Q1210 220 1180 300Q1160 430 1200 560Q1300 760 1700 900Z',coat('#a98ad0','#6a4f9c')) + freckles([[1450,90],[1530,180],[1470,330],[1550,440],[1480,560],[1560,660]],30,'#5a3f8c',.5) +
      shape(ring(1318,216,104,98),coat('#c3a6e4','#8a68bc')) + stroke('M1232 236Q1300 306 1402 240',line(),20) +
      path('M1270 400Q1240 470 1290 560Q1400 520 1400 460Q1380 400 1270 400Z','#3a1440') + shape('M1186 560Q1230 500 1330 520Q1330 570 1250 590Z','#e07a98',10) +
      shape('M1360 420Q1210 440 1160 390Q1130 330 1190 306Q1290 300 1370 380Q1390 420 1360 420Z',coat('#e9a9cf','#b26aa6')) + shape('M1370 520Q1290 580 1200 580Q1140 600 1170 650Q1240 700 1350 630Q1410 560 1370 520Z',coat('#e9a9cf','#b26aa6'))) +
      at(24,28,stroke(legs,p.foam,14,.9) + fan(56) + fan(-24) + fan(16) + clear(band(tail,98,48),.24) + stroke(rings,p.foam,10,.8) +
      clear('M612 262Q800 232 960 282L1110 262L1010 344Q990 420 900 456Q760 500 620 466Q650 360 612 262Z',.4) + stroke('M660 296Q790 270 920 300',p.foam,28) + stroke('M440 470Q560 380 740 392T960 372','#eafff6',14,.7) +
      stroke('M1010 288Q900 120 700 150T330 180M1030 284Q960 60 760 90',p.foam,11,.95) + stroke('M960 420Q1040 470 1090 440M930 440Q1020 520 1100 486',p.foam,15) +
      food(770,380,82,p.pink) + eye(956,326,48,[.3,.1]) + food(1146,466,66),0,.92))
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
    const cx = 500, cy = 420, cream = coat('#ede6c7','#b98f98'), plum = coat('#7f467a','#3f1f42')
    const rays = Array.from({ length: 15 },(_,i) => { const a = 2*Math.PI*i/15+.1, q = (r: number, b: number) => `${Math.round(cx+r*Math.cos(b))} ${Math.round(cy+r*Math.sin(b))}`; return `M${q(90,a-.5)}L${q(1500,a-.035)}L${q(1500,a+.035)}L${q(90,a+.5)}Z` }).join('')
    const feelers = 'M1210 180Q1360 60 1700 110M1270 210Q1430 170 1700 270'
    return glow(cx,cy,800,540,'#ffd34f',.9) + path(rays,'#fff3b0').replace('/>',' opacity=".42"/>') + stroke(feelers,line(),34) + stroke(feelers,p.heat,16) +
      shape('M1080 940Q1040 700 1150 600Q1330 540 1660 700V940Z',cream) + shape('M1330 580Q1290 740 1330 940H1460Q1420 760 1450 606Z',plum) +
      at(52,86,shape('M1130 200Q1040 170 990 96Q1110 70 1230 110Z',cream) + shape(blob([[1070,340],[1100,190],[1210,110],[1350,130],[1440,260],[1420,430],[1260,520],[1100,480]]),cream) + stroke('M1124 226L1214 272L1130 326M1366 222L1290 272L1378 318',line(),26) + path('M1160 380Q1240 350 1330 372L1320 412Q1240 396 1170 416Z',p.foam,line(),11),0,.9) +
      shape('M930 330Q1040 400 1170 560Q1180 690 1090 720Q990 700 930 620Z',cream) +
      shape('M860 620C760 720 560 730 404 640Q370 596 410 586Q520 616 600 566Q680 510 720 440L880 480Z',coat('#e5d53d','#7a661a')) +
      shape('M900 170C780 60 560 50 410 112Q300 168 310 306Q326 350 358 310Q420 256 500 280Q600 320 650 440L860 440Z',coat('#f8ef7f','#a8902a')) +
      shape(blob([[660,430],[690,270],[800,170],[930,180],[1000,300],[1000,560],[920,680],[790,680],[690,590]]),cream) + shape('M890 160Q1000 150 1030 240Q1076 430 1024 620Q990 706 880 690Q956 430 890 160Z',plum) +
      path(burst(cx,cy,11,180,80,.1),p.foam,'#ffe27a',12) + oval(cx,cy,46,46,'#ffffff')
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
  // The small one follows the lamp as a donkey follows a carrot, and does not see what it is about to run into.
  viperfish: () => {
    const steel = coat('#637996',p.hunt), rod = 'M1190 200C1150 60 780 70 610 130Q490 176 476 280'
    const hook = (d: string, shade: string) => shape(d,p.foam,11) + path(shade,'#c3b6dc')
    return scene(['#c3e08e','#5fa876','#1d5546'],glow(476,330,460,400,'#ffb0e4',.95) +
      shape('M-60 310Q120 330 190 330Q260 200 410 108Q434 100 426 130Q352 260 344 400Q352 550 412 672Q418 700 392 692Q256 620 190 470Q120 480 -60 520Z',coat('#35525e','#1c333c')) +
      shape('M1290 210Q1480 220 1700 400V700Q1500 560 1280 470Z',steel) + stroke('M1390 236Q1350 350 1384 500M1490 270Q1450 390 1490 560',line(),12,.6) + path(ring(1350,470,20)+ring(1430,512,20)+ring(1510,560,20),p.leaf) + shape('M1330 480Q1420 640 1400 740Q1300 690 1260 560Z',coat(p.glass,'#4f9a7e')) +
      at(706,574,squid(dizzy(0,0,80)),18,.84,true) +
      stroke(rod,line(),36) + stroke(rod,p.glass,16) + lamp(476,336,66) +
      at(1090,330,path('M-230 0L250 -20V120H-200Z','#4a1f3a') +
        shape('M-286 26Q-270 100 -130 136C0 176 170 176 260 110L250 20L70 64Q-110 70 -286 26Z',steel) +
        shape('M-246 10C-190 -70 -120 -150 20 -164C170 -168 240 -70 256 40Q200 96 90 60Q-80 50 -246 10Z',steel) +
        hook('M-262 60C-336 -50 -310 -180 -170 -262C-240 -160 -250 -60 -206 66Z','M-230 64C-286 -50 -270 -140 -184 -246C-240 -160 -250 -60 -210 66Z') + hook('M-196 62Q-216 -30 -160 -96Q-168 -20 -146 66Z','M-170 64Q-186 -20 -164 -84Q-168 -20 -150 64Z') +
        hook('M-150 26Q-160 130 -110 200Q-90 120 -96 34Z','M-116 32Q-124 130 -108 190Q-90 120 -98 34Z') + hook('M-60 40Q-62 120 -24 172Q-8 110 -14 46Z','M-32 44Q-34 110 -22 164Q-8 110 -16 46Z') + hook('M20 50Q20 100 46 140Q60 96 60 56Z','M44 52Q42 100 47 132Q60 96 58 56Z') +
        eye(50,-52,84,[-.24,.02],p.heat) + shape('M-52 -6Q50 44 150 -20Q150 60 50 60Q-40 56 -52 -6Z',coat('#7f95b2','#637996'),11)))
  },
  // Look what it has brought you. It is alive, and it will remember this.
  handsaw_fish: () => scene(['#e0b0ba','#a586bd','#5f4a8a'],inked('sparks',() => {
    const foot: At[] = [[60,800],[160,730],[262,664],[362,600],[460,540],[556,486],[640,440],[704,410]], tips: At[] = [[-90,610],[30,440],[150,290],[290,170],[440,112],[570,170],[660,290]]
    const pane = tips.map((t,i) => { const f = foot[i]!, g = foot[i+1]!, u = tips[i+1] ?? g; return shape(`M${f[0]} ${f[1]}L${t[0]} ${t[1]}L${Math.round((t[0]+u[0])*.4+(f[0]+g[0])*.1)} ${Math.round((t[1]+u[1])*.4+(f[1]+g[1])*.1)}L${g[0]} ${g[1]}Z`,i%2 ? '#7fcfae' : '#b9ecc6') }).join('')
    const rays = tips.map((t,i) => `M${foot[i]![0]} ${foot[i]![1]}L${t[0]} ${t[1]}`).join(''), skin = coat('#b9a4c6','#f6f0f8')
    return glow(300,240,760,560,'#ffe0a0') + pane + stroke(rays,line(),26) + stroke(rays,'#f3ecfa',11) +
      shape('M780 600Q900 590 1000 480Q1080 400 1186 336Q1220 336 1200 380Q1100 560 900 680Q780 720 740 660Z',skin) + path('M800 500L1176 236L1180 340Q1040 420 960 520Q880 570 800 580Z','#7a2f5c',line(),10) + path('M900 566L916 470L962 520Z',p.foam,line(),11) +
      at(1086,548,squid('','M40 -56Q120 -90 128 -170M56 -22Q130 -30 160 -84M56 22Q130 30 160 84M40 56Q120 90 128 170',['#eefaf6','#a6d9cf','#8fcfc2']),92,.88) + lidded(1088,540,66,[.2,-.04],'#d4f0e8',.44,14,p.hunt) +
      shape('M-60 960Q200 720 560 500Q700 400 830 330Q960 250 1160 156Q1216 146 1206 196Q1110 310 970 380Q850 440 840 560Q850 660 800 760Q700 860 600 960Z',skin) +
      path('M896 412L936 540L968 376ZM1034 330L1076 474L1108 276Z',p.foam,line(),12) +
      eye(790,440,84,[.24,.16]) + stroke('M690 330Q760 280 850 310',line(),20) + arm([[1680,330],[1560,450],[1440,530],[1340,550],[1262,510],[1224,440]],96,24,1)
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
    const tail = 'M230 452Q110 470 80 360Q64 270 130 210', heap = [[590,360,84],[1090,366,86],[760,300,92],[936,296,96],[470,452,80],[1230,452,80],[650,470,100],[1056,472,100],[850,446,116]] as const
    return scene(['#b9a2e6','#a48fd8','#8a78c4'],at(-40,0,stroke(tail,line(),62) + stroke(tail,'#504259',38) + shape(ring(136,196,34,40),coat(p.lure,'#b0489a')) + oval(130,190,18,22,'#ffe5f4') +
      path('M170 430Q700 250 1240 300L1480 480Q1100 640 800 640Q420 640 170 430Z','#1c1028',line(),12) + glow(850,420,640,240,'#ffe6d8',.5) + heap.map(([x,y,r],i) => food(x,y,r,i%3 ? p.cream : p.pink)).join('') +
      shape('M160 420Q320 560 560 560Q880 520 1200 566Q1390 566 1476 452Q1530 444 1510 530C1450 800 1160 960 800 950C440 930 200 740 160 420Z',coat('#5c4a68','#2f1f3a')) + stroke('M260 580Q440 800 820 820T1450 600M240 650Q460 900 820 920M350 600Q540 710 820 726T1390 604','#ad789c',13) +
      shape('M150 440Q290 300 560 236Q760 150 960 136Q1090 130 1130 146Q1210 96 1290 160Q1400 220 1450 300Q1450 350 1400 346Q1290 340 1180 310Q1080 230 950 226Q790 230 660 304Q420 350 150 440Z',coat('#75608a','#986388')) +
      eye(1210,222,80,[-.2,.22])))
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
      at(888,420,shape('M-150 0L-250 -84L-216 0L-250 84Z',coat(p.cream,'#c9c2a0')) + shape('M-60 -70L-20 -140L70 -84Z',coat(p.cream,'#c9c2a0')) + shape('M-180 0Q-70 -110 80 -92Q190 -60 200 6Q180 70 80 86Q-70 100 -180 0Z',coat(p.cream,p.pearl)) + oval(10,56,46,24,p.iris) + eye(84,-24,60,[-.3,.04]) + oval(180,34,15,20,line()),-4))
  }),
}
