import { animal, at, beams, bubbles, coat, cord, eye, glow as light, line, oval, p, path, ring, scene, sequence,
  shadow, shape, stroke, type At, type Scenes } from './kit.ts'

/** The tricks of Glow. */
const day = ['#6fb98a','#3f9470','#1f5a45']

export const glow: Scenes = {
  // A red salmon dies on its back, and its young pour out of it.
  spawn_and_die: () => scene(day,beams(800,1100,7) + light(800,300,760,330,p.glow) +
    `<defs><g id="young">${animal('fry','blue',0,0,270)}</g></defs>` +
    [[330,230,-158],[560,150,-122],[800,110,-84],[1040,150,-52],[1270,230,-20]].map(([x,y,a]) => `<use href="#young" transform="translate(${x} ${y}) rotate(${a})"/>`).join('') +
    at(20,-92,shape('M380 560L190 430Q230 560 170 700L390 620Z',coat('#a3303c')) +
    shape('M360 560Q560 420 860 430L1100 440Q1130 700 900 720Q560 740 360 610Z',coat('#d43f45','#f0a08a')) +
    shape('M1060 436Q1230 420 1390 500Q1440 470 1450 530Q1440 580 1370 570L1300 590Q1380 610 1340 660Q1180 720 1050 700Q1010 560 1060 436Z',coat('#5f8f55','#c4cf9a')) +
    path('M640 440Q740 400 900 436Q930 480 860 520Q700 520 640 440Z','#ffb29a',line(),10) + shape('M700 724L640 800H800L810 726Z','#a3303c') +
    oval(1180,600,50,50,line()) + oval(1180,600,40,40,'#dfe5c8') + stroke('M1158 578L1202 622M1202 578L1158 622',line(),13),0,1)),
  // An egg breaks, and the first thing out of it is an eye.
  little_fry: () => scene(['#a9d68a','#6fb77a','#3d8a63'],beams(900,1100,6) + light(700,400,820,520,p.core) +
    [[150,560,120],[330,690,110],[120,300,90],[1420,650,120],[1530,470,90]].map(([x,y,r]) => shape(ring(x!,y!,r!),coat('#cfe58a','#e8f7b8'),10) + oval(x!+20,y!-10,r!*.34,r!*.34,p.pupil,.8) + oval(x!+10,y!-22,r!*.1,r!*.1,p.foam)).join('') +
    shape('M420 400C420 200 560 70 740 80L800 190L880 130L900 260L980 300L900 420L1000 500L880 560L860 700Q800 730 730 730C540 730 420 590 420 400Z',coat('#5e9a4a','#9cc83c')) +
    animal('fry','blue',860,392,960,-9) +
    shape('M420 400C420 230 520 110 650 84L690 230L610 300L700 400L620 480L720 580L680 728C530 712 420 580 420 400Z',coat('#d9ec8e','#f6f8d2')) +
    stroke('M480 330Q510 210 590 160',p.foam,26,.9) + shape('M960 90L1060 60L1040 160ZM1010 690L1110 660L1080 760Z',coat('#d9ec8e'),10)),
  // Two go up the rapids at a leap.
  spawning_run: () => {
    const rapids = (y: number, c: string) => path(`M-20 ${y}q90 -90 190 -20q60 -100 180 -30q90 -90 190 0q110 -80 200 10q80 -90 190 -20q100 -90 200 -10q90 -80 190 0q90 -80 180 -10q110 -80 320 20V820H-20Z`,c)
    return scene(['#2f7a5c','#57a773','#bfe08a'],beams(500,1200,6) + rapids(600,'#8fd0a0') + stroke('M250 640Q360 150 640 190M790 560Q900 120 1190 150',p.foam,24,.55) +
      `<defs><g id="leap">${animal('fry','blue',0,0,600)}</g></defs><use href="#leap" transform="translate(520 330) rotate(-42)"/><use href="#leap" transform="translate(1080 270) rotate(-20)"/>` +
      rapids(660,p.foam) + bubbles([180,440,40],[300,520,24],[760,470,34],[860,540,22],[1420,420,40],[1340,520,26]))
  },
  // They swim round one lamp, and round again.
  follow_the_light: () => {
    const n = 9, fish = Array.from({ length: n },(_,i) => {
      const a = 2*Math.PI*i/n+.3, x = 800+590*Math.cos(a), y = 400+220*Math.sin(a), near = (1+Math.sin(a))/2
      const turn = Math.atan2(220*Math.cos(a),-610*Math.sin(a))*180/Math.PI, back = Math.abs(turn) > 90
      const k = (.6+.8*near).toFixed(2)
      return { near, art: `<use href="#round" transform="translate(${Math.round(x)} ${Math.round(y)}) rotate(${Math.round(back ? turn-180 : turn)}) scale(${back ? '-' : ''}${k} ${k})"/>` }
    }).sort((a,b) => a.near-b.near)
    const some = (near: boolean) => fish.filter(f => f.near > .5 === near).map(f => f.art).join('')
    return scene(['#1d5442','#17483c','#0f3029'],light(800,400,900,470,p.light) + `<defs><g id="round">${animal('lanternfish','blue',0,0,310)}</g></defs>` + some(false) +
      cord('M1010 -30Q1000 130 900 170Q800 200 800 300','#5e4a63',20) + light(800,400,300,290,p.foam) + shape(ring(800,400,118),coat('#d8f27a','#f3ffb8')) + oval(764,356,34,26,p.foam) + some(true))
  },
  // A ball of small fish, every nose turned out.
  bait_ball: () => {
    const dart = shape('M-150 0L-214 -52Q-190 0 -214 52Z',coat('#7f9fa6'),10) + shape('M-160 0C-90 -76 40 -72 92 -22L206 0L92 22C40 72 -90 76 -160 0Z',coat('#a9c6cc','#fbfff2'),10) + eye(52,-14,20,[0,0],'#e5d53d')
    const row = (n: number, r: number, k: number, turn: number) => Array.from({ length: n },(_,i) => {
      const a = 2*Math.PI*(i+turn)/n
      return `<use href="#dart" transform="translate(${Math.round(800+r*1.12*Math.cos(a))} ${Math.round(400+r*Math.sin(a))}) rotate(${Math.round(a*180/Math.PI)}) scale(${k})"/>`
    }).join('')
    return scene(['#dff3a4','#a9dc78','#5fb36f'],light(800,400,700,440,p.foam,.8) + shadow('blue_shark','blue',150,250,520,'#3f8a5f',-12,true) + shadow('blue_shark','blue',1470,600,520,'#3f8a5f',-10) +
      `<defs><g id="dart">${dart}</g></defs>` + row(17,236,.88,0) + row(13,160,.86,.4) + row(8,84,.84,.2) + '<use href="#dart" transform="translate(790 400) scale(.8)"/>')
  },
  // The lamps go on, all down their sides, on everyone.
  light_up: () => {
    const lamps = (d: string, w: number, gap: number, c = '#e8f7b8') => stroke(d,'#9cc83c',w*2.1,.28).replace('/>',` stroke-dasharray="1 ${gap}"/>`) + stroke(d,c,w).replace('/>',` stroke-dasharray="1 ${gap}"/>`)
    const fish = path('M-420 0L-560 -150L-520 0L-560 150ZM-430 0C-250 -190 160 -210 400 -10C200 190 -230 180 -430 0Z','#14483d') + lamps('M-430 0C-250 -190 160 -210 400 -10C200 190 -230 180 -430 0L-560 -150M-430 0L-560 150',20,47) +
      lamps('M-360 20Q-60 90 230 60',30,78,'#d2f878') + lamps('M-120 -160Q-40 -270 90 -260L70 -165M-40 130Q-60 220 40 240L90 140',14,42) + path(ring(240,-30,52),'none','#f3ffb8',18) + oval(240,-30,18,18,'#f3ffb8')
    return scene(['#123c33','#0c2b28','#071b1d'],light(800,410,840,430,'#3f8a4a',.8) + `<defs><g id="lit">${fish}</g></defs><use href="#lit" transform="translate(300 150) scale(.42)"/><use href="#lit" transform="translate(1420 170) scale(.42)"/>` +
      '<use href="#lit" transform="translate(820 400) scale(1.12)"/><use href="#lit" transform="translate(180 610) scale(.46)"/><use href="#lit" transform="translate(1410 640) scale(.42)"/>')
  },
  // A curtain of threads, and somebody who did not see it.
  trailing_threads: () => {
    const thread = (xs: readonly number[], c: string, a: number) => xs.map((x,i) => { const d = `M${x} -20Q${x+34*(i%2 ? 1 : -1)} 260 ${x} 420T${x+20} 830`; return stroke(d,c,8,a) + stroke(d,'#f3ffb8',24).replace('/>',` stroke-dasharray="1 ${88+i%3*14}" stroke-dashoffset="${i*31}"/>`) }).join('')
    return scene(['#2c7a62','#1a5a4a','#0f3a34'],light(800,60,1000,300,'#d2f878',.8) + thread([110,330,560,790,1010,1240,1460],'#9cc83c',.7) + animal('blue_shark','blue',800,410,1240,7,true) +
      thread([30,230,450,660,890,1120,1350,1560],'#d2f878',.95) + stroke('M452 330Q560 460 690 520M650 300Q760 420 900 540M890 330Q1000 420 1120 500','#d2f878',10) + stroke('M452 330Q560 460 690 520M650 300Q760 420 900 540M890 330Q1000 420 1120 500','#f3ffb8',22).replace('/>',' stroke-dasharray="1 70"/>'))
  },
  // It has outgrown its skin, and its manners.
  hatching: () => scene(['#c9e88a','#86c46a','#3f8a5a'],light(700,380,820,440,'#fbffd0') + animal('lantern_shark','blue',930,384,1320,-7) +
    shape('M-40 250L120 330Q300 180 560 190L640 120L660 220L760 200L700 320L790 380L690 440L770 540L650 540L640 660L540 590Q300 610 130 500L-40 590Q30 420 -40 250Z',coat('#efe7c6','#c9b98a')) + stroke('M200 340Q360 260 560 270M220 450Q380 520 560 500M300 300L280 500M420 270L410 530',line(),10,.35) +
    shape('M330 560L300 700L460 590Z',coat('#c9b98a')) + shape(ring(560,390,66,60),'#5e9a4a',12) + stroke('M690 90L730 20M810 130L870 70M770 650L820 730M650 720L660 790',p.foam,18) + shape('M860 90L920 60L930 130ZM900 660L960 640L940 720Z',coat('#efe7c6'),9)),
  // Six of them open like a flower.
  the_bloom: () => scene(['#2f8a63','#1f6b52','#134538'],light(800,400,900,460,'#d2f878') + (() => {
    const petal = shape('M60 0C140 -170 400 -170 470 0C400 170 140 170 60 0Z',coat('#f2c3d6','#ffe9f0'))
    const turn = (id: string, from: number) => Array.from({ length: 6 },(_,i) => `<use href="#${id}" transform="translate(800 400) scale(1.3 1) rotate(${from+i*60})"/>`).join('')
    return `<defs><g id="petal">${petal}</g><g id="bud">${animal('fry','blue',262,0,350)}</g></defs>` + turn('petal',0) + turn('bud',0) + shape(ring(800,400,112,94),coat('#d8f27a','#fbffd0')) + path([0,1,2,3,4,5,6].map(i => ring(Math.round(800+(i && 56)*Math.cos(i*1.05)),Math.round(400+(i && 46)*Math.sin(i*1.05)),13)).join(''),'#6e9a2a')
  })()),
  // The smallest of them swims off with the biggest smile, and somebody behind it feels his gums.
  trade_teeth: () => {
    const grey = coat('#7f9aa8','#e8efe6'), dark = coat('#5f7a8a'), gum = '#e58aa0', tooth = (x: number, y: number, a: number, h: number) => at(x,y,path(`M-25 4Q-17 -${h*.6} 3 -${h}Q17 -${h*.5} 25 4Z`,p.foam,line(),9),a)
    // A jaw is two bows hinged at their ends, seen from the side and a little from the front, its teeth inward.
    const bow = (s: 1 | -1) => shape(s < 0 ? 'M-250 30C-250 -190 -90 -290 110 -280C250 -270 330 -190 330 -110Q290 -90 262 -120C230 -190 140 -214 60 -206C-70 -196 -160 -110 -168 40Z' : 'M-250 -10C-250 190 -100 270 90 262C240 256 340 190 350 100Q310 76 280 106C240 170 150 194 60 186C-70 176 -160 100 -168 -20Z',coat('#f4e6c4','#cfae86'))
    const uppers = ([[-150,-38,76,58],[-120,-104,56,66],[-62,-158,36,72],[10,-190,14,76],[88,-200,-4,76],[164,-180,-22,68],[226,-142,-40,56]] as const).map(([x,y,a,h]) => tooth(x,y,a+180,h)).join('')
    const lowers = ([[-146,50,102,54],[-108,112,124,60],[-46,156,146,64],[28,178,166,66],[108,178,186,64],[184,156,204,58],[244,118,222,48]] as const).map(([x,y,a,h]) => tooth(x,y,a+180,h)).join('')
    return scene(['#bfe58c','#6fb97a','#2f7d5f'],beams(1000,1200,7) + light(1120,380,640,470,p.core,.95) +
      // The shark: his mouth has gone soft, and the tip of a fin is in it.
      shape('M-60 60C120 40 330 60 470 170Q590 260 580 330Q520 400 400 420L360 520Q250 610 -60 640Z',grey) + shape('M60 90L10 -80Q130 -40 210 74Z',dark) + path('M584 330Q470 392 330 392Q210 390 170 430Q210 520 330 520Q400 500 420 430Q520 400 584 330Z','#8f3f57',line(),12) +
      stroke('M560 346Q470 402 330 404Q236 404 200 432',gum,30) + stroke('M214 474Q290 512 372 484',gum,30) + eye(390,232,50,[.34,.3],p.cream) + stroke('M330 164Q390 138 450 176',line(),20) +
      shape('M60 800C80 660 170 560 300 480Q352 452 372 480Q384 512 340 548C260 620 230 700 220 820Z',dark) + stroke('M30 250Q60 330 30 410M90 240Q124 330 90 430',line(),13,.6) +
      at(1210,392,bow(-1) + uppers + bow(1) + lowers,6,1) + animal('fry','blue',826,410,540,-4) + stroke('M968 474Q1010 500 1050 470',line(),13) + stroke('M560 610Q640 640 700 610M600 690Q680 716 750 680',p.foam,18,.7) + bubbles([1010,120,26],[1060,64,16],[700,190,20]))
  },
  // Small fish in the shape of a big one, and it has turned round.
  the_shoal_turns: () => {
    // The big fish's back above the middle line and its belly below it, by x: tail, wrist, body, nose.
    const half: readonly At[] = [[90,300],[170,250],[330,60],[420,50],[620,215],[860,285],[1100,265],[1300,170],[1450,30]]
    const tall = (x: number) => { const k = half.findIndex(h => h[0] >= x), a = half[k-1], b = half[k]; return a && b ? a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]) : 0 }
    const r = sequence(5)
    let fish = ''
    for (let j=0; j<11; j++) for (let i=0; i<13; i++) {
      const x = 120+i*110+(j%2)*55+(r()-.5)*22, y = 85+j*63+(r()-.5)*14
      if (Math.abs(y-400) > tall(x)-14 || (x < 210 && Math.abs(y-400) < (230-x)*1.2) || Math.hypot(x-1190,y-330) < 92) continue
      fish += `<use href="#${y > 470 ? 'low' : 'top'}" transform="translate(${Math.round(x)} ${Math.round(y)}) scale(1.2)"/>`
    }
    const one = (c: string, b: string) => path('M-42 0L-74 -24L-66 0L-74 24ZM-46 0Q10 -44 66 0Q10 40 -46 0Z',coat(c,b),line(),8) + oval(36,-6,8,8,p.pupil)
    return scene(['#5fc0a0','#2f9080','#17584f'],beams(900,1200,8) + light(900,300,800,400,'#e8f7b8',.7) + `<defs><g id="top">${one('#eef6e8','#cfe8e0')}</g><g id="low">${one('#7fb0b4','#4a8088')}</g></defs>` + fish + oval(1190,330,74,74,line()) + oval(1190,330,60,60,p.foam) + oval(1202,334,40,40,p.pupil) + oval(1186,318,12,10,p.foam) + stroke('M1540 250Q1590 400 1540 550',p.foam,18,.6))
  },
}
