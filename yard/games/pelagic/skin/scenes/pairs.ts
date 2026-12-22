import { along, animal, at, beams, blob, bubbles, coat, eye, falling, fireLight, food, glow, ground, inked, lilac,
  line, oval, p, path, ring, scene, sequence, shadow, shape, stroke, type At, type Scenes } from './kit.ts'

/** The tricks of two colours. */
const dusk = ['#43325f','#6d4d78','#b98a8e'], vents = '#ffe98a'

/** A long bone, 1000 from knob to knob. */
const bone = 'M-400 -74C-430 -170 -560 -160 -552 -62C-640 -30 -620 90 -530 74C-510 160 -410 140 -396 66H0V-74Z'

function risen() {
  const spine: readonly At[] = [[250,830],[290,560],[430,300],[690,190],[930,250],[1060,350]]
  const points = along(spine,7)
  let ribs = '', knots = ''
  for (const [i,s] of points.entries()) {
    if (i < 8 || i > 31) continue
    knots += oval(s.x,s.y,21,21,p.cream)
    if (i%2) continue
    const far = 300*Math.sin(Math.PI*(i-3)/33)
    const x = Math.round(s.x+s.u*far), y = Math.round(s.y+s.v*far)
    ribs += `M${Math.round(s.x)} ${Math.round(s.y)}Q${Math.round(x+s.v*110)} ${Math.round(y-s.u*110-90)} ${x} ${y}`
  }
  const d = `M250 830${points.map(s => `L${Math.round(s.x)} ${Math.round(s.y)}`).join('')}`
  const skull = shape('M-210 -60C-190 -190 0 -230 120 -150L390 -40Q410 10 360 26L60 40L-60 120Q-190 100 -210 -60Z',coat(p.cream,'#d6bfb0')) +
    at(-30,78,shape('M-110 -20Q-70 70 40 70L330 128Q380 130 370 92L70 8Z',coat(p.cream,'#c9a99f')),7) +
    path('M80 34L104 88L132 32ZM160 28L184 84L212 22ZM246 20L268 72L292 14ZM330 14L346 60L366 8Z',p.foam,line(),7) +
    oval(-10,-70,76,70,line()) + glow(-10,-70,130,120,'#ffd84a') + oval(-4,-66,26,26,p.foam)
  return stroke(ribs,line(),44) + stroke(d,line(),58) + stroke(ribs,p.cream,20) + stroke(d,'#d9c7b8',26) + knots + at(1110,330,skull,8,1.06)
}

