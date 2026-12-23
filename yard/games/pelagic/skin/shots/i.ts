import { along, animal, arm, at, band, beams, blob, coat, eye, freckles, glow, inked, line, oval, p, path, ring, scene, shape, stroke, type At, type Scenes } from '../scenes/kit.ts'
import { lidded, rock, snow, trunk } from './kit.ts'

/** Teeth along the lip from `a` to `b`, `n` of them and `long`, on the right hand of whoever goes from a to b; `sag` bows the lip that way. */
const teeth = (a: At, b: At, n: number, long: number, sag = 0) => {
  const dx = b[0]-a[0], dy = b[1]-a[1], l = Math.hypot(dx,dy), u = -dy/l, v = dx/l
  const on = (t: number, out = 0) => { const s = 4*t*(1-t)*sag+out; return `${Math.round(a[0]+dx*t+u*s)} ${Math.round(a[1]+dy*t+v*s)}` }
  return path(Array.from({ length: n },(_,i) => `M${on((i+.04)/n)}L${on((i+.5)/n,long)}L${on((i+.96)/n)}Z`).join(''),p.foam,line(),9)
}
/** Thin limbs with their outline, all of one stroke. */
const limbs = (d: string, color: string, width: number) => stroke(d,line(),width+20) + stroke(d,color,width)
/** Somebody's round white eye who has had a fright. */
const fright = (x: number, y: number, r: number, look: At) => oval(x,y,r*1.2,r*1.2,line()) + oval(x,y,r,r,p.foam) + oval(x+look[0]*r,y+look[1]*r,r*.4,r*.4,p.pupil)
const young = (all: readonly (readonly [x: number, y: number, k: number, turn: number, flip?: boolean])[]) => `<defs><g id="young">${animal('fry','blue',0,0,300)}</g></defs>` +
  all.map(([x,y,k,a,f]) => `<use href="#young" transform="translate(${x} ${y}) rotate(${a}) scale(${f ? -k : k} ${k})"/>`).join('')

const black = '#3d3648', night = '#211b2d'
/** A lantern shark's face with its own light under the chin. */
const lantern = shape('M-70 -190L10 -390L84 -190ZM-170 60L-320 220L-110 200ZM170 60L320 220L110 200Z',coat(black,night)) +
  shape('M0 -256C110 -246 196 -136 208 10C212 130 130 236 0 250C-130 236 -212 130 -208 10C-196 -136 -110 -246 0 -256Z',coat(black,night)) +
  path('M-200 40Q-110 -14 -50 60Q0 100 50 60Q110 -14 200 40Q204 120 140 184Q80 240 0 242Q-80 240 -140 184Q-204 120 -200 40Z',coat('#d8f58e','#7db83a'))
const glare = (look: At) => lidded(-108,-52,68,look,black,.3,20,'#cfd8e2') + lidded(108,-52,68,look,black,.3,-20,'#cfd8e2')
/** Its mouth and its nose. */
const growl = () => path('M-134 176Q0 70 134 176Q70 214 0 214T-134 176Z',p.pupil,line(),10) + teeth([-116,162],[116,162],5,46,-46) +
  shape('M0 -70C56 -66 86 10 58 56Q0 92 -58 56C-86 10 -56 -66 0 -70Z',coat('#564e66',black)) + path(ring(-22,34,8,11)+ring(22,34,8,11),night)
/** A fry who does as they do. */
const brave = () => shape('M-110 30L-210 60L-130 110ZM110 30L210 60L130 110Z',coat(p.cream,'#c9b77a')) + shape('M0 -140C80 -140 136 -70 136 14C136 96 80 140 0 142C-80 140 -136 96 -136 14C-136 -70 -80 -140 0 -140Z',coat('#fbf6dc','#d9c98f')) +
  path('M-80 100Q0 26 80 100Q40 122 0 122T-80 100Z',p.pupil,line(),9) + teeth([-66,90],[66,90],4,28,-28) + lidded(-60,-20,58,[.1,.06],'#a89f86',.32,20,'#e8c93c') + lidded(60,-20,58,[-.1,.06],'#a89f86',.32,-20,'#e8c93c')

