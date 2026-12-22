import { at, beams, bubbles, burst, coat, edge, eye, food, glow, inked, line, oval, p, path, ring, scene, shape,
  stroke, type Scenes } from './kit.ts'

/** The tricks of Heat. */
const grey = ['#5f7672','#8fa39b','#c3b5c4'], fire = '#ffdf4f', fireLight = '#ffef9a'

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
  // The crater boils over, and boils over again.
  boil_up: () => scene(['#46696a','#86a098','#d9cfae'],inked('bottom',() => {
    const froth = (all: readonly (readonly [number,number,number])[]) => all.map(([x,y,r]) => oval(x,y,r+edge,r+edge,line())).join('') + all.map(([x,y,r],i) => oval(x,y,r,r,i%3 ? '#ffe04d' : '#ffeb8f')).join('') +
      all.map(([x,y,r]) => oval(x-r*.3,y-r*.35,r*.3,r*.2,p.foam,.9)).join('')
    const pot = (x: number, y: number, k: number) => at(x,y,glow(0,-120,460,400,'#ffe04d',.8) + shape('M-400 330Q-300 190 -220 0H220Q300 190 400 330Z',coat('#6f6580','#4a4258')) + stroke('M-190 90L-250 230M-60 120L-90 280M100 110L140 260',line(),14,.5) +
      shape(ring(0,0,236,54),'#ff9d2e') + froth([[-150,-40,66],[150,-46,70],[-70,-90,88],[80,-100,92],[0,-170,80],[-200,30,48],[214,34,44],[-236,110,30],[250,120,28],[0,-20,80]]) + food(20,-300,58),0,k)
    return pot(430,420,.86) + pot(1130,430,1.16) + bubbles([770,180,34],[720,90,20],[200,150,26],[1480,170,36],[1420,70,20],[830,300,18])
  }),fireLight),
}
