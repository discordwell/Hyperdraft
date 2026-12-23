import { along, animal, arm, at, band, beams, burst, coat, cord, eye, freckles, glow, ground, inked, lilac, line, oval, p, path, ring, scene, shape, stroke, type At, type Scenes } from '../scenes/kit.ts'
import { both, dust, lidded } from './kit.ts'

const { round } = Math

/** An arm without suckers. */
const limb = (points: readonly At[], r0: number, r1: number, skin: string, width = 14) => shape(band(points,r0,r1),skin,width)
/** `n` bars across such an arm, or across anything that lies along a line. */
function hoops(points: readonly At[], r0: number, r1: number, n: number, color: string) {
  const s = along(points,24), last = s.length-1
  const side = (i: number, k: number) => { const q = s[Math.min(last,round(i))]!, r = (r0+(r1-r0)*q.t)*k; return `${round(q.x+q.u*r)} ${round(q.y+q.v*r)}` }
  const bars = Array.from({ length: n },(_,i) => { const a = (i+.25)/n*last, b = (i+.78)/n*last, m = (a+b)/2; return `M${side(a,1)}L${side(m,1)}L${side(b,1)}L${side(b,-1)}L${side(m,-1)}L${side(a,-1)}Z` })
  return path(bars.join(''),color)
}
const faint = (art: string, a: number) => `<g opacity="${a}">${art}</g>`
/** What of `art` lies inside `d`; `id` names it in this picture. */
const within = (id: string, d: string, art: string) => `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${art}</g>`
/** A round eye with a tall pupil in a pale ring, that looks towards `u`,`v`. */
const startled = (x: number, y: number, r: number, u: number, v: number) => oval(x,y,r*1.16,r*1.22,line()) + oval(x,y,r,r*1.06,'#f3e9d0') + oval(x+u*r,y+v*r,r*.5,r*.7,p.pupil) + oval(x+u*r-r*.18,y+v*r-r*.32,r*.2,r*.17,p.foam)
/** One of the small ones that swim with us, looking to the right. */
const small = (color: string, belly: string) => shape('M-110 0C-60 -70 50 -76 110 0C50 70 -60 66 -110 0ZM-96 0L-170 -56L-156 0L-170 56Z',coat(color,belly),12) + oval(54,-12,29,29,line()) + oval(54,-12,22,22,p.foam) + oval(60,-10,12,12,p.pupil)

const apricot = '#db9679', crust = '#a85a48'
const mother = { back: '#b37cb9', light: '#e3bfec', dark: '#9763a2', cup: p.cream }, warm = '#f2b978', eggs = '#fdf6d8'
const slate = { back: '#969bb8', light: p.pearl, dark: '#637996', cup: p.pearl }
const red = '#c42d42', bar = '#85513a'

const egg = (x: number, y: number, k: number, turn = 0) => at(x,y,shape('M0 -116C70 -116 100 -30 100 20C100 80 55 100 0 100S-100 80 -100 20C-100 -30 -70 -116 0 -116Z',coat(eggs,warm)) + oval(-30,2,15,18,p.pupil) + oval(30,2,15,18,p.pupil),turn,k)
/** Out years too early, the lid of the egg still on. */
const early = () => arm([[-60,30],[-150,0],[-190,-90],[-150,-130]],26,9,0,mother) + arm([[60,30],[150,0],[190,-90],[150,-140]],26,9,0,mother) +
  shape('M0 -150C100 -150 130 -70 112 0C100 60 60 90 0 90S-100 60 -112 0C-130 -70 -100 -150 0 -150Z',coat('#c58fcb','#9763a2')) + eye(-50,-18,43,[.1,-.1],'#f8cf55') + eye(50,-18,43,[-.1,-.1],'#f8cf55') +
  shape('M-120 -76L-128 -130C-110 -210 -50 -236 0 -236S110 -210 128 -130L116 -84L74 -112L40 -78L0 -110L-36 -76L-78 -110Z',coat(eggs,warm)) +
  shape('M-140 70L-104 40L-66 78L-26 44L14 80L54 44L96 78L138 48C150 150 90 214 0 214S-150 160 -140 70Z',coat(eggs,warm))

