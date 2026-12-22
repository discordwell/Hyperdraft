import { animal, at, beams, bubbles, coat, cord, glow as light, line, oval, p, path, ring, scene, shape, stroke,
  type Scenes } from './kit.ts'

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
}
