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

const plum = '#d482c2', dark = '#a4559a', rider = { back: plum, light: '#f0cfe6', dark, cup: p.pearl }
/** The paper shell from the side, its mouth to the right. */
const paper = () => shape('M150 -40C120 -190 -20 -270 -160 -240C-320 -200 -390 -40 -340 120C-290 270 -120 330 30 290C160 250 230 140 240 40Q190 20 150 -40Z',coat(p.paper,'#c9b3cc')) +
  stroke('M-120 10Q-60 -120 100 -110M-130 0Q-120 -160 -30 -226M-146 0Q-190 -120 -170 -230M-156 10Q-260 -80 -300 -140M-156 24Q-270 0 -350 20M-150 40Q-250 90 -310 180M-136 50Q-180 160 -200 260M-120 50Q-90 170 -60 292M-104 46Q0 140 80 270M-96 34Q60 90 180 170','#a98bb8',12,.8) + oval(-126,20,40,36,'#c9b3cc') + oval(-126,20,18,16,line())
const sails = () => shape('M0 40C-40 -40 -190 -60 -230 -190C-250 -320 -100 -370 -10 -260C70 -380 240 -330 220 -190C190 -60 50 -40 30 40Z',coat(p.drift,'#a78cc4')) + stroke('M0 20Q-20 -120 -130 -240M10 20Q30 -120 120 -240M-10 -30Q-90 -90 -170 -150M20 -30Q90 -90 170 -150',p.rose,16)

/** A shell sawn down the middle, round `cx`,`cy`: it grows threefold with each turn, and its mouth, `far` from the middle, lies 40 degrees below the right. `on(a,k)` is the point at angle `a` back from there, `k` of the way out. */
function sawn(cx: number, cy: number, far: number) {
  const on = (a: number, k: number): At => { const r = far*k*3**((40-a)/360), t = a*Math.PI/180; return [round(cx+r*Math.cos(t)),round(cy+r*Math.sin(t))] }
  const arc = (a: number, b: number, k: number, n = 12) => Array.from({ length: n+1 },(_,i) => on(a+(b-a)*i/n,k))
  const room = (a: number, step: number, color: string, w: number) => { const q = (b: number, k: number) => on(b,k).join(' ')
    return path(`M${q(a,.36)}Q${q(a+step*.8,.6)} ${q(a,.85)}Q${q(a+step/2,.88)} ${q(a+step,.85)}Q${q(a+step*1.8,.6)} ${q(a+step,.36)}Q${q(a+step/2,.35)} ${q(a,.36)}Z`,color,line(),w) }
  return { on, arc, room }
}
const run = (points: readonly At[]) => 'M'+points.map(q => q.join(' ')).join('L')+'Z'

const alarm = '#76c4f4', scarlet = '#b3253f'
/** The alarm jelly from right above; its lamps are brightest where it is bitten, at the right. */
const wheel = () => at(0,0,`<defs><g id="lap">${shape('M-90 -190C-114 -290 -72 -360 0 -366C72 -360 114 -290 90 -190Z',coat(scarlet,'#7a1836'))}</g></defs>` + Array.from({ length: 12 },(_,i) => `<use href="#lap" transform="rotate(${i*30})"/>`).join('') + shape(ring(0,0,240),coat('#d8506a','#9c2040')) +
  Array.from({ length: 12 },(_,i) => { const a = (i*30+15)*Math.PI/180, x = 234*Math.cos(a), y = 234*Math.sin(a), r = 33+9*Math.cos(a); return glow(x,y,r*3,r*3,alarm) + oval(x,y,r+11,r+11,line()) + oval(x,y,r,r,alarm) + oval(x-r*.25,y-r*.3,r*.4,r*.34,p.foam) }).join('') +
  shape(ring(0,0,146),coat('#e58a9c',scarlet),10) + path(ring(-46,-34,48)+ring(46,-34,48)+ring(46,46,48)+ring(-46,46,48),p.red) + oval(-62,-80,40,20,p.foam,.7))

