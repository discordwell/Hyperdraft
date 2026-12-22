import { animal, arm, at, band, beams, blob, bubbles, burst, coat, cord, edge, eye, falling, food, glow, ground, inked, line, oval, p, path, ring,
  scene, shape, stroke, type Scenes } from './kit.ts'

/** The tricks of Heat. */
const grey = ['#5f7672','#8fa39b','#c3b5c4'], fire = '#ffdf4f'

export const heat: Scenes = {
  // One of her own, thrown whole at the hunter: a ball of a fish, and the snout it lands on.
  cannonball: () => scene(grey,inked('bottom',() => {
    const hunter = shape('M1640 60C1450 40 1270 110 1160 230Q1060 300 1150 360Q1210 410 1140 470Q1090 520 1180 590C1300 690 1480 740 1640 740Z',coat('#5f7391','#b9c4cf')) +
      eye(1390,270,74,[-.1,.08],p.hunt) + stroke('M1300 170Q1380 120 1480 170',line(),20) + path('M1172 590L1230 560L1236 622L1296 590L1304 660L1366 624L1380 690',p.foam,line(),9) +
      stroke('M1500 420Q1470 500 1500 580M1560 410Q1530 500 1560 590',line(),14,.6)
    const ball = shape('M-150 -160Q-250 -260 -330 -190Q-250 -150 -220 -40ZM-160 150Q-260 250 -330 180Q-250 140 -220 40Z','#b0444a') +
      shape(ring(0,0,236),coat('#d9534a','#ffcf8a')) + shape('M-30 40Q-150 60 -190 130Q-90 170 20 100Z','#b0444a',10) + eye(86,-60,76,[.12,-.02]) +
      oval(170,76,40,48,line()) + oval(172,82,24,30,'#7a2434') + stroke('M20 -170Q80 -190 140 -160',line(),16)
    return beams(500,800,4) + path('M-20 200Q420 210 830 190L840 610Q420 610 -20 560L180 480L-20 420L160 360L-20 300Z',fire) +
      path('M100 290Q480 270 840 260V540Q480 540 120 500L330 420L200 380Z',p.foam) + hunter + shape(burst(1080,440,11,290,160,.1),fire,10) + path(burst(1080,440,11,200,110,.1),p.foam) + at(820,400,ball,-8,.98) +
      stroke('M30 130H420M-10 660H380',p.foam,16,.7)
  })),
}
