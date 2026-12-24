import { animal, arm, at, band, beams, blob, bubbles, coat, cord, edge, eye, falling, food, freckles, glow, ground,
  inked, lilac, line, oval, p, path, ring, scene, sequence, shape, stroke, swimmer, type At, type Scenes } from './kit.ts'

/** The bare back half of a fish that swims to the right, with `n` pairs of ribs, its spine as far as `to`. */
function spine(n: number, to: number) {
  const d = ([[-92,34],[-54,52],[-14,60]] as const).slice(0,n).map(([x,h]) => `M${x} 0Q${x+26} ${-h*.7} ${x-6} ${-h}M${x} 0Q${x+26} ${h*.7} ${x-6} ${h}`).join('') + `M-128 0H${to}`
  return stroke(d,line(),38) + shape('M-122 0L-182 -52Q-164 0 -182 52Z',p.cream,11) + stroke(d,p.cream,16)
}
/** A fish of nothing but bones, as large as `swimmer`, a light in its eye. */
const bones = () => spine(3,40) + shape('M24 -52C74 -78 142 -56 164 -12Q172 2 158 12L104 18L130 34Q96 62 52 56Q20 48 18 0Q18 -36 24 -52Z',coat(p.cream,'#cbb3c4'),11) + oval(84,-16,28,28,line()) + oval(88,-16,13,13,p.leaf)
/** One that has its flesh again as far as the gills. */
const risen = (skin: string, belly: string) => spine(2,0) + shape('M-22 -76L-2 -50L-26 -24L0 0L-26 28L-4 50L-18 74C20 84 66 74 100 58Q160 34 168 4Q164 -28 104 -62C66 -82 20 -88 -22 -76Z',coat(skin,belly),11) +
  stroke('M44 -40Q22 0 44 42',line(),9,.7) + eye(92,-16,27,[.1,-.1]) + stroke('M160 18Q136 30 118 24',line(),9)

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
  // Food comes down like snow and lies in drifts, and somebody has only to open his mouth.
  marine_snow: () => scene(['#3f3a7d','#6a5da6','#a99bd4'],inked('sparks',() => {
    const r = sequence(5)
    const flakes = [[170,200,50],[350,110,40],[390,330,54],[590,180,50],[1010,190,50],[1240,120,42],[1220,330,54],[1450,220,52],[120,460,40],[1500,480,42]] as const
    const drift = Array.from({ length: 13 },(_,i) => food(Math.round(131*i+15+30*r()),Math.round(770+40*r()),Math.round(54+24*r()),i%3 ? p.cream : p.pink)).join('')
    return flakes.map(([x,y,w],i) => falling(x,y,w,w*2.6,i%3 === 1 ? p.pink : p.cream)).join('') + shape('M300 850C260 490 460 350 800 350S1340 490 1300 850Z',coat('#5e8f9c','#c9dfe0')) +
      eye(440,490,70,[.12,-.4],'#e9d77e') + eye(1160,490,70,[-.12,-.4],'#e9d77e') + shape('M540 490C580 370 1020 370 1060 490C1060 630 950 690 800 690S540 630 540 490Z','#7a2348',16) +
      shape('M640 570C640 490 960 490 960 570C960 720 900 760 800 760S640 720 640 570Z','#e8799a',13) + stroke('M800 590V680','#b84d72',12) + food(738,560,48,p.pink) + food(858,554,52) + falling(800,235,82,200) + drift
  }),p.foam),
  // She stirs the mud like soup, and what was at the bottom comes up.
  stir_the_silt: () => scene(['#d9cdea','#c3acd0','#a98ba8'],inked('sparks',() => {
    const swirl = (r: number) => `M${800-r} 470a${r} ${Math.round(r*.33)} 0 1 1 ${2*r-60} ${Math.round(r*.16)}`
    return path('M-20 380Q800 250 1620 380V820H-20Z','#8a6478') + shape(ring(800,480,700,262),coat('#a87c88','#6a4458')) + path(ring(800,470,620,212),'#b98e94') + [560,430,300,170].map((r,i) => stroke(swirl(r),i%2 ? '#8a6072' : '#e0bcb8',30-i*3)).join('') +
      [[330,430,66,0],[560,590,82,1],[1010,600,76,0],[1290,470,64,1],[480,350,44,1],[1180,340,40,0]].map(([x,y,r,c]) => food(x!,y!,r!,c ? p.pink : p.cream) + stroke(`M${x!-r!*1.3} ${y!+r!*.66}Q${x} ${y!+r!*1.3} ${x!+r!*1.3} ${y!+r!*.66}`,'#e0bcb8',16)).join('') +
      arm([[1360,-60],[1240,80],[1080,130],[930,220],[850,360],[790,480]],96,52,1) + stroke('M690 500Q790 560 900 490',"#e0bcb8",24)
  }),p.foam),
  // The dead swim up out of the dark, and the nearer the light, the more of each is there again. The middle row tells it by itself,
  // from left to right: the words of this card leave its picture no more than that.
  whale_fall: () => scene(['#a9b8e6','#565aa0','#171332'],inked('sparks',() => glow(1250,60,860,560,'#f7ffc8') + beams(1200,900,6) + `<defs><g id="dead">${bones()}</g></defs>` +
    ([[150,440,-34,.95],[470,420,-38,1.05],[560,140,-44,.7],[250,170,-40,.6],[330,690,-40,1],[680,700,-46,1],[1010,690,-50,.95],[1330,700,-54,.85],[60,720,-36,.8]] as const)
      .map(([x,y,a,k]) => `<use href="#dead" transform="translate(${x} ${y}) rotate(${a}) scale(${k})"/>`).join('') +
    at(815,405,risen('#3f9aa6','#c9ecd8'),-42,1.2) + at(850,110,risen('#c46ab0','#f6cfe6'),-48,.75) + at(1170,390,swimmer('#e0713f','#ffd9a0','#b0444a'),-44,1.1) + at(1470,350,swimmer('#c46ab0','#f6cfe6','#8a3f7c'),-46,.9) + at(1180,90,swimmer('#3f9aa6','#c9ecd8','#26647a'),-50,.62)),lilac),
  // Three open mouths and one fall, and each of them is given all of it.
  what_falls: () => scene(['#7f6bb4','#5f4d92','#3b2c66'],inked('sparks',() => {
    const beak = (skin: string, belly: string) => shape('M-190 560C-260 330 -270 130 -210 -60Q-90 40 0 210Q90 40 210 -60C270 130 260 330 190 560Z',coat(skin,belly)) + shape('M-196 -30Q-90 60 0 230Q90 60 196 -30Q150 -76 0 -70T-196 -30Z','#d8567e',10) + path('M-120 26Q-60 90 0 200Q60 90 120 26Q60 -10 0 -8T-120 26Z','#7a2348') +
      eye(-150,190,38,[0,-.2]) + eye(150,190,38,[0,-.2]) + falling(0,-40,62,230) + falling(-84,-70,40,170,p.pink) + falling(84,-80,40,170,p.pink)
    return beams(900,1100,6) + at(290,330,beak('#4f9aa0','#bfe0d0'),-7,1) + at(1310,330,beak('#e08a4a','#ffe0a8'),7,1) + at(800,300,beak('#a86ac0','#f0c8e8'),0,1.1)
  }),lilac),
}
