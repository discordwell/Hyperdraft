import { along, at, band, beams, blob, coat, eye, freckles, glow, line, oval, p, path, ring, scene, shape, stroke, type At, type Scenes } from '../scenes/kit.ts'
import { both, dust, face, jaw, lidded, rock, sand, spines, trunk } from './kit.ts'

const stone = '#866984', web = '#60485f', bar = '#7b2f4e'
const skin = '#e9d2d4', lemon = '#e5d53d', gold = '#b9a32a'

/** A rockfish's face, its two hands against the rock. */
const wedged = () => both('hand',shape('M230 50C330 -44 462 -4 474 64Q504 112 446 136Q464 180 404 190Q390 232 326 218Q230 214 180 154Z',coat(p.pink)) + stroke('M250 96L434 58M250 118L424 126M246 140L382 180',web,12)) +
  face(320,216,stone,p.cream) +
  both('bars',path('M34 -204Q104 -130 40 -56Q6 -130 34 -204ZM292 -84Q220 20 276 114Q330 14 292 -84Z',bar)) +
  jaw(250,92,230,p.cream,'#d9bfa0') + freckles([[-120,150],[-60,184],[50,170],[120,146],[-10,206]],15,stone,.8) +
  path(ring(-26,-6,9,12)+ring(26,-6,9,12),line()) + lidded(-164,-62,96,[.22,.06],stone,.24,12) + lidded(164,-62,96,[.22,.06],stone,.24,-12)
/** The front of somebody larger who has bitten on a spine. */
const sore = () => shape('M700 -330C420 -330 150 -230 40 -90Q-30 0 40 80Q120 150 260 160L420 210Q560 300 700 330Z',coat('#6f8aa6','#d3dee2')) +
  path('M150 146Q300 150 420 206Q560 280 700 310V200Q520 170 420 130Q300 90 150 146Z','#7a2f4c',line(),10) + path('M250 128L280 186L316 130ZM350 128L392 200L426 142Z',p.foam,line(),8) +
  oval(330,-120,74,74,line()) + oval(330,-120,62,62,p.foam) + oval(318,-114,24,24,p.pupil) + stroke('M236 -206Q300 -250 380 -226',line(),16) +
  path('M46 -74C82 -112 132 -106 142 -50C152 20 112 68 66 74Q10 4 46 -74Z','#e0454f') + oval(94,-62,20,14,'#ffb0a8') + shape('M92 -2L-70 -62L74 -42Z',web,10)

const feeler = (points: readonly At[]) => shape(band(points,24,15),lemon) + path(along(points,2).slice(1,-1).map(({ x,y }) => ring(Math.round(x),Math.round(y),12,10)).join(''),'#f6ee9c') + shape(ring(points.at(-1)![0],points.at(-1)![1],25),lemon)
const paddle = shape('M40 20C40 -90 -40 -200 -150 -220Q-184 -194 -166 -160Q-200 -136 -160 -100Q-170 -50 -90 20Z',coat(lemon,gold)) + stroke('M16 -20L-138 -196M-6 -10L-146 -136M-30 -4L-134 -74',gold,10)
const fork = shape('M30 -14C-40 -40 -110 -160 -230 -190C-210 -110 -170 -50 -160 0C-170 50 -200 110 -214 200C-110 160 -40 50 30 14Z',coat(lemon,gold)) + stroke('M-10 -14L-196 -160M-10 14L-182 164M-30 -8L-160 -84M-30 8L-160 90',gold,10)

/** A small scallop lying open to us, `r` across half of it. */
const scallop = (x: number, y: number, r: number, color: string, turn = 0) => at(x,y,
  shape('M-26 86L-44 60C-120 20 -120 -80 0 -100C120 -80 120 20 44 60L26 86Z',coat(color,'#ffe9d8')) + stroke('M0 56V-82M-16 56L-52 -66M16 56L52 -66M-28 54L-88 -26M28 54L88 -26',line(),8,.55),turn,r/100)

