import { animal, arm, at, beams, blob, bubbles, burst, coat, edge, eye, fireLight, flesh, food, freckles, glow,
  ground, inked, line, oval, p, path, ring, scene, shape, stroke, type Scenes } from './kit.ts'

/** The tricks of Heat. */
const grey = ['#5f7672','#8fa39b','#c3b5c4'], fire = '#ffdf4f'

export const heat: Scenes = {
  // One of her own, thrown whole at the hunter: a ball of a fish, and the snout it lands on, in the middle, for a reward's
  // window has only the 1020 in the middle.
  cannonball: () => scene(grey,inked('bottom',() => {
    const hunter = shape('M1840 60H1640C1450 40 1270 110 1160 230Q1060 300 1150 360Q1210 410 1140 470Q1090 520 1180 590C1300 690 1480 740 1640 740H1840Z',coat('#5f7391','#b9c4cf')) +
      eye(1390,270,74,[-.1,.08],p.hunt) + stroke('M1300 170Q1380 120 1480 170',line(),20) + path('M1172 590L1230 560L1236 622L1296 590L1304 660L1366 624L1380 690',p.foam,line(),9) +
      stroke('M1500 420Q1470 500 1500 580M1560 410Q1530 500 1560 590',line(),14,.6)
    const ball = shape('M-150 -160Q-250 -260 -330 -190Q-250 -150 -220 -40ZM-160 150Q-260 250 -330 180Q-250 140 -220 40Z','#b0444a') +
      shape(ring(0,0,236),coat('#d9534a','#ffcf8a')) + shape('M-30 40Q-150 60 -190 130Q-90 170 20 100Z','#b0444a',10) + eye(86,-60,76,[.12,-.02]) +
      oval(170,76,40,48,line()) + oval(172,82,24,30,'#7a2434') + stroke('M20 -170Q80 -190 140 -160',line(),16)
    return beams(500,800,4) + at(-180,0,path('M-20 200Q420 210 830 190L840 610Q420 610 -20 560L180 480L-20 420L160 360L-20 300Z',fire) +
      path('M100 290Q480 270 840 260V540Q480 540 120 500L330 420L200 380Z',p.foam) + hunter + shape(burst(1080,440,11,290,160,.1),fire,10) + path(burst(1080,440,11,200,110,.1),p.foam) + at(820,400,ball,-8,.98) +
      stroke('M210 130H480M210 660H440',p.foam,16,.7))
  })),
  // The crater boils over, and boils over again.
  boil_up: () => scene(['#46696a','#86a098','#d9cfae'],inked('bottom',() => {
    const froth = (all: readonly (readonly [number,number,number])[]) => all.map(([x,y,r]) => oval(x,y,r+edge,r+edge,line())).join('') + all.map(([x,y,r],i) => oval(x,y,r,r,i%3 ? '#ffe04d' : '#ffeb8f')).join('') +
      all.map(([x,y,r]) => oval(x-r*.3,y-r*.35,r*.3,r*.2,p.foam,.9)).join('')
    const pot = (x: number, y: number, k: number) => at(x,y,glow(0,-120,460,400,'#ffe04d',.8) + shape('M-400 330Q-300 190 -220 0H220Q300 190 400 330Z',coat('#6f6580','#4a4258')) + stroke('M-190 90L-250 230M-60 120L-90 280M100 110L140 260',line(),14,.5) +
      shape(ring(0,0,236,54),'#ff9d2e') + froth([[-150,-40,66],[150,-46,70],[-70,-90,88],[80,-100,92],[0,-170,80],[-200,30,48],[214,34,44],[-236,110,30],[250,120,28],[0,-20,80]]) + food(20,-300,58),0,k)
    return pot(430,420,.86) + pot(1130,430,1.16) + bubbles([770,180,34],[720,90,20],[200,150,26],[1480,170,36],[1420,70,20],[830,300,18])
  }),fireLight),
  // The whole heap goes up at once.
  hot_plume: () => scene(['#4a3a50','#6d4a56','#a86a4a'],inked('bottom',() => {
    const cap = [[800,190,170],[600,250,140],[1000,250,140],[420,300,110],[1180,300,110],[290,350,72],[1310,350,72],[700,330,130],[900,330,130],[530,360,90],[1070,360,90]] as const
    const squid = (x: number, y: number, a: number, flip = false) => at(x,y,'<use href="#thrown"/>',a,1,flip)
    return glow(800,360,880,520,'#ffb03a') + `<defs><g id="thrown">${animal('pack_squid','bottom',0,0,300)}</g></defs>` + squid(140,200,-160) + squid(1470,170,-24) + squid(1450,560,30) + squid(150,560,150) +
      shape('M560 830Q720 640 690 420H910Q880 640 1040 830Z',coat('#ff9a2a','#ffe04d')) + stroke('M770 480Q780 640 720 780M840 480Q830 640 880 780','#fff0a0',22) +
      cap.map(([x,y,r]) => oval(x,y,r+edge,r+edge,line())).join('') + cap.map(([x,y,r],i) => oval(x,y,r,r,['#ff8a24','#ffb52e','#ffd23a'][i%3]!)).join('') + cap.map(([x,y,r]) => oval(x-r*.2,y-r*.3,r*.5,r*.36,'#fff0a0',.8)).join('') +
      [560,680,920,1040,620,980].map((x,i) => food(x,i < 4 ? 740 : 690,46,'#ffd98a')).join('')
  }),fireLight),
  // One hard squirt of hot water.
  jet: () => scene(['#e08a5a','#b9584c','#6d2f42'],inked('bottom',() => path('M360 270Q640 330 850 300L860 520Q640 470 360 540Z','#ffd23a').replace('/>',' opacity=".55"/>') + animal('pack_squid','bottom',1060,390,600,64) +
    shape('M290 330Q600 380 890 370V444Q600 440 290 480Z','#fff6b8',10) + path('M320 380Q600 402 870 398V416Q600 424 320 432Z',p.foam) + shape(burst(900,408,10,210,100,.3),'#ffd23a',12) + path(burst(900,408,10,136,72,.3),p.foam) +
    shape('M-40 180C120 170 240 260 360 300Q400 400 360 510C240 550 120 640 -40 630Z',coat(flesh.back,flesh.light)) + shape(ring(352,406,40,104),'#5a2448') + path(ring(356,406,18,64),'#fff6b8') + freckles([[60,280],[130,360],[40,430],[140,480],[70,560]],24) +
    bubbles([480,220,34],[620,250,22],[740,200,30],[560,600,28],[720,580,20],[1330,220,30],[1420,560,24])),fireLight),
  // Some fish hunt better with a word in the ribs.
  punch: () => scene(['#f0c26a','#d98f4a','#9c5a4c'],inked('bottom',() => glow(760,440,700,400,'#fff0a8') + animal('bosun','bottom',1110,330,860,-17) + stroke('M560 180L620 260M470 300L560 340M740 660L800 730M900 690L980 740',p.foam,22) +
    [[640,140,54,.2],[1500,110,46,.5],[470,170,38,0]].map(([x,y,r,t]) => shape(burst(x!,y!,5,r!,r!*.45,t),'#fff08a',9)).join('') +
    arm([[-80,760],[120,720],[330,640],[540,560]],92,96,0) + shape(blob([[470,560],[490,410],[620,350],[760,380],[820,500],[770,630],[640,690],[520,660]]),coat(flesh.back,flesh.light)) +
    stroke('M590 420Q730 420 730 530T620 620Q550 590 580 530T660 520',line(),20) + path(ring(530,470,17)+ring(516,540,18)+ring(536,612,18)+ring(596,656,16),flesh.cup) + freckles([[150,700],[260,640],[380,650],[230,730]],26))),
  // The whole pack, done on both sides.
  scald_them: () => scene(['#ffe27a','#ffc24a','#e88a3c'],inked('bottom',() => {
    const red = animal('pack_squid','bottom',0,0,760).replace(/#coat[a-f0-9]{6}/g,'#coatde3f30').replace(/fill="#[a-f0-9]{6}"/g,m => /#(221b31|fcfff5)/.test(m) ? m : 'fill="#ff9a7a"')
    const steam = (x: number, y: number, k: number) => at(x,y,oval(0,0,130,104,p.foam) + oval(-120,40,90,76,p.foam) + oval(120,46,96,80,p.foam) + oval(20,-80,84,70,p.foam),0,k)
    return stroke('M160 220q40 -60 0 -120t0 -120M560 130q40 -60 0 -120M1060 150q40 -60 0 -120M1460 230q40 -60 0 -120t0 -120',p.foam,26,.85) + `<defs><g id="done">${red}</g></defs><use href="#done" transform="translate(330 250) rotate(-16) scale(.8)"/><use href="#done" transform="translate(1270 230) rotate(14) scale(.8)"/><use href="#done" transform="translate(800 440) rotate(-5) scale(1.08)"/>` +
      steam(120,740,1.2) + steam(560,760,1.3) + steam(1040,760,1.3) + steam(1500,740,1.2)
  }),p.foam),
  // A chimney that has learned to pour.
  spout: () => scene(['#3c5a66','#5f7f86','#a7b39c'],inked('bottom',() => ground(690,'#6d6478','#443c54') + glow(1190,560,420,330,'#ffdf4f') + stroke('M330 330C130 250 110 560 340 540',line(),92) + stroke('M330 330C130 250 110 560 340 540','#7d7590',62) +
    shape('M820 380C900 380 900 250 1010 190L1110 250C1030 330 1010 540 820 560Z',coat('#7d7590','#4e4660')) + shape('M340 300C260 420 270 640 370 740H790C880 640 890 420 810 300Q580 240 340 300Z',coat('#7d7590','#4e4660')) +
    shape('M390 290Q420 200 580 190T770 290Q580 330 390 290Z',coat('#978ea8','#5e5670')) + shape(ring(580,166,40,34),coat('#978ea8')) + path(ring(430,430,44,32)+ring(560,600,52,38)+ring(720,470,36,28)+ring(420,630,30,22),'#443c54') +
    shape('M1016 184Q1190 90 1290 250Q1340 400 1330 640H1210Q1230 400 1190 300Q1150 230 1100 256Z','#ffe04d') + stroke('M1080 210Q1200 160 1250 290T1276 600','#fffbd0',24) + food(1160,660,64,'#ffd98a') + food(1390,670,58,'#ffd98a') +
    [[1250,650,50],[1310,630,44],[1200,620,34]].map(([x,y,r]) => oval(x!,y!,r!,r!,p.foam,.92)).join('') + stroke('M700 150q36 -44 0 -90t0 -90M470 160q30 -40 0 -80t0 -80',p.foam,20,.7)),fireLight),
  // Bells from one wall to the other, and nobody goes through unstung.
  jelly_bloom: () => scene(['#3a4a78','#5a4f7f','#8a5a78'],inked('bottom',() => {
    const bell = stroke('M-130 60Q-190 200 -120 330T-150 520M-50 80Q-90 220 -20 340T-60 560M50 80Q10 220 80 340T40 560M130 60Q100 200 170 330T130 520',"#ffb52e",20) + stroke('M-90 70Q-130 180 -70 280M0 80Q-30 200 20 320M90 70Q60 180 120 280',"#ffe98a",30) +
      shape('M-230 70C-250 -120 -130 -210 0 -210S250 -120 230 70Q190 110 150 70Q112 116 75 74Q38 118 0 76Q-38 118 -75 74Q-112 116 -150 70Q-190 110 -230 70Z',coat('#ff9a3a','#ffd84a')) + stroke('M-120 40Q-120 -100 -40 -170M120 40Q120 -100 40 -170M0 50V-180',"#ffe98a",12,.7) + oval(-90,-110,44,26,p.foam,.85)
    const spots = [[160,170,.6],[1450,150,.62],[520,120,.66],[1120,110,.62],[90,470,.86],[1530,460,.86],[430,400,1.05],[1190,400,1.05],[800,310,1.3]] as const
    return glow(800,400,900,440,'#ffd07a',.7) + `<defs><g id="bell">${bell}</g></defs>` + spots.map(([x,y,k]) => `<use href="#bell" transform="translate(${x} ${y}) scale(${k})"/>`).join('')
  }),fireLight),
  // Black smoke, and every spark in it bigger than the last.
  black_smoker: () => scene(['#c98f3a','#efbe55','#f6dc93'],inked('bottom',() => {
    const smoke = [[300,250,110],[430,330,130],[430,170,110],[610,240,170],[640,420,120],[860,220,190],[880,440,170],[1130,240,210],[1150,480,190],[1400,220,220],[1430,480,230],[1620,350,220]] as const
    const sparks = [[330,250,30],[500,270,42],[700,330,58],[940,320,80],[1270,350,118]] as const
    return shape('M60 830Q150 560 170 340L110 260L200 280L240 230L300 290L390 270L340 360Q360 580 500 830Z',coat('#5b4a55','#2f2733')) + stroke('M210 380Q220 560 160 760M290 400Q300 600 370 760',"#ff9d2e",16) + smoke.map(([x,y,r]) => oval(x,y,r+12,r*.86+12,'#5a4a56')).join('') + smoke.map(([x,y,r]) => oval(x,y,r,r*.86,'#241c2a')).join('') +
      smoke.slice(3).map(([x,y,r]) => stroke(`M${x-r*.6} ${y-r*.2}Q${x-r*.5} ${y-r*.7} ${x+r*.1} ${y-r*.66}`,'#6d5b6a',14,.7)).join('') + sparks.map(([x,y,r]) => glow(x,y,r*2,r*2,'#ff8a1e') + food(x,y,r,'#ffc23a')).join('')
  }),fireLight),
  // The ground she stood on, all of it at once.
  quake: () => scene(['#7a4a3a','#c96a34','#ffb03a'],inked('bottom',() => glow(800,440,980,360,'#fff08a') + bubbles([300,90,24],[1240,70,30]) +
    shape('M-40 300L200 250L330 330L520 210L640 330L800 260L930 390L1090 240L1240 320L1400 230L1640 300V-40H-40Z',coat('#6a5a6e','#3c3244'),0) + stroke('M-40 300L200 250L330 330L520 210L640 330L800 260L930 390L1090 240L1240 320L1400 230L1640 300',line(),18) +
    shape('M-40 500L180 450L340 560L500 440L650 570L820 480L960 610L1110 460L1270 550L1420 450L1640 520V840H-40Z',coat('#6a5a6e','#3c3244')) + stroke('M340 560L300 700L380 800M820 480L790 640L860 760M1270 550L1330 690M330 330L280 190L340 80M930 390L1000 200L960 60',line(),16) +
    [[430,380,-20,1],[740,400,34,1.2],[1060,370,-12,1.05],[1330,400,50,.8],[150,370,24,.75]].map(([x,y,a,k]) => at(x!,y!,shape('M-80 -40L10 -74L86 -24L60 58L-40 70L-92 20Z',coat('#8d7a90','#5a4a62')) + path('M-80 -40L10 -74L86 -24L6 -6Z','#b9a6b8'),a,k)).join('')),fireLight),
}
