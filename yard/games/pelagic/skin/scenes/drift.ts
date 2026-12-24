import { animal, arm, at, band, beams, blob, bubbles, coat, cord, edge, eye, falling, food, freckles, glow, ground,
  inked, lilac, line, oval, p, path, ring, scene, sequence, shape, stroke, type At, type Scenes } from './kit.ts'

/** The tricks of Drift. */
export const drift: Scenes = {
  // A fish with a stone tied to its tail.
  sinking: () => scene(['#75639b','#4d3f70','#251d3d'],inked('sparks',() => beams(1100,700,6,200) +
    cord('M520 500Q600 480 726 440',p.cream,20) +
    shape(blob([[190,420],[290,290],[450,280],[570,360],[610,520],[540,680],[380,730],[220,670],[160,540]]),coat('#8a8399','#4b4360')) +
    path(ring(330,560,34,24)+ring(470,620,22,16)+ring(440,430,18,12),line()+'66') +
    cord('M200 470Q360 560 600 440M330 300Q400 500 390 716',p.cream,20) + shape(blob([[540,430],[610,420],[640,470],[600,510],[540,490]]),p.cream,10) +
    animal('orange_roughy','sparks',960,350,640,-24) + cord('M716 480Q700 440 728 398',p.cream,20) + bubbles([1330,170,44],[1420,70,30],[1270,60,22],[1390,280,20])),lilac),
  // The water has it by the tail.
  undertow: () => {
    const turns = (from: number, k: number): At[] => Array.from({ length: 9 },(_,i) => { const a = from+i*.62, r = 40+i*k; return [590+r*1.5*Math.cos(a),410+r*.92*Math.sin(a)] })
    const arms = () => [0,1,2,3].map(i => shape(band(turns(i*1.57+.5,54),6,84),['#c9b3ee','#7a5fae','#e6dbfa','#5c4590'][i]!,8)).join('')
    return scene(['#6f5aa0','#4a3a78','#2a1f49'],inked('sparks',() => arms() + oval(590,410,64,42,'#1c1234') + animal('whisk','sparks',1000,330,720,16) +
      stroke('M1330 560Q1200 640 1040 650M1500 470Q1400 620 1230 700M1420 130Q1500 190 1540 280',p.foam,16,.7) + bubbles([1420,250,30],[1480,330,18])))
  },
  // Three crumbs come to rest, each in the hollow it makes.
  settle: () => scene(['#b7a6dc','#d5c8ea','#e9dff2'],inked('sparks',() => {
    const down = (x: number, y: number, r: number, c: string) => path(blob([[x-r*2.1,y+r*.8],[x-r*1.9,y-r*.1],[x-r*1.2,y+r*.2],[x+r*1.2,y+r*.2],[x+r*1.9,y-r*.1],[x+r*2.1,y+r*.8],[x,y+r*1.6]]),'#8b75b4') +
      falling(x,y,r,r*2.9,c) + shape(`M${x-r*2.3} ${y+r*1.1}Q${x-r*1.5} ${y-r*.1} ${x-r*.95} ${y+r*.42}Q${x} ${y+r*1.05} ${x+r*.95} ${y+r*.42}Q${x+r*1.5} ${y-r*.1} ${x+r*2.3} ${y+r*1.1}Q${x} ${y+r*2.2} ${x-r*2.3} ${y+r*1.1}Z`,coat('#7a639f','#54427a'),0)
    return ground(470,'#7a639f','#3f3060') + down(330,400,104,p.cream) + down(1290,380,116,p.pink) + down(800,430,150,p.cream) +
      path(ring(560,600,40,12)+ring(1060,640,52,14)+ring(180,690,40,12)+ring(1440,640,36,10),'#54427a')
  }),p.foam),
  // An arm feels about in the mud and comes up with somebody's head.
  old_bones: () => scene(['#2f2a58','#53468a','#8a76b8'],inked('sparks',() => beams(1100,700,5) + glow(860,430,640,430,'#b9a4ee') + ground(640,'#5d4a80','#2f2350') +
    arm([[60,-60],[230,260],[560,470],[900,560],[1150,430],[1090,250]],104,60,-1) +
    at(850,360,shape('M-230 -40C-240 -230 -110 -290 10 -290C150 -290 260 -210 240 -30C236 60 180 80 170 130L160 220H-150L-166 130C-176 70 -226 60 -230 -40Z',coat(p.cream,'#c9ab9c')) +
      oval(-96,-40,82,88,line()) + oval(110,-40,82,88,line()) + oval(-80,-26,18,18,'#e9d77e') + oval(126,-26,18,18,'#e9d77e') + shape('M10 40L-18 100H38Z',line(),0) +
      path('M-150 160L-116 250L-82 160ZM-76 160L-42 262L-8 160ZM0 160L34 262L68 160ZM76 160L110 250L144 160Z',p.foam,line(),10) + stroke('M-60 -270L-20 -200L-50 -160L-10 -110',line(),12),8) +
    arm([[1150,440],[1130,240],[960,110],[730,120],[650,250],[730,330]],74,16,1) +
    shape(blob([[600,740],[690,640],[820,620],[960,640],[1080,650],[1160,760]]),'#5d4a80') + path(ring(560,560,20)+ring(1240,600,26)+ring(1190,520,14)+ring(500,650,14),'#5d4a80',line(),8)),lilac),
  // Her own blood goes up blue under the light, and what sinks out of it is dinner.
  chum: () => scene(['#cdc3ec','#8f7cc4','#4a3a7c'],inked('sparks',() => {
    const billow = '#3561c8', deep = '#1f3f94', pale = '#6f9cf0'
    const wisp = (x: number, y: number, k: number, flip = false) => at(x,y,path(band([[0,-120],[14,0],[-30,90],[30,170],[8,240]],78,6),billow) + stroke('M-14 -20Q-46 80 4 160',pale,12,.6),0,k,flip)
    const puff = blob([[130,300],[180,140],[370,70],[520,140],[640,30],[860,20],[980,120],[1130,60],[1360,110],[1470,270],[1380,400],[1190,360],[1120,460],[950,410],[850,500],[690,430],[560,490],[440,390],[270,430]])
    const cloud = glow(800,270,900,420,'#8fb4ff') + wisp(300,420,.9) + wisp(560,490,.7,true) + wisp(850,500,.75) + wisp(1120,460,.8,true) + wisp(1350,400,.95) + path(puff,coat(pale,deep),billow,20)
    const curls = stroke('M300 300Q340 190 450 220T500 340M700 160Q820 90 900 190T820 330M1080 220Q1200 150 1280 240T1200 330M560 300Q620 230 690 290M960 330Q1010 260 1070 310',deep,26,.75) +
      stroke('M270 240Q310 170 390 160M640 120Q720 70 800 84M1040 150Q1120 110 1210 130','#b7d0ff',18,.8)
    const flake = (x: number, y: number, k: number, a: number) => at(x,y,shape('M-52 0Q-20 -34 34 -22L58 6Q20 36 -30 28Z','#eef4ff',10) + stroke('M-26 2Q4 -14 32 -8','#9fb4dc',8),a,k)
    const trail = [[430,470,560],[700,500,600],[980,480,610],[1220,420,570]].map(([x,y,to]) => stroke(`M${x} ${y!-60}Q${x!+24} ${(y!+to!)/2-40} ${x} ${to}`,p.foam,14,.35)).join('')
    const mouth = (x: number, y: number, k: number, back: string, flip = false) => at(x,y,shape('M-150 130C-190 10 -150 -90 -96 -104Q0 -140 96 -104C150 -90 190 10 150 130Z',coat(back,'#efe0f4')) +
      shape(ring(0,-96,104,52),'#4a1f4c') + oval(0,-72,66,24,'#e08aa8') + eye(-96,4,34,[.2,-.4],'#e9d77e') + eye(96,4,34,[-.2,-.4],'#e9d77e') + shape('M-150 60Q-230 40 -236 96Q-190 130 -146 112ZM150 60Q230 40 236 96Q190 130 146 112Z',coat(back),10),0,k,flip)
    return glow(800,40,900,420,p.foam) + beams(800,1100,6) + cloud + curls + trail + ground(690,'#e6dcf0','#a892c8') +
      flake(330,520,1,-20) + flake(600,560,.86,24) + flake(800,610,1.1,-8) + flake(1070,540,.9,30) + flake(1290,480,1,-28) + flake(480,430,.6,60) + flake(930,470,.7,-50) +
      mouth(300,700,.92,'#8d7ac0') + mouth(800,745,.86,'#c08ab4') + mouth(1270,695,1,'#7a9ab8')
  }),p.foam),
  // It all comes back up, and there was twice as much of it.
  cough_it_up: () => scene(['#8d78b8','#6b558f','#c0a0b8'],inked('sparks',() => shape('M-40 60C160 20 420 60 600 210L760 170Q800 210 770 270L560 390L790 560Q790 640 720 650L560 640C420 760 160 790 -40 760Z',coat('#7f9a6e','#d3dcaa')) +
    path('M744 208L560 390L760 604Q700 520 690 400Q690 290 744 208Z','#7a2f5c',line(),edge) + stroke('M610 380Q700 420 730 540','#e08aa8',30) + stroke('M260 160L400 250L250 320M160 420Q240 520 190 640M250 430Q330 520 290 640',line(),24) + freckles([[80,170],[120,300],[380,600],[440,170],[520,540],[60,560]],30,'#4a5f42',.6) +
    path('M790 250Q1200 120 1640 60V740Q1200 690 800 560Z',p.foam).replace('/>',' opacity=".25"/>') +
    ([[850,400,48,0],[930,300,56,1],[960,500,62,0],[1080,390,74,1],[1110,230,60,0],[1180,560,70,1],[1270,390,84,0],[1310,190,72,1],[1400,580,84,0],[1500,350,92,1]] as const).map(([x,y,r,c]) => food(x,y,r,c ? p.pink : p.cream)).join('') +
    stroke('M860 130L930 90M820 660L870 720M1010 110L1060 40',p.foam,16)),'#d9c9ff'),
  // The last thing the fall sees.
  gobble: () => scene(['#5c4577','#3e2e5c','#2a1e44'],inked('sparks',() => shape('M-60 400C-60 120 300 -40 800 -40S1660 120 1660 400S1300 840 800 840S-60 680 -60 400Z',coat('#8d5a86','#c98fae')) + freckles([[90,320],[60,470],[1500,310],[1540,480],[240,170],[1360,170],[200,640],[1400,640]],36,'#5b2f5e',.6) +
    shape(ring(800,410,610,316),'#b0567c',18) + path(ring(800,420,540,262),'#6d2a56') + path(ring(800,430,430,196),'#43183f') + path(ring(800,440,300,126),'#240c28') +
    path('M330 640Q520 520 800 560T1270 640Q1040 726 800 726T330 640Z','#e08aa8',line(),12) + stroke('M800 574V700','#a84a74',12) +
    path([-5,-4,-3,-2,-1,0,1,2,3,4,5].map(i => `M${800+i*98-34} ${110+i*i*9}L${800+i*88} ${200+i*i*10}L${800+i*98+34} ${110+i*i*9}Z`).join(''),p.foam,line(),10) +
    eye(196,196,58,[.2,.2],p.iris) + eye(1404,196,58,[-.2,.2],p.iris) + falling(800,430,72,210) + falling(610,350,58,170,p.pink) + falling(1000,360,62,180,p.pink) + food(710,560,42) + food(900,540,36,p.pink))),
  // It has slept so long that it has a hill on its head.
  marine_snow: () => scene(['#53498f','#7567ae','#a99bd4'],inked('sparks',() => {
    const r = sequence(12), rows = [10,16,24,32].map((w,j) => stroke(Array.from({ length: 16 },() => `M${Math.round(r()*1600)} ${Math.round(r()*(j > 2 ? 420 : 700))}h0`).join(''),p.foam,w,.65+j*.1)).join('')
    return rows + shape('M330 800C260 520 420 330 800 330S1340 520 1270 800Z',coat('#5e8f9c','#c9dfe0')) + shape('M350 640Q180 600 150 720Q260 780 400 740ZM1250 640Q1420 600 1450 720Q1340 780 1200 740Z',coat('#46727f')) +
      eye(560,500,74,[-.06,-.3],'#e9d77e') + eye(1040,500,74,[.06,-.3],'#e9d77e') + path('M470 470Q560 400 650 470L650 450Q560 370 470 450ZM950 470Q1040 400 1130 470L1130 450Q1040 370 950 450Z',line()) + stroke('M640 660Q800 590 960 660',line(),18) +
      shape('M380 440Q400 340 500 330Q500 230 620 220Q650 90 800 80Q940 90 980 220Q1100 230 1110 330Q1210 350 1230 440Q1120 400 1040 430Q960 380 880 430Q800 370 720 420Q620 380 560 430Q470 390 380 440Z',coat('#e6e0f4','#ffffff')) +
      path('M-20 740q180 -80 330 -20q200 60 420 0t470 10t420 -10V820H-20Z',p.foam)
  }),p.foam),
  // She stirs the mud like soup, and what was at the bottom comes up.
  stir_the_silt: () => scene(['#d9cdea','#c3acd0','#a98ba8'],inked('sparks',() => {
    const swirl = (r: number) => `M${800-r} 470a${r} ${Math.round(r*.33)} 0 1 1 ${2*r-60} ${Math.round(r*.16)}`
    return path('M-20 380Q800 250 1620 380V820H-20Z','#8a6478') + shape(ring(800,480,700,262),coat('#a87c88','#6a4458')) + path(ring(800,470,620,212),'#b98e94') + [560,430,300,170].map((r,i) => stroke(swirl(r),i%2 ? '#8a6072' : '#e0bcb8',30-i*3)).join('') +
      [[330,430,66,0],[560,590,82,1],[1010,600,76,0],[1290,470,64,1],[480,350,44,1],[1180,340,40,0]].map(([x,y,r,c]) => food(x!,y!,r!,c ? p.pink : p.cream) + stroke(`M${x!-r!*1.3} ${y!+r!*.66}Q${x} ${y!+r!*1.3} ${x!+r!*1.3} ${y!+r!*.66}`,'#e0bcb8',16)).join('') +
      arm([[1360,-60],[1240,80],[1080,130],[930,220],[850,360],[790,480]],96,52,1) + stroke('M690 500Q790 560 900 490',"#e0bcb8",24)
  }),p.foam),
  // Something very large has finished, and comes down among them. They all get up to meet it.
  whale_fall: () => scene(['#6f7fb8','#4a4f8c','#241f4a'],inked('sparks',() => beams(700,1000,6) + (() => {
    const ghost = path('M-70 0L-120 -40L-106 0L-120 40ZM-74 0Q10 -70 100 0Q10 70 -74 0Z','#d2f878').replace('/>',' opacity=".8"/>') + oval(56,-8,11,11,'#1c1a3e')
    return shape('M1640 170L1480 260C1330 190 1000 110 620 160C330 190 90 300 70 420C60 520 200 590 420 600C800 620 1200 520 1470 360L1640 420Q1560 300 1640 170Z',coat('#5f6f96','#3a4470')) +
      path('M620 164C330 194 92 300 76 412Q300 440 560 390T980 250Q900 150 620 164Z','#dfe3ea',line(),10) + stroke('M130 380Q400 380 640 300T930 210M180 330Q420 320 620 260T860 180M260 280Q440 260 700 190',"#9aa6c4",12) + shape('M720 420Q700 200 800 90Q860 230 840 410Z',coat('#5f6f96','#3a4470')) +
      stroke('M300 492Q336 520 376 490',line(),16) + `<defs><g id="ghost">${ghost}</g></defs>` + [[180,690,-50,1],[420,700,-70,1.1],[660,690,-84,1.15],[900,680,-96,1.1],[1130,640,-110,1.05],[1340,560,-124,.95],[540,560,-80,.7],[1010,520,-100,.7],[300,600,-60,.7]].map(([x,y,a,k]) => `<use href="#ghost" transform="translate(${x} ${y}) rotate(${a}) scale(${k})"/>`).join('')
  })()),lilac),
  // Three open mouths and one fall, and each of them is given all of it.
  what_falls: () => scene(['#7f6bb4','#5f4d92','#3b2c66'],inked('sparks',() => {
    const beak = (skin: string, belly: string) => shape('M-190 560C-260 330 -270 130 -210 -60Q-90 40 0 210Q90 40 210 -60C270 130 260 330 190 560Z',coat(skin,belly)) + shape('M-196 -30Q-90 60 0 230Q90 60 196 -30Q150 -76 0 -70T-196 -30Z','#d8567e',10) + path('M-120 26Q-60 90 0 200Q60 90 120 26Q60 -10 0 -8T-120 26Z','#7a2348') +
      eye(-150,190,38,[0,-.2]) + eye(150,190,38,[0,-.2]) + falling(0,-40,62,230) + falling(-84,-70,40,170,p.pink) + falling(84,-80,40,170,p.pink)
    return beams(900,1100,6) + at(290,330,beak('#4f9aa0','#bfe0d0'),-7,1) + at(1310,330,beak('#e08a4a','#ffe0a8'),7,1) + at(800,300,beak('#a86ac0','#f0c8e8'),0,1.1)
  }),lilac),
  // He counts it out. The one behind the counter has been paid in all sorts of things, and bites on it first.
  paid_in_fish: () => scene(['#8f7cc4','#5d4a92','#2f2456'],inked('sparks',() => {
    const silver = (bitten: boolean): string => shape(`M96 -2C60 -44 -20 -50 -76 -8L-128 -40Q-112 0 -128 40L-76 10C-20 50 60 42 ${bitten ? '70 28Q44 20 52 -2T76 -24' : '96 -2'}Z`,coat('#c9d6e2','#f6fbff')) + stroke('M-60 0Q-10 -14 34 -2','#8ea2b8',7,.8) + (bitten ? '' : oval(62,-8,9,9,line()))
    const heap = (x: number, n: number): string => Array.from({ length: n },(_,i) => at(x+(i%2 ? 9 : -7),574-i*46,silver(false),i%2 ? 3 : -3,.98)).join('')
    return glow(820,330,760,420,'#d9c8ff',.7) + bubbles([1500,150,26],[1450,80,16],[96,170,20]) +
      animal('cleaner_shrimp','sparks',1270,330,700,0,true) + at(1010,330,silver(true),-14,1.05) +
      shape('M-40 610C200 580 620 596 860 588S1400 592 1640 606V840H-40Z',coat('#7d7396','#4d4468')) + path('M-40 610C200 580 620 596 860 588S1400 592 1640 606V650C1300 628 900 640 640 634S140 640 -40 652Z','#b9add0') + stroke('M210 700L330 722L380 790M1180 690L1300 720M760 720L700 770',line(),10,.6) +
      heap(720,2) + heap(960,3) + at(706,462,silver(false),24,1) + animal('bosun','sparks',330,330,640,4)
  }),lilac),
}
