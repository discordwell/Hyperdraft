import { animal, at, band, beams, blob, bubbles, burst, coat, edge, eye, falling, fireLight, food, freckles, glow,
  ground, inked, lilac, line, oval, p, path, ring, scene, sequence, shape, stroke, type Scenes } from './kit.ts'

/** A small crab on bare sand that looks up. */
const crab = stroke('M-120 40L-190 90M-110 66L-160 126M120 40L190 90M110 66L160 126',line(),26) + stroke('M-120 40L-190 90M-110 66L-160 126M120 40L190 90M110 66L160 126','#e2603c',12) +
  shape('M-150 10Q-150 -70 0 -74T150 10Q130 90 0 92T-150 10Z',coat('#f07a4a','#ffd2a8')) + shape('M-160 -40Q-250 -60 -236 -140Q-210 -110 -190 -104Q-196 -140 -170 -160Q-120 -110 -140 -40ZM160 -40Q250 -60 236 -140Q210 -110 190 -104Q196 -140 170 -160Q120 -110 140 -40Z','#e2603c',12) +
  stroke('M-50 -60L-58 -120M50 -60L58 -120',line(),18) + eye(-60,-140,34,[-.3,-.4]) + eye(60,-140,34,[-.3,-.4]) + stroke('M-26 30Q0 52 26 30',line(),10)