const wine = '#8a3f58', plum = '#6b2f63'
/** Somebody who has lain in the mud a good while, and wakes. */
const sleeper = (eyes: string) => shape('M-20 -120Q0 -190 60 -180L50 -100Z',coat('#5f6a74')) + shape('M-128 70C-132 -60 -74 -124 0 -128C74 -124 132 -60 128 70Z',coat('#6f7f86','#39404a')) + stroke('M-104 -10Q-84 -92 -10 -104',p.hunt,14) + eyes + oval(2,36,20,15,p.pupil)
const wakes = (look: At) => eye(-46,-32,42,look,p.foam) + eye(50,-32,42,look,p.foam)

const slate = '#8f8a9c', opal = '#cfc0d8'
/** The frilled shark's neck, from the coil to the head: at `points` it goes, `ghost` is the one tone of a bite that is over. */
const lunge = (points: readonly At[], k: number, ghost = '') => {
  const spine = along(points,6), end = spine.at(-1)!, turn = Math.round(Math.atan2(-end.u,end.v)*180/Math.PI), draw = ghost ? path : shape, body = band(points,96*k,78*k)
  const jaws = path('M40 0L330 -10L320 90L60 60Z',ghost || '#4a1530') + draw('M-60 -96C40 -150 180 -130 330 -44Q356 -18 330 0L70 26L300 96Q330 130 280 146C150 156 20 130 -60 86Z',ghost || coat(slate,opal)) + teeth([80,22],[322,-4],6,52) + teeth([300,100],[90,40],6,46)
  return draw(body,ghost || coat(slate,opal)) + (ghost ? '' : stroke(spine.slice(2,-4).map(s => { const r = 74*k; return `M${Math.round(s.x+s.u*r)} ${Math.round(s.y+s.v*r)}Q${Math.round(s.x+s.v*26)} ${Math.round(s.y-s.u*26)} ${Math.round(s.x-s.u*r)} ${Math.round(s.y-s.v*r)}` }).join(''),'#6a6478',12)) +
    at(Math.round(end.x),Math.round(end.y),(ghost ? '' : [-210,-150,-90].map(x => shape(`M${x} -96L${x+70} -72L${x+24} -50L${x+80} -20L${x+30} 0L${x+80} 28L${x+26} 50L${x+74} 84L${x+22} 92L${x+44} 134L${x-34} 100Q${x-50} 0 ${x} -96Z`,coat('#e2384c','#a81f38'),10)).join('')) + jaws +
      (ghost ? oval(150,-62,42,42,p.foam) + oval(162,-58,20,20,ghost) : lidded(150,-60,62,[.24,.1],slate,.28,12,'#d2f878')),turn,k)
}

const old = '#93a29a', stain = '#4c5f5a'

const grey = '#8a829c', pale = '#ede4e9'

const bark = '#5f4339', brown = '#8a6d55', milk = '#ede4e9'
/** One of the hunter's small squid, head down, its eyes at 0,0. */
const kin = (look: At, mouth: string) => limbs('M-60 60Q-96 160 -56 250M-22 70Q-36 190 -4 270M24 70Q44 180 60 260M60 60Q112 150 108 230',milk,22) + shape('M-80 -170L-150 -230L0 -400L150 -230L80 -170Q116 -60 80 50Q0 110 -80 50Q-116 -60 -80 -170Z',coat(milk,'#c7b5cf')) + eye(-46,-10,48,look,p.foam) + eye(50,-10,48,look,p.foam) + mouth

const navy = '#46597a'
const pilot = (look: At) => shape('M-250 0L-400 -170Q-370 -190 -330 -180L-200 -40ZM-250 0L-400 170Q-370 190 -330 180L-200 40Z',coat(navy)) + path('M-400 -170Q-370 -190 -330 -180L-314 -160L-356 -122ZM-400 170Q-370 190 -330 180L-314 160L-356 122Z',p.foam,line(),10) + shape('M-60 -110L-30 -230L70 -120ZM-40 100L-60 210L60 110Z',coat(navy)) +
  shape('M-280 0C-180 -110 -40 -140 90 -130C220 -110 290 -40 300 10C280 70 200 120 80 130C-40 140 -180 100 -280 0Z',coat('#f6f2f4','#d6cfe0')) +
  path('M-230 -34L-190 -66Q-176 0 -190 62L-230 34ZM-150 -88L-90 -110Q-70 0 -96 110L-150 90Q-130 0 -150 -88ZM-40 -124L30 -132Q54 0 24 132L-40 126Q-14 0 -40 -124ZM84 -130L136 -124Q166 0 136 120L80 130Q110 0 84 -130Z',navy) + eye(210,-20,58,look,'#e8f7b8') + stroke('M236 70Q266 72 284 44',line(),12)