export const pairs: Scenes = {
  // A skeleton stands up out of the mud, with a light in its eye.
  the_bones_rise: () => scene(dusk,inked('sparks',() => beams(900,900,5) + glow(860,760,900,360,vents) + risen() +
    ground(655,'#6d4760','#3c2a48') + shape(blob([[60,690],[130,600],[260,560],[380,590],[500,680],[520,800],[40,800]]),'#6d4760') +
    path(ring(470,470,26)+ring(560,560,18)+ring(350,330,16)+ring(760,520,20)+ring(1010,590,24)+ring(930,480,14),'#6d4760',line(),8)),lilac),
  // They walk off the edge one behind the other, down into the fire.
  down_they_go: () => scene(['#3b2d58','#5b3f6d','#e0a24f'],inked('sparks',() => {
    const one = animal('sea_cucumber','sparks',0,0,300)
    const more = (x: number, y: number, a: number, k = 1) => `<use href="#pig" transform="translate(${x} ${y}) rotate(${a}) scale(${k})"/>`
    return beams(600,900,5) + glow(1240,760,620,520,vents) + `<defs><g id="pig">${one}</g></defs>` +
      shape('M-30 352Q240 330 610 348Q660 400 600 440L560 560L470 600L430 830H-30Z',coat('#5a4468','#3a2c4e')) + path('M0 366Q300 346 590 360L560 396Q300 380 0 396Z',p.lilac,'none') +
      more(130,250,0,.94) + more(450,242,4,.98) + more(795,262,38) + more(1040,420,78) + more(1190,606,112,.94) +
      stroke('M880 90L960 170M1080 190L1130 280M1290 390L1310 480',p.foam,14,.6)
  }),lilac),
  // A claw cuts a long bone open along its length, and what was inside it glows.
  carve_the_marrow: () => scene(['#5a3a5c','#a5607a','#6d4268'],inked('sparks',() => {
    const whole = shape('M-380 -100C-410 -230 -570 -220 -570 -92C-680 -60 -660 110 -548 98C-520 210 -400 190 -376 96H376C400 190 520 210 548 98C660 110 680 -60 570 -92C570 -220 410 -230 380 -100Z',coat(p.cream,'#cfa9ae'))
    const slot = blob([[-420,-20],[-330,-58],[-120,-44],[60,-62],[300,-50],[420,-10],[340,44],[90,52],[-140,40],[-340,50]])
    const claw = shape('M-60 -420C-190 -330 -190 -140 -70 -60L-20 40L20 -70Q-40 -140 -10 -230Q60 -170 30 -50L90 10C190 -110 190 -330 90 -420Z',coat('#cf3a45','#ff9a7a')) +
      path(ring(-90,-250,14)+ring(-96,-180,11)+ring(100,-260,14)+ring(112,-190,11),'#ffb09a')
    return glow(780,420,860,470,'#ff9a4a') + at(780,440,whole + shape(slot,coat('#ff9d2e','#ffe98a')) + path(blob([[-330,-20],[-120,-22],[60,-36],[260,-26],[120,4],[-160,2]]),'#ffe98a') +
      stroke('M-540 -120Q-500 -160 -450 -120',p.foam,20,.9),-9) +
      at(900,410,claw,16,1.02) + falling(690,640,44,120,'#ffb52e') + falling(560,690,34,100,'#ffb52e')
  })),
  // Three lamps on one crumb, and it catches fire.
  hot_light: () => scene(['#2f3d24','#5c5f26','#8f7a2c'],(() => {
    const lamps = [[300,170,16],[220,420,0],[330,660,-15]] as const
    const ray = (x: number, y: number) => path(`M${x} ${y-14}L1230 300L1230 530L${x} ${y+14}Z`,'#fff3a0').replace('/>',' opacity=".5"/>')
    return glow(1230,415,560,480,'#ffd23a') + ray(420,226) + ray(360,436) + ray(440,646) + `<defs><g id="lamp">${animal('flashlight_fish','blue',0,0,400)}</g></defs>` +
      lamps.map(([x,y,a]) => `<use href="#lamp" transform="translate(${x} ${y}) rotate(${a})"/>`).join('') +
      shape('M1230 690C1040 690 1000 520 1060 400Q1090 460 1130 450Q1080 260 1220 80Q1230 210 1320 250Q1350 220 1340 170Q1480 330 1450 500C1440 620 1360 690 1230 690Z',coat('#ff8a1e','#ffcf3a')) +
      path('M1236 660C1120 660 1090 560 1130 480Q1170 520 1200 500Q1180 370 1250 270Q1270 370 1340 400Q1390 480 1370 550C1350 630 1300 660 1236 660Z','#fff08a') + food(1240,560,76)
  })()),
  // The sounder says there is a floor here. The floor looks up.
  false_bottom: () => scene(['#5fa392','#3f6f82','#2c3560'],(() => {
    const one = shape('M-130 110C-130 -60 -80 -120 0 -120S130 -60 130 110Z',coat('#3c4a78','#7a6fb0'),12) + eye(-50,-34,34,[.06,-.16],'#cfef5a') + eye(50,-34,34,[.06,-.16],'#cfef5a') +
      stroke('M-34 40Q0 22 34 40',line(),10) + path(ring(-80,54,9)+ring(-40,80,9)+ring(0,88,9)+ring(40,80,9)+ring(80,54,9),'#d8f27a')
    let rows = ''
    for (let j=0; j<4; j++) for (let i=-1; i<9; i++) {
      const k = .74+j*.2, x = 800+(i-3.5+(j%2)*.5)*196*k, y = 330+j*132+((x-800)/800)**2*110
      rows += `<use href="#sleeper" transform="translate(${Math.round(x)} ${Math.round(y)}) scale(${k.toFixed(2)})"/>`
    }
    return beams(900,1100,7) + shadow('blue_shark','blue',900,120,620,'#234e52',-6) + glow(800,420,980,330,'#cfef8c',.7) + `<defs><g id="sleeper">${one}</g></defs>` + rows
  })()),
  // Three stings in the nose, and the jaw has gone to sleep.
  numb: () => scene(['#e9f0a0','#bfd873','#7fae5a'],glow(420,400,560,420,'#fbffd8') + shape('M1660 20C1320 -10 940 60 700 200C560 280 500 360 560 420Q640 470 800 470L1010 500Q940 610 1000 700Q1130 790 1290 730L1660 790Z',coat('#5f7391','#c3d0d6')) +
    shape('M810 474Q900 470 1010 500Q940 610 1000 700Q880 730 830 640Q790 560 810 474Z','#7a2f4c') + shape('M850 540Q760 600 780 700Q800 780 880 760Q950 730 930 600Z',coat('#e87a9a','#ffb3c4')) + path('M640 446L664 506L700 460ZM720 462L748 526L782 470Z',p.foam,line(),9) +
    oval(1130,250,104,104,line()) + oval(1130,250,90,90,p.foam) + stroke('M1130 250q24 -14 24 16t-46 14t-20 -66t88 -4t10 92',line(),13) + shape('M1020 220Q1130 90 1240 220Q1130 170 1020 220Z',coat('#5f7391'),12) + stroke('M1420 330Q1380 450 1420 570M1500 320Q1460 450 1500 590',line(),18,.6) +
    [[720,180,-142],[610,250,-160],[590,360,170]].map(([x,y,a]) => at(x!,y!,shape('M-30 0L30 -26L210 -8Q240 0 210 8L30 26Z',coat('#ffc93a','#fff3a0'),12) + oval(232,0,46,46,line()) + oval(232,0,34,34,'#d2f878'),a!)).join('') +
    stroke('M250 520q40 -40 80 0t80 0t80 0M180 620q40 -40 80 0t80 0t80 0',line(),16,.55)),
  // Every loss is laid on the table.
  the_feast: () => scene(['#5b2f4f','#a4525a','#e09a5a'],inked('sparks',() => {
    const ribs = (c: string, w: number) => stroke('M580 270Q540 390 590 520M690 246Q650 390 700 534M800 236Q770 390 810 540M910 240Q890 390 920 534M1020 262Q1010 390 1020 512',c,w)
    return glow(800,330,860,420,'#ffdf9a') + shape('M-40 560Q800 500 1640 560V840H-40Z',coat('#7a4a68','#4a2a4e')) + oval(800,560,620,84,line()) + oval(800,550,606,74,p.cream) + oval(800,548,520,54,'#d8c3b4') +
    shape('M400 470C420 270 620 190 860 210C1060 220 1200 320 1210 460Q1180 560 800 560T400 470Z',coat('#d8574a','#ffb08a')) + shape('M1190 420L1330 290Q1350 400 1320 440Q1370 500 1310 580L1190 490Z',coat('#d8574a','#ffb08a')) +
    shape('M500 330Q640 250 860 262Q1040 270 1110 360Q1130 470 1010 500Q800 540 600 510Q470 470 500 330Z','#5a1f34',10) + ribs(line(),42) + ribs(p.cream,20) + stroke('M470 384Q780 330 1190 410',line(),38) + stroke('M470 384Q780 330 1190 410',p.cream,16) +
    animal('fangtooth','sparks',220,330,560,8) + `<defs><g id="guest">${animal('slime_eel','sparks',0,0,620)}</g></defs><use href="#guest" transform="translate(1290 190) rotate(18) scale(-1 1)"/><use href="#guest" transform="translate(1330 620) rotate(-14) scale(-1 1)"/><use href="#guest" transform="translate(590 90) rotate(34) scale(.8)"/>`
  }),fireLight),
  // At night the whole sea goes up.
  night_rise: () => {
    const r = sequence(31), fish = Array.from({ length: 72 },(_,i) => {
      const t = i/72, side = i%3-1, y = 850-t*600, w = 1-t
      const x = 800+side*(600*w**.8+30)+(r()-.5)*(230*w+110)+90*Math.sin(t*7+side)*w, k = .34+.62*w*(.6+.6*r())
      return `<use href="#up" transform="translate(${Math.round(x)} ${Math.round(y)}) rotate(${Math.round(-90-side*46*w+(r()-.5)*24)}) scale(${k.toFixed(2)})"/>`
    }).join('')
    return scene(['#2b4a9a','#1d2f70','#0f1840'],glow(800,330,720,420,'#cfe3ff',.8) + oval(800,330,214,214,'#fbf6d0') + oval(730,270,40,32,'#e4dcae') + oval(870,360,56,46,'#e4dcae') + oval(780,430,30,24,'#e4dcae') +
      stroke('M-20 90q100 -50 200 0t200 0t200 0t200 0t200 0t200 0t200 0t240 0',"#a9c8ff",20,.6) + `<defs><g id="up">${path('M-74 0L-116 -34L-104 0L-116 34ZM-80 0Q0 -58 84 0Q0 58 -80 0Z','#0b1230',"#7fb0ff",7) + oval(48,-9,10,10,'#d8f27a') + stroke('M-40 20h0M-10 26h0M20 24h0','#d8f27a',13)}</g></defs>` + fish,'#bcd4ff')
  },
  // The cold water comes up and brings them all with it.
  upwelling: () => scene(['#54488a','#3f7f8f','#8fd8b8'],inked('sparks',() => {
    const jet = (x: number, y: number, k: number) => path(`M${x-150*k} 830Q${x-70*k} ${y+260} ${x-120*k} ${y+90}Q${x} ${y} ${x+120*k} ${y+90}Q${x+70*k} ${y+260} ${x+150*k} 830Z`,'#dff8ee') + stroke(`M${x-30*k} ${y+120}V800M${x+40*k} ${y+140}V800`,'#8fd8c4',18) +
      [[-120,96,60],[120,96,60],[-52,66,70],[52,66,70]].map(([u,v,r]) => oval(x+u!*k,y+v!*k,r!*k,r!*k*.8,p.foam)).join('')
    return beams(900,1200,6) + animal('whisk','sparks',290,350,480,-14) + animal('hatchetfish','sparks',800,240,430,10) + animal('flashlight_fish','sparks',1310,320,470,-12) + jet(290,400,1.1) + jet(1310,370,1.1) + jet(800,320,1.35) + bubbles([540,420,34],[590,300,22],[1050,430,34],[1010,560,24],[100,480,26],[1510,460,28])
  }),'#d2f878'),
}