const heart = (k = 1, color: string = p.red) => at(0,-60,oval(0,0,100,100,'#f0c4ee',.6) + shape('M0 74C-90 10 -84 -66 -36 -66Q-8 -66 0 -34Q8 -66 36 -66C84 -66 90 10 0 74Z',color,10) + oval(-30,-36,14,11,'#ffb0a8'),0,k)
const beads = (xs: readonly number[]) => path(xs.map(x => ring(x,round(150-x*x/800),15)).join(''),p.red)
const threads = (d: string) => stroke(d,line(),32) + stroke(d,'#e3cdf2',15)
/** The immortal jelly as a child again. */
const fresh = () => threads([-120,-84,-48,-12,24,60,96,126].map((x,i) => `M${x} 130q${-30+i*3} 90 ${10+(i%3)*10} 150t${-20+i*4} 90`).join('')) +
  shape('M-150 130C-180 -60 -140 -260 0 -260S180 -60 150 130Q0 170 -150 130Z',coat(p.drift,'#a690d0')) + heart(1.1) + shape('M-160 104Q0 150 160 104L156 150Q0 194 -156 150Z',p.cream,10) + beads([-126,-90,-54,-18,18,54,90,126])
/** The same one at the end of its days. */
const spent = () => threads([-110,-66,-22,22,66,110].map((x,i) => `M${x} 120q${i%2 ? 14 : -10} 90 ${i%2 ? -6 : 10} ${150+20*(i%3)}`).join('')) +
  shape('M-150 130C-210 40 -190 -60 -130 -120C-110 -190 -20 -160 20 -190C90 -190 110 -110 140 -80C200 -10 190 80 150 130Q0 170 -150 130Z',coat('#b9b3c2',p.dusk)) + stroke('M-120 -90Q-60 -70 -40 -120M70 -150Q60 -90 120 -60',p.dusk,14) + at(4,40,heart(.8,'#9a4a5c')) + shape('M-160 104Q0 150 160 104L156 150Q0 194 -156 150Z','#d8cfc0',10) + beads([-116,-58,0,58,116])

/** The mauve stinger, warts and all. */
const stinger = () => ([[[-90,90],[-220,150],[-300,90],[-400,140]],[[90,90],[220,150],[320,100],[430,160]],[[-60,110],[-150,240],[-230,260],[-290,360]],[[60,110],[150,240],[240,270],[300,370]]] as const).map(q => limb(q,25,11,'#e999d6',12)).join('') +
  shape('M-90 90Q-130 200 -60 250Q-110 310 -40 390Q-10 310 0 250Q20 320 60 380Q100 300 60 250Q130 190 90 90Z',coat('#edc7e3','#cc78bc')) + shape('M-200 80C-230 -90 -130 -210 0 -210S230 -90 200 80Q100 130 0 116Q-100 130 -200 80Z',coat('#e7a5d3','#b565a8')) +
  ([[-130,-60,32],[-60,-150,26],[40,-120,32],[130,-70,30],[-24,-40,28],[90,26,28],[-96,40,26]] as const).map(([x,y,r],i) => oval(x,y,r+8,r+8,dark) + oval(x,y,r,r,i%2 ? p.core : '#c874ba') + oval(x-r*.3,y-r*.35,r*.3,r*.2,p.foam)).join('')
const bump = (x: number, y: number, r: number, turn: number) => at(x,y,shape('M-100 30C-116 -130 116 -130 100 30Z',coat('#e0454f','#f2a090'),14) + oval(-34,-46,26,17,'#ffd0c0'),turn,r/100)

const flag = '#b0344c'
/** The nettle's bell, its open end to the left. */
const cup = () => { const d = 'M-150 -210C60 -230 230 -120 230 0S60 230 -150 210Q-190 100 -170 0T-150 -210Z'
  return shape(d,coat('#f0e785','#c98a4a')) + path('M-150 -200Q90 -190 214 -40Q80 -130 -164 -140ZM-170 -70Q100 -80 230 0Q100 -20 -172 -20ZM-172 40Q100 40 222 50Q100 110 -170 90ZM-160 150Q60 160 170 120Q60 206 -150 204Z',flag) + shape(d,'none') }