/** The turncoat from the side: clear as glass, or as the light turns it, red and twice the animal. */
function turncoat(lit: boolean) {
  const skin = lit ? coat('#d5354a','#8e1f3c') : coat('#a7cdc2','#4d8796'), k = lit ? 1.35 : 1
  const spots = [[300,250,34],[420,210,26],[230,380,38],[300,520,34],[420,580,26],[540,260,28],[560,520,36],[400,370,30],[540,400,24],[180,300,20]] as const
  return ([[[900,330],[1080,180],[1260,130],[1420,60]],[[920,480],[1080,620],[1240,660],[1400,740]],[[930,360],[1120,290],[1300,290],[1440,220],[1500,260]],[[930,440],[1120,480],[1300,500],[1420,590],[1500,560]],[[940,400],[1140,380],[1330,390],[1540,400]]] as const).map(a => limb(a,40*k,16*k,skin)).join('') +
    shape('M960 300C1010 380 1010 440 960 510C880 580 740 560 660 600C480 680 180 660 130 430C90 200 330 100 520 130C680 150 780 240 860 240Q930 250 960 300Z',skin) +
    (lit ? '' : spots.map(([x,y,r]) => oval(x,y,r,r,red)).join(''))
}

const banded = (points: readonly At[], r0: number, r1: number, n: number) => limb(points,r0,r1,coat(p.cream,'#c9b48e')) + hoops(points,r0-6,r1-4,n,bar)
/** Eight arms that would like to be a rockfish: four are its spines, two its tail, one its fin. */
function pretender() {
  const body = 'M-300 20C-240 -150 -90 -230 60 -220C210 -210 320 -110 380 20C330 140 210 220 60 220C-90 220 -240 150 -300 20Z'
  return ([[-150,-150,-200,-320],[-60,-190,-80,-370],[40,-205,50,-390],[140,-190,170,-360]] as const).map(([x,y,u,v]) => banded([[x,y],[(x+u)/2-14,(y+v)/2],[u,v+20],[u+46,v],[u+56,v+44]],36,12,4)).join('') +
    banded([[-240,0],[-400,-90],[-480,-200],[-420,-270],[-370,-220]],56,16,5) + banded([[-240,40],[-400,120],[-490,220],[-430,300],[-370,250]],56,16,5) +
    within('body',body,path(body,coat(p.cream,'#c9b48e')) + path('M-230 -240Q-160 0 -230 260L-150 260Q-80 0 -150 -240ZM-60 -260Q10 0 -60 260H40Q110 0 40 -260ZM130 -260Q190 0 130 260H210Q260 0 210 -260Z',bar)) + shape(body,'none') +
    banded([[40,90],[-30,190],[-120,220],[-150,150]],46,16,4) + eye(200,-60,78,[.24,.06],p.lemon) + shape('M150 -130L120 -240L190 -150ZM230 -140L260 -240L270 -120Z',coat(bar)) + stroke('M296 76Q340 56 366 34',line(),14)
}

