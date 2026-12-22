import { along, animal, at, beams, blob, coat, eye, falling, food, glow, ground, inked, line, oval, p, path, ring,
  scene, shadow, shape, stroke, type At, type Scenes } from './kit.ts'

/** The tricks of two colours. */
const dusk = ['#43325f','#6d4d78','#b98a8e'], vents = '#ffe98a', lilac = '#b59cf0'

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
}
