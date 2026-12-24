import { along, animal, arm, at, band, beams, coat, eye, freckles, glow, inked, line, oval, p, path, ring, scene, shape, stroke, type At, type Scenes } from '../scenes/kit.ts'
import { face, gape, lidded, rock, sand, snow, spines, surface, trunk } from './kit.ts'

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

/** A small case with two straps and a handle, `0 0` where it hangs from. */
const luggage = stroke('M-52 26Q-50 -30 0 -30T52 26',line(),44) + stroke('M-52 26Q-50 -30 0 -30T52 26',p.cream,20) + shape('M-150 22H150Q178 22 178 52V196Q178 226 150 226H-150Q-178 226 -178 196V52Q-178 22 -150 22Z',coat('#b87843','#7c4626')) +
  stroke('M-168 92H168',line(),8,.5) + path('M-118 22H-70V226H-118ZM70 22H118V226H70Z',p.cream,line(),10) + shape('M-26 74H26V118Q0 136 -26 118Z',p.lemon,10)
/** Woken for this, and not quite awake: the mouth goes on opening, the eyes are not to be opened at all. */
const yawning = () => spines(13,-190,10,350,'#a98aa6',p.cream,1.3) + shape('M190 -10C300 -90 420 -80 452 0C460 60 420 110 340 116C260 120 210 80 180 50Z',coat(p.pink)) + stroke('M240 14L420 -14M246 40L420 50M256 64L380 100',line(),10,.5) +
  face(250,212,'#93788c',p.cream) + at(0,74,gape(116,122,p.cream,'#5a2036')) + path('M-62 142Q0 92 62 142Q40 178 0 178T-62 142Z','#e27c92') + stroke('M-196 -62Q-134 -14 -72 -58M196 -62Q134 -14 72 -58',line(),20) + stroke('M-206 -120Q-150 -160 -84 -140M206 -120Q150 -160 84 -140',line(),13,.6)

const wine = '#8a3f58', plum = '#6b2f63'
/** Her teeth: below a saw of tall blades, above no more than thorns. */
const blades = () => path(Array.from({ length: 7 },(_,i) => { const x = 416+i*48, y = Math.round(350+14*Math.sin(i/2.2)); return `M${x} ${y}L${x+20} ${y-70}L${x+46} ${y+3}Z` }).join(''),p.foam,line(),9) + teeth([770,264],[400,290],8,22)
/** Somebody who has lain in the mud a good while: her light is `lit` on his head, or has not come yet. */
const sleeper = (lit: string, eyes: string) => shape('M-20 -120Q0 -190 60 -180L50 -100Z',lit ? coat(lit,'#5f6a74') : coat('#4d5560')) + shape('M-128 90C-132 -60 -74 -124 0 -128C74 -124 132 -60 128 90Z',lit ? coat('#6f7f86','#39404a') : coat('#4d5560','#2c303a')) +
  (lit && path('M-122 -8C-104 -84 -60 -118 0 -121C60 -118 104 -84 122 -8Q80 -76 0 -80T-122 -8Z',lit)) + eyes + oval(2,40,18,lit ? 15 : 6,p.pupil)
const wakes = (look: At) => eye(-46,-32,42,look,p.foam) + eye(50,-32,42,look,p.foam)

/** Many fine hooks along the lip from `a` to `b`, bent back towards `b`, on the right hand of whoever goes from a to b. */
const hooks = (a: At, b: At, n: number, long: number) => {
  const dx = (b[0]-a[0])/n, dy = (b[1]-a[1])/n, l = Math.hypot(dx,dy), u = -dy/l*long, v = dx/l*long
  const on = (i: number, out: number) => `${Math.round(a[0]+dx*i+u*out)} ${Math.round(a[1]+dy*i+v*out)}`
  return path(Array.from({ length: n },(_,i) => `M${on(i,0)}Q${on(i+.1,.7)} ${on(i+1,1)}Q${on(i+.7,.6)} ${on(i+.9,0)}Z`).join(''),p.foam,line(),6)
}
const slate = '#8f8a9c', opal = '#cfc0d8'
/** The frilled shark from the coil to the jaws in one tone, the corner of its mouth at `x`,`y`: a bite that is over. */
const gone = (neck: readonly At[], x: number, y: number, turn: number, tone: string) => path(band(neck,76,62),tone) +
  at(x,y,path('M170 -110C40 -170 -120 -150 -270 -84Q-310 -56 -290 -36Q-160 -30 0 22L-236 104Q-270 130 -240 150C-120 176 40 170 170 110Z',tone) + path('M190 -140L130 -118L166 -76L120 -40L160 0L120 40L164 78L130 120L190 140L236 0Z',tone),turn,.72)

