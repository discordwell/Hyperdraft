import { animal, arm, at, band, beams, blob, bubbles, burst, coat, cord, edge, eye, falling, food, glow as light, ground, inked, line, oval, p, path,
  ring, scene, shape, stroke, type Scenes } from './kit.ts'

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
}