const steel = '#637996', silver = '#b3c0ce', web = '#55657a'
/** The coelacanth's fin on its stalk, from 0,0 to the right. */
const oar = (skin: string, fan: string, rays: string) => shape('M60 -40C130 -110 240 -120 300 -40Q322 0 300 40C240 120 130 110 60 40Z',fan) + stroke('M110 -20L240 -70M116 0H280M110 20L240 70',rays,12) + shape('M-20 -40Q60 -46 110 -26Q130 0 110 26Q60 46 -20 40Z',skin)
/** All of the coelacanth in these three colours, the eye and the flecks left out. */
const relic = (skin: string, fan: string, rays: string) => at(-540,10,oar(skin,fan,rays),180,.9) + shape('M-520 -40Q-440 -200 -300 -190L-240 -120ZM-520 60Q-440 210 -300 200L-240 130Z',fan) + shape('M100 -200L130 -326L180 -290L230 -316L290 -170Z',fan) +
  at(-150,-190,oar(skin,fan,rays),-110,.7) + at(-250,170,oar(skin,fan,rays),110,.7) + shape('M-560 -30C-420 -60 -340 -190 -80 -220C160 -240 380 -190 480 -60Q540 20 520 60L440 80Q500 100 490 130C420 190 240 240 0 230C-260 220 -420 90 -560 50Z',skin) + at(150,150,oar(skin,fan,rays),34,1)

const smoky = '#7a6a92', bottle = '#4f7a74'
const ash = '#6d6482', rosy = '#a8648c', shade = '#6d3a5e'
const olive = '#d6c648', moss = '#5f8a2a'
/** A shark that snaps to the left, its nose at 0,0; `flat` as it stands in the mirror. */
const snap = (flat: boolean) => {
  const rim = flat ? '#58a897' : line()
  return path('M900 -330C500 -330 160 -230 10 -70Q-20 -20 30 10L330 60L60 170Q40 230 130 260C320 340 560 350 900 350Z',flat ? '#8fd2c2' : coat('#6f8aa6','#dfe6e2'),rim,14) +
    path('M30 10Q240 -10 400 20Q440 80 390 140Q240 220 60 170Q120 110 230 80Q130 60 30 10Z',flat ? '#5fae9f' : '#5a2442',rim,12) + teeth([40,8],[380,24],5,66,-14) + teeth([360,150],[80,168],4,58,-24) +
    (flat ? oval(300,-120,72,72,p.foam) + oval(272,-112,30,30,'#3f8a7c') : fright(300,-120,72,[-.42,.1]))
}