const old = '#93a29a', stain = '#4c5f5a'

const grey = '#6f6682', pale = '#ede4e9'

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

/** Needles along the lip from `a` to `b`, long and short by turns. */
const needles = (a: At, b: At, n: number, long: number) => path(Array.from({ length: n },(_,i) => { const x = Math.round(a[0]+(b[0]-a[0])*i/n), y = Math.round(a[1]+(b[1]-a[1])*i/n); return `M${x} ${y}l12 ${i%2 ? Math.round(long*.64) : long}l16 ${-(i%2 ? Math.round(long*.64) : long)}Z` }).join(''),p.foam,line(),6)
const smoky = '#7a6a92', bottle = '#4f7a74'
const ash = '#6d6482', rosy = '#a8648c', shade = '#6d3a5e'
const olive = '#d6c648', moss = '#5f8a2a'
/** The striped one as it comes up from below, its nose at 0,0 and its mouth open; `flat` as it hangs in the mirror. */
const rising = (flat: boolean) => path('M0 -10C70 0 150 50 206 130Q256 210 266 380H-266Q-256 210 -206 130C-150 50 -70 0 0 -10Z',flat ? '#7cc7b6' : coat('#7d8987','#eef0e4'),flat ? '#7cc7b6' : line(),14) + stroke('M-216 180L-166 196M-236 236L-176 246M216 180L166 196M236 236L176 246',flat ? '#5aa998' : '#4c5a59',22) +
  path('M-134 146Q0 60 134 146Q150 232 0 238T-134 146Z',flat ? '#3f8d7e' : '#5a2442',flat ? '#3f8d7e' : line(),12) + (flat ? '' : teeth([-122,142],[122,142],7,44,-46) + teeth([110,204],[-110,204],6,32,-28)) + [-1,1].map(s => flat ? oval(s*128,76,42,42,'#d9f8ef') + oval(s*120,64,18,18,'#3f8d7e') : fright(s*128,76,46,[-s*.16,-.36])).join('')