export const shots: Scenes = {
  // Plop. Something had been lying there, and squeezes out from under him.
  flapjack_octopus: () => scene(['#a99ad8','#7d6bb4','#5b4a90'],inked('sparks',() => ground(560,'#8f79b8','#4b3a74') +
    dust([[120,570,84],[30,610,60],[230,530,56],[1430,590,84],[1530,630,64],[1500,540,50]],'#a48fcb','#cbbbe6','#6a559a') +
    oval(1200,560,134,134,line()) + oval(1200,560,120,120,'#b7a2ea') + oval(1200,560,96,96,'#d6c8f8') + oval(1172,526,58,54,'#efe8ff') + oval(1246,490,20,16,p.foam) +
    limb([[560,330],[500,230],[460,140],[490,70]],54,40,coat(apricot,crust)) + limb([[840,330],[910,240],[1000,220],[1070,300]],54,36,coat(apricot,crust)) +
    shape('M60 640C160 620 220 520 420 480C500 464 530 420 550 370C590 270 810 270 850 370C870 420 900 460 970 472C1090 492 1150 520 1190 600Q1180 680 1100 676Q1060 740 960 704Q860 750 750 706Q630 752 520 704Q400 748 310 694Q200 730 130 680Q80 700 60 640Z',coat(apricot,'#efc59a')) +
    stroke('M460 510Q330 560 290 660M600 500Q540 600 520 680M800 500Q860 600 760 690M930 510Q1030 550 1050 640',crust,14,.6) +
    startled(600,330,92,.2,-.02) + startled(800,330,92,.24,.02) + stroke('M500 244Q546 190 620 206M898 244Q858 190 782 206',line(),18) +
    stroke('M170 450L124 386M262 408L240 338M1330 440L1372 380M1240 392L1262 330',p.foam,18)),p.lilac),
  // The brood is not due for years.
  pearl_octopus: () => scene(['#6f7f86','#b39a6a','#ffd768'],inked('bottom',() => glow(1000,560,760,500,'#fff0a0') +
    shape('M-60 -60H1100C1160 120 1080 300 900 380C700 470 420 560 200 720L-60 760Z',coat(mother.back,'#8a5596')) + freckles([[160,120],[240,560],[90,640],[980,70],[1000,190],[120,480],[330,90]],38,'#7c4a8a',.6) +
    lidded(600,236,170,[.26,.24],'#a96fb0',.12,9,'#f8cf55') + arm([[1100,-40],[1400,60],[1500,330],[1420,600],[1500,760]],100,60,1,mother) +
    egg(330,690,1.4,-8) + egg(620,724,1.34) + egg(1320,712,1.36,8) + at(980,536,early(),5,1.3)),'#fff0a0'),
  // Somebody stung the little one.
  blanket_octopus: () => scene(['#f4e08e','#a9b27a','#4f7d74'],glow(800,400,900,520,'#fff3b0',.7) + at(800,40,
    both('wing',shape('M-20 200Q300 40 720 -20Q690 160 790 280Q640 350 660 500Q500 490 440 640Q330 580 220 720Q100 640 -20 700Z',coat('#b82f4f','#7e1f45')) + stroke('M150 300Q420 180 690 260M140 380Q360 330 610 470M120 440Q300 440 420 600',"#7e1f45",14,.6) +
      ([[250,226,72,50],[440,176,62,42],[610,140,44,30],[270,356,60,40],[450,320,58,40],[600,310,40,28],[210,520,54,38],[390,500,50,34]] as const).map(([x,y,a,b]) => at(x,y,oval(0,0,a,b,'#ec8cd9') + oval(-8,-8,a*.6,b*.5,'#f6b8ea'),-14)).join('')) +
    both('arm',arm([[40,240],[300,70],[560,-10],[760,-40]],50,16,1,slate)) + cord('M230 560Q300 690 420 640T440 520','#7cc2f0',26) + path(burst(470,500,9,130,58,.2),p.foam,line(),12)) +
    shape('M800 30C950 30 1000 160 960 290C940 400 880 440 800 440S660 400 640 290C600 160 650 30 800 30Z',coat(slate.back,slate.dark)) + freckles([[760,90],[850,70],[890,130],[710,140]],34,'#5b5f86',.6) +
    lidded(718,262,72,[.12,.1],'#8389aa',.3,16,p.lemon) + lidded(882,262,72,[-.12,.1],'#8389aa',.3,-16,p.lemon) +
    at(806,600,small('#e5d53d','#f6ee9c') + shape('M-44 -52C-50 -126 34 -130 30 -56Z',coat('#e0454f','#f2a090'),10) + oval(-18,-88,11,8,'#ffd0c0'),-6,1.5) +
    at(800,0,both('hug',arm([[70,390],[250,470],[260,640],[130,740],[40,720]],56,24,1,slate))),'#fff6b0'),
  // Where the lamp has touched him he is somebody else.
  turncoat_octopus: () => {
    const beam = 'M700 -40H1300L1120 840H520Z', look = eye(812,366,86,[.12,-.12],p.lemon)
    return scene(['#235477','#123452','#0a1a33'],faint(turncoat(false),.88) + faint(path(beam,'#bfeaf2'),.6) + within('lamp',beam,turncoat(true)) + look + stroke('M700 -40L520 840M1300 -40L1120 840','#e9fbfb',12,.8))
  },
  // Nose to nose with the real one, and hoping.
  mimic_octopus: () => scene(['#cfeef0','#8fd0dc','#5aa3bd'],ground(700,'#e9dfb4','#c4b27c') + at(560,420,pretender()) + animal('rockfish','blue',1280,470,640,0,true) + at(1099,462,shape('M-60 4Q0 -14 60 -8Q56 -62 0 -62T-60 4Z','#866984',10),-6)),
}