/** A frill streaming away to the left, `n` waves of it, `w` each. */
function frill(x: number, y: number, n: number, w: number, h: number, color: string) {
  let there = '', back = ''
  for (let i=0; i<n; i++) { const k = h*(1-i/n*.6)*(i%2 ? -1 : 1); there += `q${-w/4} ${-round(k)} ${-w/2} 0`; back = `q${w/4} ${round(k*1.3)} ${w/2} 0`+back }
  return shape(`M${x} ${y}${there}l-30 ${round(h*.5)}l30 ${round(h*.5)}${back}Z`,coat(color,'#cdbd9c'),12)
}

/** An arm of the lion's mane, coming towards us. */
const lock = (points: readonly At[], r0: number, r1: number, color: string) => limb(points,r0,r1,coat(color,'#7d2b3c'),12) + faint(path(band(points,r0*.3,r1*.3,-1.2),p.foam),.3)
const mane = () => at(0,0,`<defs><g id="lobe">${shape('M-90 -120C-120 -250 -50 -300 0 -250C50 -300 120 -250 90 -120Z',coat('#be513f','#833937'))}</g></defs>` + [0,1,2,3,4,5,6,7].map(i => `<use href="#lobe" transform="rotate(${i*45})"/>`).join('') + shape(ring(0,0,180),coat('#d0604a','#833937')) + stroke('M0 -30V-140M22 -22L100 -100M30 0H140M22 22L100 100M0 30V140M-22 22L-100 100M-30 0H-140M-22 -22L-100 -100','#833937',20))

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
  // She rides a jelly bareback, and what comes down goes up again.
  argonaut: () => scene(['#7cc7a4','#3f7f9c','#3b3f80'],beams(1000,1000,7) + stroke('M1106 330Q1170 300 1196 256M1320 356Q1340 310 1330 264',p.foam,16) + at(700,640,
    stroke('M-270 130Q-330 210 -290 330M-90 150Q-140 230 -100 340M90 150Q40 230 90 340M270 130Q230 210 290 330','#d8b2e6',44) +
    shape('M-460 130C-460 -60 -230 -130 0 -130S460 -60 460 130Q370 190 280 130Q190 194 94 138Q0 194 -94 138Q-190 194 -280 130Q-370 190 -460 130Z',coat('#e6b8dc','#a887c9')) + cord('M150 -100Q270 0 260 140','#f6f8e2',18) +
    at(-70,-214,at(196,-110,sails(),14,.8) + at(0,0,paper(),0,.8) + arm([[180,60],[300,130],[290,220],[210,230]],38,14,-1,rider) +
      shape('M60 -140C150 -190 260 -150 280 -60C290 40 230 110 140 120C50 90 10 -80 60 -140Z',coat(plum,dark)) + startled(190,-44,62,.2,-.3) +
      arm([[240,56],[380,110],[510,70],[580,-30],[530,-90]],40,10,-1,rider) + arm([[256,0],[390,10],[480,-80],[470,-180],[410,-180]],40,10,-1,rider)),-6,.93) +
    animal('fry','blue',1250,170,340,-152)),
  // One room for each night, and a light in every one of them.
  nautilus: () => {
    const { on, arc, room } = sawn(600,316,540), first = 118, step = 32, [x,y] = on(first+step*.4,.6)
    const rooms = Array.from({ length: 13 },(_,i) => room(first+i*step,step,i ? ['#ffcf6a','#f7b252','#ffe19a'][i%3]! : '#fffbe0',Math.max(6,13-i*.6))).reverse().join('')
    return scene(['#4f8a78','#3f4c7c','#251f4a'],glow(560,360,900,600,'#ffcf6a',.55) + shape(run([...arc(16,400,1,48),on(400,.3)]),coat(p.cream,'#d2b48e')) +
      path([60,88,116,144,172,200,228,256,284,312,340,368].map(a => run([on(a,.99),on(a+14,.99),on(a+20,.86),on(a+12,.86)])).join(''),'#b3334a') + path(run([...arc(20,first+step*.7,.86),...arc(first+step*.7,20,.36)]),'#8a4636',line(),12) + rooms + shape(ring(600,316,30),p.cream,8) +
      limb([[960,560],[800,640],[640,620],[x+40,y+10]],30,15,coat('#e6c9a6','#c48f6c')) + glow(x,y,170,170,p.foam) + oval(x,y,26,26,p.foam) + at(980,520,
      ([[[60,10],[230,-120],[360,-230],[440,-330]],[[80,20],[260,-60],[420,-130],[540,-210]],[[80,40],[280,20],[450,-20],[590,-60]],[[80,60],[280,90],[440,110],[590,90]],[[60,80],[220,160],[380,220],[500,260]]] as const).map(q => limb(q,36,12,coat('#e6c9a6','#c48f6c'),12)).join('') +
      shape('M-150 -40C-130 -190 40 -240 170 -130C190 -80 170 -40 130 -20C150 60 90 130 -10 140C-110 130 -170 60 -150 -40Z',coat('#d98a4d','#b95a3a')) + freckles([[-60,-120],[0,-160],[60,-130],[-100,-60],[110,-110],[-20,-90]],22,p.cream,.9) + startled(26,20,74,-.24,.06)))
  },
  // It rang, and somebody came.
  alarm_jelly: () => scene(['#1c4a42','#0f2f2c','#08201f'],glow(520,400,800,600,alarm,.5) + limb([[330,560],[160,640],[60,560],[-60,620]],46,22,coat(scarlet,'#7a1836')) + stroke('M250 610h0M170 632h0M96 590h0M30 566h0','#e58a9c',22) + at(520,400,wheel()) +
    shape('M1700 -80H1260C1090 -60 960 30 930 150C1000 236 1120 276 1250 296C1370 316 1450 366 1470 436C1450 526 1340 582 1190 610C1090 630 1010 650 966 704C1100 860 1400 880 1700 860Z',coat('#46557c','#222a45')) + stroke('M960 140Q1010 40 1140 0M1010 706Q1090 780 1240 806',alarm,16,.6) +
    path('M960 178L984 300L1050 232ZM1070 240L1110 372L1172 272ZM1192 278L1244 400L1300 302ZM1322 312L1374 414L1414 348ZM990 686L1030 560L1080 642ZM1104 630L1144 512L1196 612ZM1214 606L1262 496L1310 582ZM1330 572L1376 480L1416 532Z',p.foam,line(),10) + lidded(1196,142,70,[-.3,.3],'#3a476c',.34,-20,p.glow) +
    at(1046,436,shape('M-190 -20C-120 -90 0 -110 110 -70L250 -150L230 -20L260 110L110 60C0 100 -110 90 -190 40L-120 10Z',coat('#7f9a8c','#dfe6d2')) + shape('M10 -86L90 -170L110 -70Z',coat('#7f9a8c')) + oval(-56,-34,50,50,line()) + oval(-56,-34,40,40,p.foam) + oval(-36,-34,15,15,p.pupil),0,.84)),
  // Down it goes, old and tired; and up it comes.
  immortal_jelly: () => scene(['#7d76a6','#a88fa0','#c9a184'],inked('sparks',() => glow(1130,330,760,620,'#fff0b4') + ground(690,'#a58fa8','#6d5878') +
    stroke('M500 470Q560 500 590 560M806 560Q820 500 860 460',p.foam,18) + at(350,320,spent(),-20,.86) +
    at(690,656,shape('M-170 20C-170 -70 -90 -110 0 -110S170 -70 170 20Z',coat(p.drift,'#a690d0')) + at(0,-6,heart(.66)) + shape('M-190 0Q0 50 190 0L180 44Q0 90 -180 44Z',p.cream,10) + path([-140,-84,-28,28,84,140].map(x => ring(x,round(46-x*x/1000),13)).join(''),p.red)) +
    at(1140,340,fresh(),20,1.14))),
  // Under the storm hangs a lamp, and someone has been at it with his nose.
  mauve_stinger: () => scene(['#6f9a80','#3f7068','#1f4448'],glow(1050,440,760,520,'#ffb8ec',.85) + at(560,560,
      bump(-200,-222,108,-20) + bump(-34,-124,132,38) + shape('M-760 -300C-420 -330 -120 -230 -20 -90Q40 0 -30 80Q-120 160 -260 170L-420 220Q-560 300 -760 330Z',coat('#8f9a86','#e6e4cc')) + stroke('M-60 96Q-180 60 -330 110',line(),16) +
      oval(-330,-96,86,86,line()) + oval(-330,-96,72,72,p.foam) + oval(-294,-114,28,28,p.pupil) + stroke('M-430 -206Q-350 -230 -270 -196',line(),18),-6,1.1) + at(1060,390,stinger(),-6,1.16) +
    path('M0 -10H1600V150L1470 190L1330 120L1190 184L1040 96L900 180L760 128L600 190L440 116L290 180L140 128L0 180Z','#4a5068') + stroke('M0 180L140 128L290 180L440 116L600 190L760 128L900 180L1040 96L1190 184L1330 120L1470 190L1600 150','#d8efe2',18)),
  // Four small ones, each with a sting in its mouth.
  sea_nettle: () => scene(['#f8e29a','#dccb80','#8fae8a'],beams(900,900,6) + frill(1040,250,9,240,70,'#dbd0b6') + frill(1040,440,9,240,84,'#f5f3e0') +
    ([[560,176,'#e5d53d','#f6ee9c',240],[410,330,'#7cc2f0','#dcecf0',340],[590,484,'#d982b0','#f0cfe0',450],[420,640,'#6fb59a','#d3ead8',550]] as const).map(([x,y,c,b,to]) => cord(`M1070 ${to}Q${(x+1070)/2} ${(y+to)/2+50} ${x-80} ${y+8}Q${x-140} ${y+4} ${x-176} ${y+34}`,flag,18) + path(burst(x-180,y+40,7,52,22,.3),p.foam,line(),9) + at(x,y,small(c,b) + stroke('M20 -50L74 -34',line(),14),0,1,true)).join('') + at(1220,390,cup(),0,1.3)),
  // Not a fin does he move.
  lions_mane: () => {
    const arms = [[4,-1,'#d98a4d'],[11,1,flag],[36,1,'#e3b759'],[47,-1,'#d98a4d'],[58,1,'#e0b188'],[70,-1,flag],[84,1,'#d98a4d']] as const
    const way = (deg: number, k: number): At[] => [120,360,640,980,1500].map((r,i) => { const a = deg*Math.PI/180, w = [0,34,-44,60,-60][i]!*k; return [round(260+r*Math.cos(a)-w*Math.sin(a)),round(170+r*Math.sin(a)+w*Math.cos(a))] })
    return scene(['#3f6f5c','#26484a','#152a33'],glow(260,170,900,640,'#ffa24d',.9) + arms.map(([a,k,c],i) => i%2 ? lock(way(a,k),20,78,c) : limb(way(a,k),20,78,coat(c,'#7d2b3c'),12)).join('') + at(250,160,mane(),10,.86) +
      at(1080,512,small('#7cc2f0','#e4f0f0') + oval(54,-14,42,42,line()) + oval(54,-14,34,34,p.foam) + oval(66,-22,12,12,p.pupil) + shape('M-20 10Q20 60 60 34Q40 0 -20 10Z',coat('#5b9ccf'),10),0,1.2,true) + lock([[380,300],[620,590],[980,716],[1700,690]],30,90,'#e0b188'))
  },
}