/** The two animals the others are drawn after: every one of them is in the first deck, so these come with the fight (scenes/index.ts). */
export const shots: Scenes = {
  // Wedged in a crack, every spine up; whoever bit it wishes he had not.
  rockfish: () => scene(['#e6fbff','#9adcea','#3c93b4'],beams(760,700,6,120) + glow(650,300,620,420,p.foam,.9) + at(626,540,spines(15,-194,14,440,web,'#a98aa6',1.32)) +
    rock('M-40 -40H190L150 90L250 210L160 380L240 520L330 640L640 730L1000 640L1090 520L1180 400L1110 230L1230 90L1170 -40H1640V840H-40Z',
      'M1230 90L1110 230L1180 400L1250 330L1210 236L1310 120ZM1170 -40L1230 90L1310 120L1280 -40ZM1000 640L640 730L700 770L1030 700L1120 590L1090 520ZM150 90L250 210L180 236L70 130ZM160 380L240 520L190 560L70 420ZM240 690L330 640L640 730L520 770Z',
      'M70 130L-20 180M70 420L-20 470M190 560L240 690L160 820M1250 330L1300 480L1230 640L1300 800M1310 120L1430 60M520 770L560 820') +
    at(626,484,wedged()) + at(1176,414,sore()) + stroke('M1190 530L1146 578M1290 590L1270 646',p.foam,18),p.foam),
  // From right above: the dust parts, and there is something under either whisker. He takes one.
  goatfish: () => {
    const body = trunk([[190,590],[330,500],[500,456],[690,440],[880,396]],[17,50,84,106,115,110,90,40])
    const on = (t: number, k: number, art: string, flip = false) => { const { x,y,turn } = body.on(t,k); return at(x,y,flip ? `<g transform="scale(1 -1)">${art}</g>` : art,turn,.95) }
    const look = (k: 1|-1) => { const { x,y } = body.on(.82,k*.94); return eye(x,y,56,[.2,.04]) }
    return scene(['#cfd08e','#aebc78','#86a873'],sand('#7d9a66','#eef0b8') + path(body.all,'#2c5a44').replace('/>',' opacity=".5" transform="translate(30 104)"/>') +
      dust([[985,176,50],[1080,132,84],[1215,164,104],[1335,262,112],[1390,410,88],[1340,556,112],[1200,650,92],[1080,690,64],[980,700,40],[1470,310,46],[1476,520,40]],'#dccf98','#f6efc8','#a39a62') +
      path(blob([[980,410],[1030,260],[1170,220],[1300,310],[1310,470],[1190,590],[1040,560]]),'#66805a') + shape(blob([[1096,300],[1110,236],[1190,214],[1262,250],[1256,310],[1170,336]]),coat('#6f7f9a','#c3ccd6')) + scallop(1180,440,92,'#ef6f5a',14) + path(blob([[1070,510],[1160,486],[1270,496],[1280,566],[1170,592],[1076,580]]),'#f6efc8') +
      feeler([[820,400],[880,270],[980,196],[1060,206],[1118,262]]) + feeler([[830,420],[910,560],[1030,600],[1116,510]]) +
      on(0,0,fork) + on(.62,-.8,paddle) + on(.62,.8,paddle,true) + shape(body.all,coat(skin,'#c79aa6')) + path(body.skin(-.84,-.5,.02,.78)+body.skin(.5,.84,.02,.78),lemon) +
      on(.52,0,shape('M100 0Q20 -46 -80 -30L-150 -50L-120 0Q-20 24 100 0Z',coat(lemon,gold),10)) + on(.2,0,shape('M50 0Q0 -24 -50 -14L-84 -26L-70 2Q-10 16 50 0Z',coat(lemon,gold),10)) + look(1) + look(-1) + on(.955,0,path(ring(0,-18,7)+ring(0,18,7),line())))
  },
}