export const shots: Scenes = {
  // Three charge. Between the second and the third a fry has squeezed in, and makes the same face.
  lantern_shark: () => {
    const one = (x: number, y: number, look: At, turn: number, k: number) => at(x,y,'<use href="#three"/>' + glare(look),turn,k)
    return scene(['#5fa65a','#2a6b48','#0f2f27'],`<defs><g id="three">${lantern + growl()}</g></defs>` + glow(800,700,1000,420,'#b8e05a',.7) + one(350,410,[.2,.1],-8,.94) + one(1270,410,[-.2,.1],8,.94) + one(770,384,[.1,.1],0,1.1) + at(1040,560,brave(),6,1.05))
  },

  // Her light goes over the mud, and whoever sank opens his eyes. The first one it has not reached yet.
  kitefin_shark: () => inked('bottom',() => scene(['#3c4454','#5a5460','#8a7848'],path('M-40 640Q300 590 620 640T1240 630T1640 610V840H-40Z','#3d3a47',line(),14) + path('M640 400L500 840H1640V340Z',p.hunt).replace('/>',' opacity=".66"/>') +
    shape('M1210 420L1160 580Q1180 640 1250 620Q1360 560 1430 410Z',coat(plum)) + shape('M1700 -40C1240 -50 860 10 590 104C440 156 322 208 306 262C296 316 350 352 440 372C640 452 960 486 1240 472L1700 446Z',coat(wine,'#5c2540')) +
    path('M1700 210C1300 210 1010 226 800 268Q600 356 380 348Q400 366 446 376C640 452 960 480 1240 464L1700 438Z',coat('#d0fff2','#7fd3c2')) + path('M352 296Q560 270 790 258Q760 356 620 376Q440 384 352 296Z','#4a1530',line(),12) + blades() + stroke('M340 290Q560 260 800 250','#c98aa4',18) +
    stroke('M850 160Q820 232 858 306M910 150Q880 228 918 312M970 142Q940 224 978 314M1030 136Q1000 218 1038 314',line(),18) + path(ring(388,236,14,9),line()) + eye(610,180,78,[-.24,.3],'#f1e769') +
    at(352,690,sleeper('',stroke('M-84 -26Q-46 0 -12 -28M18 -28Q52 0 88 -26',line(),16)),-4,.94) + at(700,706,sleeper('#c9fff0',eye(-46,-32,42,[-.1,-.3],p.foam) + stroke('M14 -30Q50 -8 88 -30',line(),16)),4,.8) + at(1060,690,sleeper('#c9fff0',wakes([-.24,-.3])),0,1.24) +
    path('M-40 752Q200 706 420 740T860 734T1240 742T1640 716V840H-40Z','#575060',line(),14) + path('M500 840Q560 752 760 756T1240 754T1640 730V840Z','#a5e0d2'))),

  // One, two, and three. It was a fine tail.
  frilled_shark: () => inked('sparks',() => {
    const neck: readonly At[] = [[1720,800],[1580,640],[1400,470],[1130,420]], hide = coat(slate,opal), spine = along(neck,6)
    return scene(['#fdfcff','#f0ecfa','#b9addd'],glow(700,380,860,480,p.foam,.9) + gone([[1720,420],[1540,240],[1300,140],[1010,130]],880,142,-4,'#c3b8e8') + gone([[1720,980],[1500,900],[1260,760],[1010,680]],880,664,12,'#a99bd9') +
      shape('M-40 260C120 280 240 330 330 344C400 260 470 130 540 40Q640 20 716 66Q712 100 700 116Q650 104 640 146Q596 148 606 190Q572 216 602 244Q606 286 650 284Q672 312 716 306L720 480Q676 480 654 508Q610 506 606 548Q574 576 604 604Q598 646 642 648Q652 690 702 678Q716 700 716 730Q640 780 540 764C470 680 400 550 330 466C240 480 120 530 -40 550Z',coat('#3f7a70','#8fb89a')) + stroke('M376 350L540 116M404 380L560 260M420 408L640 412M404 436L560 546M376 466L540 690','#255248',14) + freckles([[60,336],[170,354],[280,380]],30,p.leaf,1) +
      shape(band(neck,136,116),hide) + stroke(spine.slice(2,-5).map(s => `M${Math.round(s.x+s.u*114)} ${Math.round(s.y+s.v*114)}Q${Math.round(s.x+s.v*40)} ${Math.round(s.y-s.u*40)} ${Math.round(s.x-s.u*114)} ${Math.round(s.y-s.v*114)}`).join(''),'#6a6478',14) +
      [250,184,118].map(x => at(930+x,414,shape('M20 -160L-52 -130L-10 -100L-64 -66L-16 -34L-70 4L-18 34L-66 72L-12 100L-46 146L40 170Q70 0 20 -160Z',coat('#e2384c','#a81f38'),12),4)).join('') +
      at(930,402,path('M-90 -30Q-150 40 -84 74L10 20Z','#4a1530') + shape('M70 150C-60 210 -220 214 -322 166Q-352 140 -318 116Q-160 110 0 22L80 40Z',coat(opal,'#a79cb8')) + shape('M80 -140C-20 -200 -190 -190 -330 -112Q-372 -82 -346 -50Q-180 -44 0 22L90 60Z',hide) +
        hooks([-322,-46],[-30,8],11,54) + hooks([-20,40],[-296,120],10,46) + eye(-90,-96,50,[-.2,.1],'#d2f878') + path(ring(-296,-96,13,9),line())))
  }),

  // Somebody was fishing for something smaller. It was smaller, the last time.
  greenland_shark: () => inked('sparks',() => scene(['#fbfeff','#dff3fa','#bfe3f0'],glow(420,120,760,420,p.foam) + path('M-40 520H1640V840H-40Z','#3f8fb4') +
    at(1110,116,shape('M30 20C-30 -80 -180 -170 -420 -210C-760 -260 -1200 -260 -1700 -200V360C-1200 420 -760 390 -470 330L-120 190C0 130 50 90 30 20Z',coat(old,'#d3d8cb')) + freckles([[-540,-140],[-700,-60],[-640,120],[-300,-130],[-500,40],[-180,-60]],34,stain,.6) + shape('M-60 160Q-260 150 -420 230Q-330 300 -230 290L-90 230Z',coat('#c3cabd','#9aa79b')) + teeth([-90,156],[-400,214],7,-46,12) +
      stroke('M-560 80Q-600 160 -560 260M-620 80Q-660 160 -620 270M-680 80Q-720 160 -680 280',stain,20) + stroke('M-250 100L-150 50M-220 140L-110 90M-560 -40L-450 -90',p.foam,18) + path(ring(-20,40,12),line()) + lidded(-380,-20,102,[.3,-.16],old,.46,24,'#ede6c7') + limbs('M-410 0Q-520 60 -500 150Q-490 190 -540 230','#ef8fac',28),-36) +
    path('M-40 540H1640V840H-40Z','#2a7299').replace('/>',' opacity=".62"/>') + shape('M-40 456H300L372 420L440 470L520 446L560 500L500 556H-40ZM1640 456H1240L1190 420L1130 470L1150 552H1640Z',coat('#fcfff5','#a9d9ec')) + stroke('M150 470L120 540M330 440L350 500M1300 466L1330 540','#8cc4da',12) +
    stroke('M1290 236Q1250 330 1130 366',line(),9) + limbs('M1470 480L1290 236','#b9783c',20) + limbs('M1380 480L1400 380L1430 480','#b9783c',18) + shape(ring(1236,316,34),coat('#e8384a','#8f1c3a'),12) + path('M1203 306A34 34 0 0 1 1269 306Z',p.foam))),

  // Nobody has seen it before 1976. Nobody has seen it now.
  megamouth: () => {
    const fin = coat('#645b78')
    return scene(['#f2fbfb','#c4e5ee','#86b8cd'],beams(800,900,5) + glow(700,300,900,480,p.foam,.8) + shape('M990 130L1050 16Q1100 6 1120 56L1150 170Z',fin) + shape('M880 120C1060 80 1250 140 1320 280C1360 390 1300 480 1180 510C1060 530 960 510 880 470Z',coat(grey,pale)) +
      rock('M810 -40L826 160L800 330L824 520L804 700L820 840H952L936 660L958 500L934 300L954 140L932 -40Z','M810 -40L826 160L800 330L840 300L864 130L846 -40ZM800 330L824 520L804 700L846 660L866 480L840 300Z','M900 60L890 200L912 290M908 420L892 560L906 680','#9db1a4','#c6d4c2') +
      shape('M1316 268C1390 420 1290 600 1060 588Q980 584 920 562L784 602Q736 600 746 560L828 500L776 420Q762 378 804 384L930 476C1100 540 1330 480 1316 268Z',fin) +
      shape('M832 110C700 50 540 60 430 130C330 200 300 300 330 400C360 500 480 540 600 536C700 532 770 510 830 480Q810 300 832 110Z',coat(grey,pale)) + stroke('M786 316Q768 386 790 452M748 342Q732 400 750 460',line(),14) +
      shape(ring(508,376,202,116),coat('#fffaf6','#cfc0cc')) + path('M356 390Q440 356 510 370T664 366Q600 416 520 412T356 390Z','#5a2748',line(),12) + eye(684,204,84,[.36,.16],p.iris) + shape('M720 446Q780 326 910 306Q966 308 940 342L900 360Q930 388 880 406Q810 446 730 482Z',fin) +
      young([[1210,660,.66,4,true],[960,656,1,2,true],[600,634,1.5,2,true]]))
  },

  // There were three of them. The second has seen nothing.
  sixgill_shark: () => scene(['#cfeee6','#7fc0bc','#2f7a86'],beams(1100,900,5) + glow(1200,300,560,480,p.foam,.8) + at(1470,470,kin([0,-.3],oval(0,56,13,15,p.pupil))) + at(1206,470,kin([-.3,.04],stroke('M-24 62q12 -14 24 0t24 0',line(),11))) +
    limbs('M900 520Q960 600 930 700M940 500Q1020 570 1010 680M970 480Q1070 510 1080 610',milk,24) + shape('M-60 20C160 -20 480 20 780 170C930 250 1010 330 1024 420C1020 500 900 550 760 584C500 680 200 790 -60 810Z',coat(brown,'#d8c49a')) + stroke('M-60 280Q160 212 380 270','#ede0b8',42) +
    stroke('M150 330Q110 450 160 600M216 326Q176 450 226 598M284 330Q244 450 294 590M352 334Q312 450 362 580M420 340Q380 450 430 566M486 350Q450 440 496 550',p.wine,24) +
    path('M600 490Q840 550 1024 420Q1010 520 760 584Q640 566 600 490Z',coat('#e3d2aa','#a98f68'),line(),14) + teeth([690,512],[985,454],7,34,16) + lidded(700,320,92,[.34,.08],bark,.46,8,'#b8e05a') + path(ring(950,360,16,10),line()) + stroke('M830 236L890 290M866 226L922 278M560 214L600 200','#c9a987',12)),

  // Down out of the light with everything it owns. It has met somebody it knows on the way, and that one was asleep.
  homesick_eel: () => {
    const b = trunk([[470,236],[420,300],[470,356],[590,330],[720,268],[860,270],[960,360],[1040,470],[1180,520],[1300,500]],[12,26,42,58,74,84,90,92,88,70])
    const { x, y, turn } = b.on(.62), belly = '#d9dfe0'
    return scene(['#eafbff','#8fcfe0','#2f7f9c'],surface(330,-30,300,'#ffffff') + beams(330,900,6) + at(270,270,yawning(),-8,.72) + path(b.skin(-1.5,1.5,.18,.98),coat('#54616b')).replace('/>',` stroke="${line()}" stroke-width="14"/>`) +
      shape(b.all,coat('#7d8c97','#5c6a75')) + path(b.skin(.35,.94,.04,.97),belly) + shape(b.skin(-1.12,1.12,.585,.645),p.cream,12) + at(x-10,y+76,luggage,-6,1) +
      at(1290,500,shape('M-90 -96C10 -150 170 -120 262 -20Q286 20 250 44C170 110 10 124 -90 84Q-120 0 -90 -96Z',coat('#7d8c97','#5c6a75')) + path('M250 40C170 106 10 118 -86 80Q-30 40 80 44Q180 46 250 40Z',belly) + stroke('M252 34Q150 50 70 30',line(),13) +
        eye(66,-40,60,[.12,.16],p.iris) + shape('M-14 -40Q14 -120 134 -112Q50 -92 -14 -40Z','#54616b',10),12))
  },

  // All teeth, and it goes where he says.
  pilotfish: () => scene(['#8fd0b0','#4f9f86','#1f5f50'],beams(800,900,5) + shape('M800 -160C1240 -160 1590 40 1620 360C1610 700 1240 900 800 900S-10 700 -20 360C10 40 360 -160 800 -160Z',coat('#93a6a6','#e9eee4')) +
    path('M-10 440Q400 250 800 500Q1200 250 1610 440C1580 720 1240 890 800 890S20 720 -10 440Z','#eef1e6').replace('/>',' opacity=".8"/>') + path('M310 600Q800 700 1290 600Q1180 810 800 820T310 600Z','#5a2a42',line(),16) + teeth([350,610],[1250,610],9,64,46) + eye(400,220,122,[.4,.2],p.foam) + eye(1200,220,122,[-.4,.2],p.foam) + at(830,410,pilot([-.3,.04]),-6,.94)),

  // Maren would like it back. It would like to stay.
  remora: () => inked('sparks',() => {
    const b = trunk([[360,640],[490,604],[700,548],[880,504],[1050,476],[1170,476],[1296,498]],[28,38,54,78,106,92,14])
    return scene(['#fbf8ff','#ddd4f2','#a79bd6'],glow(500,560,900,500,p.foam) + shape('M860 440Q820 360 850 320H1220Q1260 370 1210 430Z',coat('#80778e')) + shape(ring(1036,312,214,70),coat('#d9cede','#8f86a2'),16) + path(ring(1036,308,176,50),'#504259') +
      stroke(Array.from({ length: 9 },(_,i) => { const x = -136+i*34; return `M${1036+x+4} 290L${1036+x-6} ${308+Math.round(44*Math.sqrt(1-(x/176)**2))}` }).join(''),'#f4ecf2',14) +
      shape('M-60 -60H1660V180C1470 196 1360 220 1300 290Q1270 336 1234 322Q1036 280 838 322Q802 336 772 290C710 220 600 230 420 240C240 246 80 236 -60 210Z',coat('#7a6cab','#c5b8e6')) + stroke('M-40 150Q300 194 640 170Q820 164 896 268M-40 90Q360 140 700 110Q900 100 990 250M-40 30Q400 80 800 50Q1020 40 1070 240M1640 110Q1330 110 1230 268M1640 50Q1250 50 1150 250','#5b4e8c',14) +
      arm([[436,530],[500,600],[550,650]],44,44,0) + at(372,642,shape('M20 -24L-70 -130Q-120 -150 -130 -104L-60 0L-110 104Q-90 150 -46 124L30 24Z',coat('#504259')) + path('M-70 -130Q-120 -150 -130 -104L-104 -66L-44 -98ZM-110 104Q-90 150 -46 124L-14 84L-80 44Z',p.foam,line(),10),-18) +
      shape(b.all,coat('#f6eff4','#cbbfd2')) + path(b.skin(-1,-.62,.1,.86),'#80778e') + path(b.skin(-.3,.3,0,.98),'#504259') + shape(b.all,'none') +
      eye(1122,472,62,[-.3,.2],p.iris) + stroke('M1282 508Q1240 514 1210 536',line(),12) + arm([[290,900],[380,790],[444,680],[432,524]],64,46) + arm([[560,650],[524,566],[544,456],[620,420],[670,470]],46,18))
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
      at(780,160,shape('M-420 10L-620 -110Q-640 -30 -600 20L-660 120Q-520 130 -400 70Z',coat(smoky)) + shape('M-460 30C-300 -90 0 -120 240 -100C400 -84 500 -20 550 20Q560 40 520 50L330 64Q460 90 510 80Q530 120 480 134C300 164 -200 134 -460 80Z',coat(smoky,'#c7b5cf')) + path('M250 58L540 42L520 90L280 110Z','#4a1530',line(),10) + needles([282,52],[540,40],5,66) + needles([312,108],[530,86],4,-46) + eye(262,-22,66,[.02,.32],'#9bdaca')))),

  // For good. She has not been asked.
  anglers_mate: () => scene(['#f6c3de','#a7628e','#3f5a4a'],glow(300,240,760,560,'#ffd9ee',.95) + shape('M1700 -120H820C690 60 640 260 660 440C680 640 750 780 860 920H1700Z',coat('#5a4a62','#3a2f44')) + freckles([[830,90],[790,650],[1200,700],[1440,120],[1420,600]],40,'#3a2f44',.8) + eye(1080,320,206,[-.44,.24],'#e8f7b8') + stroke('M850 150Q1000 30 1240 90M870 540Q1000 640 1200 610','#2f2539',22) +
    at(480,384,shape('M-200 -20C-260 -130 -350 -170 -410 -130Q-370 -90 -410 -40Q-360 0 -390 50Q-350 110 -290 90Q-240 60 -190 40Z',coat(rosy,shade)) + stroke('M-230 -16L-360 -110M-236 6L-360 -36M-230 24L-350 60',shade,12) + shape('M-90 -126Q-80 -200 -10 -200Q40 -190 30 -126Z',coat(rosy,shade)) + shape('M-230 0C-206 -106 -100 -150 16 -144C126 -138 180 -80 180 6C180 100 106 152 0 158C-116 158 -212 98 -230 0Z',coat(ash,'#43395a')) +
      path('M100 100L236 60L250 104L208 112L246 154L190 148L200 190L124 160Z',p.foam,line(),11) + shape('M104 -90C176 -130 240 -72 244 4C240 76 176 104 116 76C54 44 46 -50 104 -90Z',coat('#f3bccd','#b9668c')) + path(ring(222,16,13,19),line()) + stroke('M-40 -44Q6 -100 58 -54',line(),24) + shape('M-84 60Q-40 26 0 60Q14 114 -42 126Q-96 114 -84 60Z',coat(rosy,shade)),0,1.12) + young([[300,660,1.25,-10]]) + shape(ring(482,632,40),coat('#f3bccd','#b9668c'),12)),

  // It does nothing. It only shows him.
  mirrorbelly: () => scene(['#eef7b4','#b9d47e','#6f9a58'],glow(900,640,900,300,'#f4ffe2',.9) + at(110,0,shape('M1100 30L1180 -90H1500L1460 50Z',coat(moss)) + shape('M1700 20C1300 -10 900 20 660 80C440 110 250 180 160 260Q130 300 170 320L1700 390Z',coat(olive,moss)) + shape('M430 280L456 170H630L656 280Z',coat(olive)) + eye(476,150,66,[.02,-.26],'#e8f7b8') + stroke('M200 290Q250 280 290 240M900 100L860 150L900 200M1040 80L1000 140L1040 200M1180 80L1140 140L1180 200M1320 90L1280 140L1320 190',moss,24) +
    '<defs><path id="glass" d="M160 306C500 240 1100 236 1700 242V440C1200 474 640 470 380 410Q230 370 160 306Z"/><clipPath id="in"><use href="#glass"/></clipPath></defs>' + `<use href="#glass" fill="#c8f3e8"/><g clip-path="url(#in)">` + `<g transform="translate(920 452) scale(1 -.84)">${rising(true)}</g>` + path('M560 190L460 510H540L640 190ZM670 190L570 510H596L696 190Z',p.foam) + `</g><use href="#glass" fill="none" stroke="${line()}" stroke-width="14"/>` +
    eye(552,170,78,[.02,-.26],'#e8f7b8') + at(920,478,rising(false)))),

  // All it has ever seen of anybody is their underside.
  stargazer: () => scene(['#7fa7b4','#9fb3a4','#d9c79a'],inked('bottom',() => path('M-20 250Q400 330 800 300T1620 270V820H-20Z','#d8c594') + at(0,150,sand('#a88e5e','#fbf0cc',5)) +
    // Whoever it is passes over: a white belly, and what hangs from it.
    shape('M-40 -40H1640V60Q1300 190 860 196Q360 196 -40 90Z',coat('#eef3ee','#b9c8c8'),16) + path('M-40 -40H1640V-6Q1000 60 -40 14Z','#5f7f90') + shape('M520 150Q470 270 330 330Q400 190 420 130ZM980 160Q1050 280 1200 320Q1120 190 1100 130Z',coat('#5f7f90','#8aa5b0')) + stroke('M660 60Q640 110 664 150M720 64Q700 114 724 158M780 66Q760 118 784 160',line(),12,.7) +
    oval(800,560,640,190,'#8f7a50',.35) + shape('M250 600C240 440 460 360 800 360S1360 440 1350 600Q1300 740 800 750T250 600Z',coat('#b8a47a','#8d7a56')) + freckles([[380,520],[440,630],[330,600],[1200,530],[1270,610],[1150,650],[680,400],[930,404]],30,'#efe0b4',.85) +
    [560,1040].map((x,i) => shape(ring(x,446,112,96),coat('#b8a47a','#8d7a56')) + eye(x,430,80,[i ? -.08 : .08,-.3],p.iris) + path(`M${x-42} 392Q${x} 360 ${x+44} 390Q${x+6} 384 ${x-42} 392Z`,p.foam)).join('') +
    // Its corners go down as far as they can.
    shape('M430 700Q520 560 800 548Q1080 560 1170 700Q1000 630 800 628T430 700Z',coat('#7a3f52','#57283c')) + stroke('M430 700Q520 560 800 548Q1080 560 1170 700',line(),44) + stroke('M430 700Q520 560 800 548Q1080 560 1170 700','#cbb488',22) +
    stroke([500,570,640,720,800,880,960,1030,1100].map((x,i) => { const y = [632,592,572,560,556,560,572,592,632][i]!; return `M${x} ${y}l${Math.round((800-x)*-.05)} 46` }).join(''),'#f8ecc8',13) + path('M-20 740Q300 690 560 730T1100 726T1620 720V820H-20Z','#cdb884'))),
}