/** The sources: a piece of the sea floor each. windows.ts lays the marks of their colours in the lower right corner. */
export const places: Scenes = {
  // Black stones as big as heads, all over a pale plain, and somebody white who minds two of them.
  nodule_field: () => scene(['#33506b','#6f8fa0','#a9bdb8'],(() => {
    const r = sequence(40)
    let far = ''
    for (let i=0; i<34; i++) {
      const y = Math.round(292+(i/34)**1.6*230), k = (y-250)/270, x = Math.round(r()*1640-20)
      far += `<use href="#stone" transform="translate(${x} ${y}) scale(${(k*.42+.04).toFixed(2)} ${(k*.36+.03).toFixed(2)})"/>`
    }
    const lump = blob([[-190,40],[-180,-80],[-80,-150],[40,-140],[150,-110],[200,0],[170,100],[60,140],[-90,136]])
    return beams(700,1100,5) + ground(262,'#d8cfb4','#efe4c4') + '<defs><g id="stone">' + oval(20,120,230,50,'#a89c86',.6) + shape(lump,coat('#3a3442','#6d6478')) +
      path(ring(-70,20,26,20)+ring(60,60,30,20)+ring(90,-40,20,16)+ring(-20,-60,18,12),'#1f1b28','none').replace('/>',' opacity=".7"/>') + '</g></defs>' + far +
      '<use href="#stone" transform="translate(340 480) scale(1.42 1.24)"/><use href="#stone" transform="translate(850 490) scale(1.2 1.06)"/>' + animal('vent_octopus','blue',846,250,350,6)
  })(),'#dff2f0'),
  // The sea draws all of itself up over the reef, with everybody in it, and leaves the sand bare.
  king_tide: () => scene(['#cfeccb','#8fcfa9','#3f8f7c'],(() => {
    const wall = 'M-40 820V-40H1240C1420 -30 1530 90 1520 220C1516 300 1440 330 1390 280C1420 200 1340 150 1250 190C1060 270 960 450 940 640Q936 720 960 820Z'
    const inside = (d: string, c: string, w: number, a: number) => stroke(d,c,w,a)
    return beams(1200,900,5) + ground(610,'#f2dfae','#cfa66e') + path('M960 700Q1200 660 1640 690V820H960Z','#b98f5c').replace('/>',' opacity=".5"/>') +
      shape(wall,coat('#37a07a','#0f5a55'),18) +
      inside('M150 -20C130 260 130 520 170 800M420 -20C380 220 370 520 420 800M690 -20C620 200 600 520 660 800M960 -20C830 160 760 420 800 800','#7fdcae',34,.5) +
      inside('M280 -20C250 260 250 540 290 800M560 -20C500 220 480 540 530 800M830 -20C730 180 680 480 720 800','#0d5f58',22,.4) +
      shape('M1240 -40C1420 -30 1530 90 1520 220C1516 300 1440 330 1390 280C1420 200 1340 150 1250 190C1300 90 1200 10 1060 -40Z',p.foam,18) +
      path(ring(1440,360,34)+ring(1340,340,24)+ring(1500,400,20)+ring(1290,250,20)+ring(1560,320,26),p.foam,line(),9) +
      animal('leatherback','blue',330,260,430,-12) + animal('orange_roughy','blue',690,420,300,-24) + animal('whisk','blue',300,590,330,-6) + animal('bristlemouth','blue',920,170,250,-34) +
      at(1270,690,crab,0,1)
  })()),
  // Mothers on their eggs, planted in rows like cabbages.
  octopus_garden: () => scene(['#4f9a72','#2f7357','#1f5243'],(() => {
    const curl = (a: number, k: number, back: string) => at(0,40,shape(band([[0,0],[0,-120],[10,-210],[70,-250],[120,-200],[100,-150],[66,-160]],50,14),coat(back,'#f2dbe8'),12) +
      path([[-26,-60,13],[-24,-105,12],[-20,-150,11],[-8,-194,10]].map(([x,y,r]) => ring(x!,y!,r!)).join(''),p.foam),a,k)
    const head = shape('M-128 60C-190 -80 -100 -190 0 -190S190 -80 128 60Q0 130 -128 60Z',coat('#c59ad0','#f0d6ea')) +
      freckles([[-60,-110],[10,-140],[70,-100],[-90,-50],[96,-40]],20,'#7a4a8c',.5) + stroke('M-84 6Q-56 34 -24 8M30 8Q58 34 88 6',line(),14)
    const half = curl(-104,.96,'#c79cd2') + curl(-66,1,'#b98cc6') + curl(-30,1,'#c79cd2')
    const plant = `<g id="half">${half}</g><use href="#half" transform="scale(-1 1)"/>` + head
    const row = (y: number, k: number, xs: readonly number[]) => xs.map(x => `<use href="#mother" transform="translate(${x} ${y}) scale(${k})"/>`).join('')
    return beams(800,1200,7) + glow(800,330,900,380,'#cfef8c') + ground(330,'#4a7a52','#1d4a3a') + `<defs><g id="mother">${plant}</g></defs>` +
      row(290,.5,[170,430,690,950,1210,1470]) + ground(420,'#54845a','#1d4a3a','bank') + row(500,1.02,[330,800,1270])
  })()),
  // Here the shelf stops. Two crumbs find that out.
  drop_off: () => scene(['#8a7ac0','#4a3c7c','#170f2e'],inked('sparks',() => beams(400,700,5) + at(0,56,path('M700 300Q1000 380 1640 330V820H700Z','#1a1236').replace('/>',' opacity=".55"/>') +
    shape('M-40 330Q300 300 760 326Q850 340 800 400L720 440L760 540L650 620L690 720L600 840H-40Z',coat('#7a6aa0','#3a2d5c')) + path('M-40 330Q300 300 760 326Q820 336 806 362Q400 350 -40 392Z','#d9cfee') + stroke('M120 480L300 500L330 620M430 450L560 480L540 640M60 640L180 700',line(),12,.5) +
    animal('eelpout','sparks',330,220,620,2) + food(790,250,82) + falling(1050,480,96,330,p.pink) + stroke('M900 210Q960 220 990 270',p.foam,16,.8))),lilac),
  // Two warm holes in the cold, and those who live on them.
  hot_seep: () => scene(['#3d5560','#5b6f74','#7d7f7c'],inked('bottom',() => ground(250,'#6f6a72','#3f3a48') + [[430,470,360,150],[1090,400,300,120]].map(([x,y,a,b]) => glow(x!,y!-60,a!*1.5,b!*2.6,'#ffd23a',.9) + shape(ring(x!,y!,a!+44,b!+34),coat('#8a8088','#565062')) + shape(ring(x!,y!,a!,b!),'#ff9d2e') + path(ring(x!,y!+14,a!*.86,b!*.78),'#ffdf4f') + path(ring(x!-20,y!+26,a!*.5,b!*.42),'#fff6b8')).join('') +
    stroke('M250 400q50 -70 0 -140t0 -140t0 -140M430 380q60 -80 0 -160t0 -160t0 -100M610 400q50 -70 0 -140t0 -140t0 -140M960 340q50 -70 0 -140t0 -140t0 -100M1100 330q50 -80 0 -150t0 -150t0 -60M1230 340q50 -70 0 -140t0 -140t0 -100','#ffe98a',22,.75) +
    animal('tube_worms','bottom',770,330,440) + bubbles([360,470,40],[500,500,28],[1050,400,34],[1160,420,24])),fireLight),
  // Shells shut and shoulder to shoulder. One of them looks out.
  mussel_bed: () => scene(['#4f6f74','#8fa08e','#e6c25a'],inked('bottom',() => {
    const shell = (tint: string) => shape('M-20 -330C130 -310 180 -60 130 190Q100 300 0 310Q-130 290 -140 120C-160 -80 -120 -320 -20 -330Z',coat(tint,'#8fa3d8')) + stroke('M-30 -270C-100 -130 -110 80 -60 240M10 -270C70 -120 80 90 40 250',"#a9b8e6",12,.55)
    return glow(800,420,980,430,'#ffe98a') + [[90,470,-12,.96],[1520,460,12,.96],[330,420,-7,1.06],[1270,420,7,1.06],[1080,390,3,1.1]].map(([x,y,a,k],i) => at(x!,y!,shell(i%2 ? '#33406b' : '#3d3560'),a,k)).join('') +
      at(640,390,shape('M-20 -330C190 -330 290 -60 200 200Q140 310 0 310Q-130 290 -140 120C-160 -80 -120 -320 -20 -330Z',coat('#ff9a4a','#ffd8a0')) + eye(128,-60,52,[.12,0]) + shell('#33406b').replace('<path','<path transform="translate(-30 0) scale(.8 1)"') ,-3,1.14) +
      ground(690,'#6d6478','#3f374c') + stroke('M200 700l-40 60M330 700l10 70M640 700l-50 60M690 700l30 70M1040 700l-20 60M1280 700l40 60','#ffc23a',10,.8)
  }),fireLight),
  // Pretty, shallow, warm. Do not put your nose in it.
  warm_shallows: () => scene(['#fff0a0','#ffd86a','#8fcf8a'],(() => {
    const lobe = (n: number, r0: number, r1: number, c: string, w: number, turn: number) => Array.from({ length: n },(_,i) => { const a = -Math.PI*(i+.5)/n+turn, x = Math.round(Math.cos(a)*r1*1.25), y = Math.round(Math.sin(a)*r1); return [`M${Math.round(Math.cos(a)*r0)} ${Math.round(Math.sin(a)*r0*.5)}Q${Math.round(Math.cos(a)*r1*.9)} ${Math.round(Math.sin(a)*r1*.4)} ${x} ${y}`,`M${x} ${y}h0`] as const }).reduce((s,[l,t]) => [s[0]+l,s[1]+t],['','']).map((d,k) => k ? stroke(d,line(),w*2.2+20) + stroke(d,'#ff7a5a',w*2.2) + stroke(d,'#ffd8b0',w*.8) : stroke(d,line(),w+22) + stroke(d,c,w)).join('')
    const crown = shape('M-150 20Q-120 170 -170 320H170Q120 170 150 20Z',coat('#e0704a','#ffb07a')) + lobe(11,110,330,'#7fcf6a',34,0) + lobe(8,80,220,'#b8e05a',38,0) + shape(ring(0,20,170,56),coat('#ffb07a','#ff7a5a')) + oval(0,22,60,18,'#7a2f3c')
    return stroke('M-20 70q90 60 180 0t180 0t180 0t180 0t180 0t180 0t180 0t180 0t180 0M-90 150q90 50 180 0t180 0t180 0t180 0t180 0t180 0t180 0t180 0t180 0',p.foam,14,.8) + ground(640,'#e9c878','#a88f5a') + '<g id="crown" transform="translate(620 430)">' + crown + '</g><use href="#crown" transform="translate(983 319) scale(.56)"/><use href="#crown" transform="translate(-170 375) scale(.5)"/>' +
      animal('kit_deserter','blue',1220,250,440,28,true) + shape(burst(1000,240,9,90,42,.2),'#ff5a4a',9)
  })(),p.foam),
  // A jelly from above: a disc of light with a ring round it.
  source_glow: () => scene(['#2f7f5f','#1f5f4a','#123f36'],glow(800,400,820,440,'#b8e05a') + stroke(Array.from({ length: 28 },(_,i) => { const a = i*Math.PI/14, c = Math.cos(a), s = Math.sin(a); return `M${Math.round(800+310*c)} ${Math.round(400+300*s)}Q${Math.round(800+380*Math.cos(a+.1))} ${Math.round(400+350*Math.sin(a+.1))} ${Math.round(800+430*c)} ${Math.round(400+390*s)}` }).join(''),'#e8f7b8',12,.8) +
    shape(ring(800,400,320,310),coat('#6fae3a','#cfef8c')) + path(ring(800,400,262,252),'none','#e8f7b8',34) + path(ring(800,400,196,188),'#3f7f3a') + [0,1,2,3].map(i => { const a = i*Math.PI/2+.78; return path(ring(Math.round(800+88*Math.cos(a)),Math.round(400+84*Math.sin(a)),70,66),'none','#f3ffb8',26) }).join('') + oval(800,400,54,52,p.foam) + oval(690,240,70,34,p.foam,.6)),
  // It never stops coming down.
  source_drift: () => scene(['#8a78c4','#5b4a92','#33265c'],inked('sparks',() => beams(1000,1300,6) + ([[430,400,150,330],[1010,330,190,420],[690,610,96,230],[1330,560,84,220],[160,650,64,170],[1370,190,52,150],[720,170,60,160],[250,180,44,120]] as const).map(([x,y,r,t]) =>
    path(`M${Math.round(x-r*.86)} ${Math.round(y-r*.42)}Q${Math.round(x+t*.2)} ${Math.round(y-t*.7)} ${Math.round(x+t*.62)} ${y-t}Q${Math.round(x+t*.5)} ${Math.round(y-t*.4)} ${Math.round(x+r*.72)} ${Math.round(y+r*.62)}Z`,'#ddd3f1').replace('/>',' opacity=".55"/>') + shape(ring(x,y,r),coat('#c9b9ee','#f3ecff')) + oval(x-r*.34,y-r*.38,r*.26,r*.18,p.foam)).join('')),lilac),
  // A chimney, and two long breaths over it.
  source_heat: () => scene(['#5a4a5e','#94685a','#e6b04a'],inked('bottom',() => glow(800,480,760,430,'#ffdf4f') + shape('M330 830C480 720 600 600 640 430H960C1000 600 1120 720 1270 830Z',coat('#6d6478','#3f374c')) + shape(ring(800,430,164,46),'#ff9d2e') + oval(800,440,112,26,'#fff6b8') +
    stroke('M690 520L620 720M800 520V760M910 520L980 720','#ff9d2e',18) + ['M360 270Q500 180 640 260T920 260T1240 230','M480 120Q600 50 720 110T960 110T1160 80'].map(d => stroke(d,line(),84) + stroke(d,'#ffe04d',56) + stroke(d,'#fff6b8',18)).join('') + bubbles([560,390,30],[1050,370,36],[1110,460,22],[500,480,20])),fireLight),
  // Ribs as high as a church, with three lamps in it.
  whale_ribs: () => scene(['#1f4560','#3f7f8f','#d8e4c0'],glow(800,520,760,420,'#f8fad8') + ground(640,'#c9bd9c','#7d7466') + (() => {
    const pair = (k: number, c: string, belly: string) => {
      const side = shape(band([[250,130],[430,40],[560,-120],[590,-320],[510,-500],[330,-610],[110,-650]],60,26),coat(c,belly),Math.round(edge/k))
      return at(800,680,side + `<g transform="scale(-1 1)">${side}</g>` + shape('M-110 -700Q0 -740 110 -700L80 -600Q0 -570 -80 -600Z',coat(c,belly),Math.round(edge/k)),0,k)
    }
    const lamp = (x: number, y: number, c: string) => glow(x,y,190,180,c) + shape(ring(x,y,66),coat(c,'#fcfff5')) + oval(x-20,y-24,18,12,p.foam)
    return pair(.5,'#9fb8b0','#7f9a98') + pair(.72,'#c9d0b8','#94a89c') + lamp(620,430,'#c8f25a') + lamp(800,370,'#cdbcf5') + lamp(980,430,'#ffd23a') + pair(1.02,p.cream,'#b8a690')
  })(),'#dff2f0'),
  // The last of the reef, and one more behind every fan.
  reef_edge: () => scene(['#8fd6a4','#4fa583','#1d5f56'],beams(1000,900,7) + glow(560,240,760,320,'#e8f7b8',.7) + (() => {
    const fan = (x: number, y: number, k: number, c: string, a: number) => at(x,y,stroke('M0 0V-300M0 -60Q-120 -110 -170 -240M0 -60Q120 -110 170 -240M0 -120Q-60 -190 -80 -300M0 -120Q60 -190 80 -300M-90 -130Q-190 -150 -240 -190M90 -130Q190 -150 240 -190',line(),46) + stroke('M0 0V-300M0 -60Q-120 -110 -170 -240M0 -60Q120 -110 170 -240M0 -120Q-60 -190 -80 -300M0 -120Q60 -190 80 -300M-90 -130Q-190 -150 -240 -190M90 -130Q190 -150 240 -190',c,24),a,k)
    const brain = (x: number, y: number, r: number, c: string, b: string) => shape(`M${x-r} ${y+r*.7}C${x-r*1.2} ${y-r*.8} ${x+r*1.2} ${y-r*.8} ${x+r} ${y+r*.7}Z`,coat(c,b)) + stroke(`M${x-r*.7} ${y+r*.4}q${r*.1} ${-r*.5} ${r*.3} ${-r*.2}t${r*.3} ${-r*.2}t${r*.3} ${r*.1}t${r*.3} ${r*.2}`,line(),10,.45)
    return shape('M-40 520Q300 400 760 450Q960 470 900 560L800 620Q880 660 780 730L700 840H-40Z',coat('#3f6f5a','#1d4a3a')) + fan(170,520,1.05,'#ff8a9a',-8) + fan(690,480,.95,'#f2a03a',12) + brain(420,430,190,'#9cc83c','#e8f7b8') + brain(80,600,150,'#e0a0c4','#ffe0ea') + brain(700,560,130,'#e0a0c4','#ffe0ea') + animal('fry','blue',1130,330,560,-12) + bubbles([1440,240,30],[1500,160,20],[900,190,24])
  })()),
  // What the light looks like to those under it, and who is on the way up.
  dim_water: () => scene(['#3a6a6a','#33466a','#2a2350'],glow(800,360,900,420,'#cfef8c',.85) + glow(800,330,430,220,p.foam,.8) + stroke('M260 330Q520 90 800 90T1340 330M150 480Q180 400 240 350M1450 480Q1420 400 1360 350','#e8f7b8',14,.4) +
    shape('M800 90Q850 180 930 220Q1130 270 1260 430Q1080 420 960 520Q880 570 830 580L812 830H788L770 580Q720 570 640 520Q520 420 340 430Q470 270 670 220Q750 180 800 90Z','#1f2f4a',0) + path('M720 330Q800 280 880 330M700 400Q800 350 900 400','none','#3f5f6f',12) + oval(752,220,12,12,'#d2f878') + oval(848,220,12,12,'#d2f878') +
    stroke('M480 400h0M560 420h0M640 460h0M1120 400h0M1040 420h0M960 460h0','#d2f878',18),'#cfef8c'),
  // The mud is warm and very soft, and it has hold of one of them.
  warm_silt: () => scene(['#7a6aa0','#b58aa8','#f0c07a'],inked('sparks',() => {
    const wave = (y: number, c: string) => shape(`M-40 ${y}q140 -80 290 0t290 0t290 0t290 0t290 0t290 0V840H-40Z`,c,10)
    return glow(800,420,900,360,'#ffe98a',.8) + wave(330,'#c9a0b8') + wave(430,'#d8a894') + at(770,420,animal('coffinfish','sparks',0,0,700),-20) + wave(510,'#e0b07a') + wave(610,'#c98a6a') + wave(700,'#9a6470') + bubbles([1090,470,36],[1150,390,22],[480,470,30],[430,390,18],[1290,560,26]) + stroke('M1080 170L1130 110M1010 120L1030 50M560 130L520 70',p.foam,16)
  }),fireLight),
}