export const shots: Scenes = {
  // Three charge. Between the second and the third a fry has squeezed in, and makes the same face.
  lantern_shark: () => {
    const one = (x: number, y: number, look: At, turn: number, k: number) => at(x,y,'<use href="#three"/>' + glare(look),turn,k)
    return scene(['#5fa65a','#2a6b48','#0f2f27'],`<defs><g id="three">${lantern + growl()}</g></defs>` + glow(800,700,1000,420,'#b8e05a',.7) + one(350,410,[.2,.1],-8,.94) + one(1270,410,[-.2,.1],8,.94) + one(770,384,[.1,.1],0,1.1) + at(1040,560,brave(),6,1.05))
  },

  // Her lamp goes over them like a ceiling, and whoever sank opens his eyes.
  kitefin_shark: () => inked('bottom',() => scene(['#3f4a56','#59504e','#8a7a4a'],glow(740,440,900,420,p.hunt,.8) + path('M300 380L90 740H560L520 390ZM660 390L520 740H960L860 390ZM980 370L1040 740H1480L1220 340Z',p.hunt).replace('/>',' opacity=".25"/>') +
    at(-70,24,shape('M300 360L170 540L430 450ZM820 390L690 590L980 440Z',coat(plum)) + shape('M-60 -20C300 -60 700 -90 1080 -10C1290 30 1400 130 1396 240C1390 320 1300 380 1120 402C760 460 260 450 -60 350Z',coat(wine,'#5c2540')) +
    path('M-50 190C300 250 700 190 980 240Q1120 290 1330 286Q1260 370 1120 390C760 448 260 438 -50 340Z',coat('#d0fff2','#6fc9b8')) + path('M1000 226Q1200 286 1384 250Q1330 334 1180 334Q1050 314 1000 226Z','#4a1530',line(),12) + teeth([1040,246],[1370,260],6,50,18) + eye(1130,150,86,[-.1,.3],'#f1e769')) +
    path('M-40 670Q200 630 420 660T860 650T1240 660T1640 640V840H-40Z','#3a3540',line(),14) + at(230,700,sleeper(wakes([.2,-.3]))) + at(600,700,sleeper(wakes([.1,-.3]))) + at(960,700,sleeper(eye(-46,-32,42,[.1,-.3],p.foam) + stroke('M14 -30Q50 -8 88 -30',line(),16)),5) + at(1330,700,sleeper(wakes([-.2,-.3]))) + path('M-40 740Q200 700 420 730T860 720T1240 730T1640 710V840H-40Z','#575060',line(),14))),

  // One, two, and three.
  frilled_shark: () => inked('sparks',() => scene(['#e9e6f6','#bdb4de','#6a5a9c'],glow(600,380,760,480,p.foam,.8) +
    shape('M1700 -120C1330 -120 1130 -40 1070 60Q1170 90 1150 170Q1110 240 1040 226Q1010 280 1010 330Q1130 340 1130 420Q1110 500 1016 490Q1030 540 1046 576Q1150 590 1140 670Q1120 730 1100 740C1200 860 1400 900 1700 900Z',coat('#4f6a86','#c3ccd6')) + stroke('M1084 72Q1166 96 1146 168Q1108 232 1052 220M1060 582Q1146 596 1134 668Q1118 722 1104 728','#ff7d92',26) + fright(1330,180,88,[-.36,.36]) +
    lunge([[-120,760],[60,420],[340,190],[620,140]],.86,'#9a8dcb') + lunge([[-120,860],[120,780],[380,710],[640,664]],.86,'#7d6fb4') + lunge([[-160,860],[60,640],[400,460],[800,396]],1.2))),

  // Somebody was fishing for something smaller. It was smaller, the last time.
  greenland_shark: () => inked('sparks',() => scene(['#fbfeff','#dff3fa','#bfe3f0'],glow(420,120,760,420,p.foam) + path('M-40 520H1640V840H-40Z','#3f8fb4') +
    at(1110,116,shape('M30 20C-30 -80 -180 -170 -420 -210C-760 -260 -1200 -260 -1700 -200V360C-1200 420 -760 390 -470 330L-120 190C0 130 50 90 30 20Z',coat(old,'#d3d8cb')) + freckles([[-540,-140],[-700,-60],[-640,120],[-300,-130],[-500,40],[-180,-60]],34,stain,.6) + shape('M-60 160Q-260 150 -420 230Q-330 300 -230 290L-90 230Z',coat('#c3cabd','#9aa79b')) + teeth([-90,156],[-400,214],7,-46,12) +
      stroke('M-560 80Q-600 160 -560 260M-620 80Q-660 160 -620 270M-680 80Q-720 160 -680 280',stain,20) + stroke('M-250 100L-150 50M-220 140L-110 90M-560 -40L-450 -90',p.foam,18) + path(ring(-20,40,12),line()) + lidded(-380,-20,102,[.3,-.16],old,.46,24,'#ede6c7') + limbs('M-410 0Q-520 60 -500 150Q-490 190 -540 230','#ef8fac',28),-36) +
    path('M-40 540H1640V840H-40Z','#2a7299').replace('/>',' opacity=".62"/>') + shape('M-40 456H300L372 420L440 470L520 446L560 500L500 556H-40ZM1640 456H1240L1190 420L1130 470L1150 552H1640Z',coat('#fcfff5','#a9d9ec')) + stroke('M150 470L120 540M330 440L350 500M1300 466L1330 540','#8cc4da',12) +
    stroke('M1290 236Q1250 330 1130 366',line(),9) + limbs('M1470 480L1290 236','#b9783c',20) + limbs('M1380 480L1400 380L1430 480','#b9783c',18) + shape(ring(1236,316,34),coat('#e8384a','#8f1c3a'),12) + path('M1203 306A34 34 0 0 1 1269 306Z',p.foam))),

  // Nobody has seen it before 1976. Nobody has seen it now.
  megamouth: () => scene(['#eef7dc','#bfdccb','#7fb0a0'],beams(700,900,5) + glow(800,300,900,480,p.foam,.7) + at(766,320,
      shape('M-560 30L-740 -190Q-660 -210 -600 -180Q-520 -130 -440 -40ZM-560 40L-660 200Q-560 190 -470 60ZM-250 -160L-150 -290L-40 -170ZM-60 130L-260 300L60 200Z',coat(grey)) + shape('M-600 10C-460 -70 -300 -190 -40 -210C180 -230 420 -210 510 -100C570 0 550 170 430 220C240 260 0 230 -160 190C-340 150 -480 90 -600 60Z',coat(grey,pale)) +
      stroke('M80 40Q64 100 80 160M122 40Q106 110 122 176','#5b5270',16) + shape('M180 60C190 -50 330 -80 500 -70C610 -50 630 60 570 140C480 220 300 230 220 180Q170 140 180 60Z',coat('#fffaf6','#cfc0cc')) + path('M224 104Q400 30 586 56Q470 124 224 104Z','#5a2748',line(),12) + lidded(220,-90,78,[-.1,.36],grey,.2,-8,'#d4cb59')) +
    at(-54,0,rock('M700 -40L680 160L720 330L690 520L720 700L690 840H890L870 700L900 520L860 340L890 170L860 -40Z','M700 -40L680 160L720 330L760 300L740 140L770 -40ZM720 330L690 520L720 700L770 690L740 520L760 300Z','M810 40L830 200L800 330M830 420L800 560L830 700','#4a5f58','#86a08e')) + young([[400,640,1,-24],[980,650,1,-22,true],[1226,630,1,-28,true]])),

  // There were three of them. The second has seen nothing.
  sixgill_shark: () => scene(['#cfeee6','#7fc0bc','#2f7a86'],beams(1100,900,5) + glow(1200,300,560,480,p.foam,.8) + at(1470,470,kin([0,-.3],oval(0,56,13,15,p.pupil))) + at(1206,470,kin([-.3,.04],stroke('M-24 62q12 -14 24 0t24 0',line(),11))) +
    limbs('M900 520Q960 600 930 700M940 500Q1020 570 1010 680M970 480Q1070 510 1080 610',milk,24) + shape('M-60 20C160 -20 480 20 780 170C930 250 1010 330 1024 420C1020 500 900 550 760 584C500 680 200 790 -60 810Z',coat(brown,'#d8c49a')) + stroke('M-60 280Q160 212 380 270','#ede0b8',42) +
    stroke('M150 330Q110 450 160 600M216 326Q176 450 226 598M284 330Q244 450 294 590M352 334Q312 450 362 580M420 340Q380 450 430 566M486 350Q450 440 496 550',p.wine,24) +
    path('M600 490Q840 550 1024 420Q1010 520 760 584Q640 566 600 490Z',coat('#e3d2aa','#a98f68'),line(),14) + teeth([690,512],[985,454],7,34,16) + lidded(700,320,92,[.34,.08],bark,.46,8,'#b8e05a')),

  // All teeth, and it goes where he says.
  pilotfish: () => scene(['#8fd0b0','#4f9f86','#1f5f50'],beams(800,900,5) + shape('M800 -160C1240 -160 1590 40 1620 360C1610 700 1240 900 800 900S-10 700 -20 360C10 40 360 -160 800 -160Z',coat('#93a6a6','#e9eee4')) +
    path('M-10 440Q400 250 800 500Q1200 250 1610 440C1580 720 1240 890 800 890S20 720 -10 440Z','#eef1e6').replace('/>',' opacity=".8"/>') + path('M310 600Q800 700 1290 600Q1180 810 800 820T310 600Z','#5a2a42',line(),16) + teeth([350,610],[1250,610],9,64,46) + eye(400,220,122,[.4,.2],p.foam) + eye(1200,220,122,[-.4,.2],p.foam) + at(830,410,pilot([-.3,.04]),-6,.94)),

  // Maren would like it back. It would like to stay.
  remora: () => inked('sparks',() => {
    const b = trunk([[150,190],[420,240],[620,300],[840,384],[1030,410],[1210,420]],[30,58,130,238,230,100]), l = b.on(.82,-.94), r = b.on(.82,.94), f = b.on(.5,-.9), g = b.on(.46,.9), gray = coat('#80778e')
    return scene(['#fbf8ff','#ddd4f2','#a79bd6'],glow(600,200,900,600,p.foam) + at(160,190,shape('M20 -20L-70 -150Q-120 -160 -130 -120L-60 0L-130 110Q-110 150 -60 130L30 20Z',gray) + path('M-70 -150Q-120 -160 -130 -120L-104 -78L-44 -112ZM-130 110Q-110 150 -60 130L-24 86L-90 44Z',p.foam,line(),10),6) +
      at(f.x,f.y,shape('M-60 30L-150 -170L110 40Z',gray),10) + at(g.x,g.y,shape('M-60 -30L-170 180L110 -40Z',gray),10) + shape(b.all,coat('#f4ecf2','#bdb6c6')) + path(b.skin(-.8,-.36,0,.94)+b.skin(.36,.8,0,.94),'#504259') +
      arm([[-80,840],[50,640],[200,470],[310,330],[310,170],[210,120],[150,230],[230,330]],88,34,1) + stroke('M440 150L490 90M540 140L590 80M390 390L420 460M480 430L520 500','#9a8dcb',20) +
      at(1216,420,shape('M-40 -104C40 -130 84 -70 66 0C84 70 40 130 -40 104Z',coat('#f3bccd','#c9859f')) + stroke('M34 -56Q10 0 34 56',line(),14) + stroke('M20 -84h0',p.foam,24)) + eye(l.x,l.y,88,[-.3,.1],p.iris) + eye(r.x,r.y,88,[-.3,-.1],p.iris) + at(836,396,shape(ring(0,0,326,200),coat('#d9cede','#8f86a2'),18) + shape(ring(0,0,262,146),'#4a3d5a') +
        path(Array.from({ length: 6 },(_,i) => { const x = -190+i*72, w = Math.round(134*Math.sqrt(1-(x/262)**2)); return `M${x-18} ${-w}Q${x+12} 0 ${x-18} ${w}H${x+16}Q${x+46} 0 ${x+16} ${-w}Z` }).join(''),'#f4ecf2',line(),9) + stroke('M-272 -76Q-214 -152 -100 -174',p.foam,24),6))
  }),

  // Half of it has been dead for 66 million years. The other half was only asleep.
  coelacanth: () => inked('sparks',() => {
    const crack = 'M720 -40L810 110L710 250L820 400L730 540L840 680L770 840'
    return scene(['#cbb8f0','#7f68b8','#3a2c6a'],glow(1080,360,720,520,'#ffe9c0',.95) + at(770,396,relic(coat(steel,silver),coat(web),p.lilac) + freckles([[120,-60],[70,-150],[70,50],[150,110],[230,-130],[190,10],[250,130],[330,-150],[90,190]],26,p.foam,1) + stroke('M290 -170Q240 0 300 190',p.wine,18) + eye(392,-50,72,[.24,.1],p.iris)) +
      `<clipPath id="stone"><path d="${crack}H-40V-40Z"/></clipPath><g clip-path="url(#stone)">` + path('M-40 -40H900V840H-40Z','#8b8f99') + path('M-40 60Q400 0 900 90V200Q400 120 -40 190ZM-40 480Q400 420 900 520V620Q400 540 -40 600Z','#9ca0aa') +
      at(770,396,relic('#6f747f','#7a7f8a','#b3b8c2') + stroke('M-500 10H60M-380 -84Q-350 0 -380 94M-280 -134Q-250 0 -280 144M-180 -164Q-150 0 -180 174M-80 -174Q-50 0 -80 184M20 -180Q50 0 20 184','#d6dae2',22)) + '</g>' +
      stroke(crack,'#fff0c4',46) + stroke(crack,line(),14))
  }),

  // The last bite is down. It was the one with the opinions.
  black_swallower: () => inked('sparks',() => scene(['#8a6fc0','#4b3a86','#231a4c'],glow(800,460,860,620,'#d2f878',.75) + snow(8) + shape(ring(800,500,570,410),coat('#dcf8cc','#8fd0ac'),20) +
      shape('M1060 470Q1100 330 1210 270Q1290 360 1310 500Q1250 500 1200 560Q1130 620 1060 600Z',coat('#3f625e')) + stroke('M1120 480L1210 340M1140 520L1250 430','#28443f',14) + shape('M330 540C330 380 480 280 680 270C900 260 1090 350 1130 520C1130 700 930 830 700 830C480 830 330 720 330 540Z',coat(bottle,'#cfe2b8')) +
      stroke('M860 330Q930 470 860 620','#35544f',20) + fright(590,470,128,[.1,.14]) + shape('M440 366Q580 270 740 380Q600 340 440 366Z',coat('#3f625e'),12) + stroke('M390 660Q470 580 560 650',line(),26) + shape('M700 640Q700 560 780 560Q800 520 850 560Q910 550 910 620Q940 690 860 710Q720 730 700 640Z',coat('#7fae98')) + stroke('M790 580L800 640M850 584L850 640',line(),12) + stroke('M270 450Q330 260 480 190M1240 710Q1320 620 1330 540',p.foam,32,.9) +
      at(810,160,shape('M-420 10L-620 -110Q-640 -30 -600 20L-660 120Q-520 130 -400 70Z',coat(smoky)) + shape('M-460 30C-300 -90 0 -120 240 -100C400 -84 500 -20 550 20Q560 40 520 50L330 64Q460 90 510 80Q530 120 480 134C300 164 -200 134 -460 80Z',coat(smoky,'#c7b5cf')) + path('M250 60L530 46L500 86L270 104Z','#4a1530') + teeth([270,56],[530,44],6,44) + teeth([500,86],[270,112],6,40) + lidded(270,-20,68,[.06,.34],smoky,.34,6,'#9bdaca')))),

  // For good. She has not been asked.
  anglers_mate: () => scene(['#f6c3de','#a7628e','#3f5a4a'],glow(300,240,760,560,'#ffd9ee',.95) + shape('M1700 -120H820C690 60 640 260 660 440C680 640 750 780 860 920H1700Z',coat('#5a4a62','#3a2f44')) + freckles([[830,90],[790,650],[1200,700],[1440,120],[1420,600]],40,'#3a2f44',.8) + eye(1080,320,206,[-.44,.24],'#e8f7b8') + at(1080,320,shape('M-270 -60Q-20 -160 270 -20Q240 -270 0 -280T-270 -60Z',coat('#5a4a62'))) +
    at(480,384,shape('M-200 -20C-260 -130 -350 -170 -410 -130Q-370 -90 -410 -40Q-360 0 -390 50Q-350 110 -290 90Q-240 60 -190 40Z',coat(rosy,shade)) + stroke('M-230 -16L-360 -110M-236 6L-360 -36M-230 24L-350 60',shade,12) + shape('M-90 -126Q-80 -200 -10 -200Q40 -190 30 -126Z',coat(rosy,shade)) + shape('M-230 0C-206 -106 -100 -150 16 -144C126 -138 180 -80 180 6C180 100 106 152 0 158C-116 158 -212 98 -230 0Z',coat(ash,'#43395a')) +
      path('M100 100L236 60L250 104L208 112L246 154L190 148L200 190L124 160Z',p.foam,line(),11) + shape('M104 -90C176 -130 240 -72 244 4C240 76 176 104 116 76C54 44 46 -50 104 -90Z',coat('#f3bccd','#b9668c')) + path(ring(222,16,13,19),line()) + stroke('M-40 -44Q6 -100 58 -54',line(),24) + shape('M-84 60Q-40 26 0 60Q14 114 -42 126Q-96 114 -84 60Z',coat(rosy,shade)),0,1.12) + young([[300,660,1.25,-10]]) + shape(ring(482,632,40),coat('#f3bccd','#b9668c'),12)),

  // It bites, and is bitten by somebody exactly like it.
  mirrorbelly: () => scene(['#f0f8b8','#a8c46a','#3f6f44'],beams(1200,900,6) + shape('M470 660L590 860H200L310 640ZM220 200Q40 150 -40 270Q40 420 200 470Z',coat(moss)) + shape('M820 30C640 -60 370 -40 240 130C120 310 140 560 300 720Q460 800 670 770Z',coat(olive,moss)) +
    '<defs><path id="glass" d="M830 20C720 0 510 50 430 210C360 400 430 640 590 740C650 790 720 800 750 780C780 560 800 260 830 20Z"/><clipPath id="in"><use href="#glass"/></clipPath></defs>' +
    `<use href="#glass" fill="#c8f3e8" stroke="${line()}" stroke-width="14"/><g clip-path="url(#in)">` + at(788,390,snap(true),0,1,true) + path('M510 -40L680 260L640 270L460 -10Z',p.foam) + '</g>' + stroke('M310 330L250 390L310 440M360 480L300 540L360 590',moss,24) + lidded(456,196,104,[.2,-.06],olive,.24,10,'#e8f7b8') + at(830,390,snap(false))),
}
