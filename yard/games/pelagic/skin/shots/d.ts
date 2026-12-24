import { along, animal, arm, at, band, beams, blob, bubbles, burst, coat, cord, eye, freckles, glow, ground, inked, line, oval, p, path, ring, scene, shape, stroke, type At, type Scenes } from '../scenes/kit.ts'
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
/** The outline of a thin arm, in one bend from `a` to `d`: `r0` is half its width at the root and `r1` at its end. Many of them in one path are a mane. */
function lash([a,b,c,d]: readonly [At,At,At,At], r0: number, r1: number) {
  const side = (k: number) => ([[a,a,b,r0],[b,a,c,r0*.7+r1*.3],[c,b,d,r0*.3+r1*.7],[d,c,d,r1]] as const).map(([q,u,v,r]) => { const l = Math.hypot(v[0]-u[0],v[1]-u[1])/r/k; return `${round(q[0]-(v[1]-u[1])/l)} ${round(q[1]+(v[0]-u[0])/l)}` })
  const out = side(1), back = side(-1).reverse()
  return `M${out[0]}C${out.slice(1).join(' ')}L${back[0]}C${back.slice(1).join(' ')}Z`
}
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

/** One of the arms that carry the cloak, with its row of cups. */
const rib = (d: string, w: number) => cord(d,slate.back,w) + path(d,'none',p.pearl,round(w*.36)).replace('/>',` stroke-linecap="round" stroke-dasharray="0 ${round(w*.8)}"/>`)
/** A small crab that has met a jelly, and shows its lump. */
const stung = () => stroke('M-70 40L-130 76M-60 60L-100 116M70 40L130 76M60 60L100 116',line(),22) + shape('M-104 -20C-150 -40 -170 -90 -130 -120L-116 -84L-92 -118C-70 -80 -80 -40 -104 -20ZM104 -20C150 -40 170 -90 130 -120L116 -84L92 -118C70 -80 80 -40 104 -20Z',coat('#f0c93a','#e08a3c'),12) +
  shape('M-52 -46C-60 -140 60 -140 52 -46Z',coat('#e0454f','#f2a090'),12) + oval(-14,-92,13,9,'#ffd0c0') + shape('M-120 10C-120 -60 -60 -70 0 -70S120 -60 120 10S60 90 0 90S-120 80 -120 10Z',coat('#f0c93a','#f6ee9c')) + [-46,46].map(x => oval(x,-14,36,38,line()) + oval(x,-14,27,29,p.foam) + oval(x+4,-4,13,15,p.pupil)).join('') + stroke('M-26 54Q0 36 26 54',line(),12)

const plum = '#d482c2', dark = '#a4559a', rider = { back: plum, light: '#f0cfe6', dark, cup: p.pearl }, amber = '#f0a63e', burnt = '#a34d2c'
/** Her paper shell: it winds out from a hub near its mouth, pleat by pleat, with a dark knob at the end of each. */
const paper = () => {
  const on = (a: number, k: number): At => { const r = 262*k*4.2**((8-a)/360), t = a*Math.PI/180; return [round(r*Math.cos(t)),round(r*Math.sin(t))] }
  const edge = Array.from({ length: 23 },(_,i) => on(8+i*15,1)), pleats = Array.from({ length: 17 },(_,i) => 18+i*17)
  const knobs = pleats.slice(0,13).map(a => { const [x,y] = on(a,1.04); return ring(x,y,round(24*4.2**(-a/480))) }).join('')
  return shape(knobs,coat('#8d84a0',p.plum),12) +
    shape(blob([...edge,on(350,.7),[60,-46],[120,-40]]),coat(p.paper,'#cdb6d2')) + stroke(pleats.map(a => `M${on(a+34,.3).join(' ')}Q${on(a+22,.66).join(' ')} ${on(a,.93).join(' ')}`).join(''),'#a98bb8',9,.85) +
    shape(ring(0,0,40),coat(p.paper,'#cdb6d2'),10)
}
/** One of her two sails, laid back by the ride. */
const sail = () => shape('M0 0C-60 -40 -150 -60 -250 -40C-370 -20 -420 -110 -350 -180C-270 -250 -90 -210 -40 -110Q-20 -60 0 0Z',coat(p.drift,'#a78cc4')) + stroke('M-20 -20Q-160 -110 -330 -110M-60 -56Q-160 -80 -230 -60M-90 -84Q-150 -150 -230 -176',p.rose,14)
/** Her mount: a dappled jelly at full gallop, its arms streaming away behind it to the left. */
const pony = () => ([[[-280,60],[-420,70],[-560,-40],[-760,40]],[[-200,80],[-330,190],[-500,80],[-720,190]],[[-90,100],[-160,240],[-400,170],[-620,320]],[[40,100],[20,250],[-220,240],[-420,370]],[[170,90],[190,220],[20,270],[-160,380]]] as const).map((q,i) => shape(lash(q,38,9),i%2 ? '#f7d9a0' : coat('#e08a3c',burnt),12)).join('') +
  shape('M-350 80C-370 -110 -200 -210 0 -210S370 -110 350 80Q342 130 286 126Q250 164 188 130Q136 168 76 134Q0 174 -76 134Q-136 168 -188 130Q-250 164 -286 126Q-342 130 -350 80Z',coat(amber,burnt)) + stroke('M-330 84Q0 152 330 84',burnt,14,.7) +
  ([[-270,-10,34,28],[-190,-90,26,20],[-130,30,42,30],[60,46,34,26],[170,-40,44,34],[272,20,30,26],[210,-126,24,17]] as const).map(([x,y,a,b]) => oval(x,y,a,b,'#ffdb94',.8)).join('')

/** A shell sawn down the middle, round `cx`,`cy`: it grows threefold with each turn, and its mouth, `far` from the middle, lies 40 degrees below the left. `on(a,k)` is the point at angle `a` back from there, `k` of the way out. */
function sawn(cx: number, cy: number, far: number) {
  const on = (a: number, k: number): At => { const r = far*k*3**((40-a)/360), t = a*Math.PI/180; return [round(cx-r*Math.cos(t)),round(cy+r*Math.sin(t))] }
  const arc = (a: number, b: number, k: number, n = 12) => Array.from({ length: n+1 },(_,i) => on(a+(b-a)*i/n,k))
  const room = (a: number, step: number, color: string, w: number) => { const q = (b: number, k: number) => on(b,k).join(' ')
    return path(`M${q(a,.36)}Q${q(a+step*.8,.58)} ${q(a,.79)}Q${q(a+step/2,.82)} ${q(a+step,.79)}Q${q(a+step*1.8,.58)} ${q(a+step,.36)}Q${q(a+step/2,.35)} ${q(a,.36)}Z`,color,line(),w) }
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
/** The immortal jelly at the end of its days. */
const spent = () => threads([-110,-66,-22,22,66,110].map((x,i) => `M${x} 120q${i%2 ? 14 : -10} 90 ${i%2 ? -6 : 10} ${150+20*(i%3)}`).join('')) +
  shape('M-150 130C-210 40 -190 -60 -130 -120C-110 -190 -20 -160 20 -190C90 -190 110 -110 140 -80C200 -10 190 80 150 130Q0 170 -150 130Z',coat('#b9b3c2',p.dusk)) + stroke('M-120 -90Q-60 -70 -40 -120M70 -150Q60 -90 120 -60',p.dusk,14) + at(4,40,heart(.8,'#9a4a5c')) + shape('M-160 104Q0 150 160 104L156 150Q0 194 -156 150Z','#d8cfc0',10) + beads([-116,-58,0,58,116])

/** The mauve stinger, warts and all, alight from within. */
const stinger = () => ([[[90,80],[230,120],[330,230],[420,190]],[[60,100],[170,230],[250,240],[300,360]],[[-60,100],[-130,230],[-190,250],[-210,380]]] as const).map(q => limb(q,24,11,'#e999d6',12)).join('') +
  shape('M-90 80Q-130 190 -60 240Q-110 300 -40 380Q-10 300 0 240Q20 310 60 370Q100 290 60 240Q130 180 90 80Z',coat('#f6d6ec','#cc78bc')) + shape('M-200 80C-230 -90 -130 -210 0 -210S230 -90 200 80Q100 130 0 116Q-100 130 -200 80Z',coat('#f3b4de','#c56fb6')) + glow(0,-20,190,150,'#fff0f8',.9) +
  ([[-140,-70,32],[-66,-160,27],[40,-130,34],[134,-76,30],[-34,-50,30],[86,20,28],[-100,40,27],[160,40,22]] as const).map(([x,y,r],i) => oval(x,y,r+8,r+8,dark) + oval(x,y,r,r,i%2 ? p.core : '#c874ba') + oval(x-r*.3,y-r*.35,r*.3,r*.2,p.foam)).join('')
/** The surface over it: a swell from the right that breaks to the left, and all of the water under it; `foam` is its lip. */
const breaker = 'M0 340Q240 270 460 330Q650 370 780 320Q850 270 806 200Q860 110 1010 90Q1240 50 1600 250V800H0Z', foam = 'M1500 190Q1240 40 1000 56Q730 74 664 290L716 244L706 322L762 240L776 292L812 210Q870 120 1020 112Q1240 90 1500 190Z'

const flag = '#b0344c'
/** The nettle's bell on its side, its mouth to the left. */
const cup = () => { const d = 'M-150 -210C60 -230 230 -120 230 0S60 230 -150 210Q-80 0 -150 -210Z'
  return shape(d,coat('#f0e785','#c98a4a')) + path('M-150 -200Q90 -190 214 -40Q80 -130 -124 -140ZM-116 -80Q100 -80 230 0Q100 -20 -108 -20ZM-108 40Q100 40 222 50Q100 110 -120 90ZM-128 150Q60 160 170 120Q60 206 -150 204Z',flag) + shape(d,'none') + shape(ring(-150,0,56,210),coat('#8a4a34','#5a2a34')) }
/** A frill streaming away to the left, `n` waves of it, `w` each. */
function frill(x: number, y: number, n: number, w: number, h: number, color: string) {
  let there = '', back = ''
  for (let i=0; i<n; i++) { const k = h*(1-i/n*.6)*(i%2 ? -1 : 1); there += `q${-w/4} ${-round(k)} ${-w/2} 0`; back = `q${w/4} ${round(k*1.3)} ${w/2} 0`+back }
  return shape(`M${x} ${y}${there}l-30 ${round(h*.5)}l30 ${round(h*.5)}${back}Z`,coat(color,'#cdbd9c'),12)
}

/** The lion's cap from below and beside it: the crown, and the lobes that hang from its hem. */
const cap = () => { const lobe = (x: number, k: number, c: string) => at(x,44-x*x/2400,shape('M-84 -30C-104 50 -60 84 0 80S104 50 84 -30Z',coat(c,'#7c2f36'),12),-x/14,k)
  return [-220,-76,76,220].map(x => lobe(x,.95,'#a03a30')).join('') + [-296,-150,0,150,296].map((x,i) => lobe(x,i%4 ? 1.05 : .8,'#d0693c')).join('') + shape('M-346 20C-340 -90 -170 -160 0 -160S340 -90 346 20Q170 60 0 62T-346 20Z',coat('#8e3a38','#5b2231')) + stroke('M-26 -130Q-170 -110 -250 -14M-10 -124Q-80 -70 -96 20M16 -124Q80 -70 100 20M34 -130Q180 -106 256 -14','#c8503f',22) }

export const shots: Scenes = {
  // Plop. Something had been lying there, and squeezes out from under him.
  flapjack_octopus: () => scene(['#a99ad8','#7d6bb4','#5b4a90'],inked('sparks',() => ground(560,'#8f79b8','#4b3a74') +
    dust([[120,570,84],[30,610,60],[230,530,56],[1430,590,84],[1530,630,64],[1500,540,50]],'#a48fcb','#cbbbe6','#6a559a') +
    oval(1180,560,134,134,line()) + oval(1180,560,120,120,'#b7a2ea') + oval(1180,560,96,96,'#d6c8f8') + oval(1152,526,58,54,'#efe8ff') + oval(1226,490,20,16,p.foam) +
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
  blanket_octopus: () => scene(['#f4e08e','#b9b878','#4f7d74'],glow(1150,340,620,480,'#fff3b0',.9) +
    shape('M860 220L-40 20Q80 160 -40 300Q100 370 20 520Q170 540 180 700Q300 640 420 760Q600 560 860 420Z',coat('#c93453','#7e1f45')) + stroke('M760 300Q400 190 60 150M760 330Q420 330 60 400M760 350Q520 470 330 670','#7e1f45',16,.55) +
    ([[110,110,62,42,8],[330,170,54,36,12],[510,214,42,26,14],[130,330,64,46,-4],[350,310,54,36,-4],[530,304,40,26,-4],[180,520,58,46,-24],[380,430,50,36,-24]] as const).map(([x,y,a,b,t]) => at(x,y,oval(0,0,a,b,'#ec8cd9') + oval(-8,-8,a*.6,b*.5,'#f6b8ea'),t)).join('') +
    rib('M800 230Q400 90 -60 30',52) + rib('M780 290Q400 230 -30 250',30) + rib('M790 330Q500 390 60 590',30) +
    cord('M940 672Q1250 740 1272 540T1160 290','#7cc2f0',36) + path(burst(1166,262,9,166,74,.2),p.foam,line(),14) + limb([[900,350],[1000,480],[1090,600],[1080,690],[1000,700],[990,640]],46,17,coat(slate.back,slate.dark)) + path('M940 380Q1010 500 1090 590','none',p.pearl,16).replace('/>',' stroke-linecap="round" stroke-dasharray="0 34"/>') +
    shape('M850 80C980 70 1040 180 1010 290C990 390 910 430 840 410C750 410 700 340 710 250C720 150 760 86 850 80Z',coat(slate.back,slate.dark)) + freckles([[800,140],[880,120],[950,160],[770,200]],34,'#5b5f86',.6) +
    lidded(905,290,80,[.22,.04],'#8389aa',.32,16,p.lemon) + at(600,556,stung(),-6,1.2) + arm([[800,370],[800,560],[680,690],[510,680],[440,590]],48,20,1,slate),'#fff6b0'),
  // Where the lamp has touched him he is somebody else.
  turncoat_octopus: () => {
    const beam = 'M700 -40H1300L1120 840H520Z', look = eye(812,366,86,[.12,-.12],p.lemon)
    return scene(['#235477','#123452','#0a1a33'],faint(turncoat(false),.88) + faint(path(beam,'#bfeaf2'),.6) + within('lamp',beam,turncoat(true)) + look + stroke('M700 -40L520 840M1300 -40L1120 840','#e9fbfb',12,.8))
  },
  // Nose to nose with the real one, and hoping.
  mimic_octopus: () => scene(['#cfeef0','#8fd0dc','#5aa3bd'],ground(700,'#e9dfb4','#c4b27c') + at(560,420,pretender()) + animal('rockfish','blue',1280,470,640,0,true) + at(1099,462,shape('M-60 4Q0 -14 60 -8Q56 -62 0 -62T-60 4Z','#866984',10),-6)),
  // She rides a jelly bareback, and what comes down goes up again.
  argonaut: () => scene(['#74c4a0','#4596a4','#35609a'],beams(1000,1000,7) + at(620,510,pony(),-19,.9) + cord('M650 330Q850 270 890 400','#f6f8e2',10) + at(470,282,
    at(150,-64,sail(),10,.8) + at(180,-50,sail(),-12,.88) + at(-10,20,paper(),4,.96) +
    shape('M60 -140C150 -190 260 -150 280 -60C290 40 230 110 140 120C50 90 10 -80 60 -140Z',coat(plum,dark)) + startled(190,-44,62,.24,-.26) +
    limb([[210,60],[290,120],[360,90],[330,40]],32,14,coat(plum,dark)) + arm([[250,40],[380,80],[490,40],[560,-50],[530,-110]],38,10,-1,rider) + limb([[256,0],[360,0],[420,-90],[400,-180],[340,-190]],36,10,coat(plum,dark)),-4,.76) +
    bubbles([810,136,14],[880,116,18],[970,118,24]) + animal('fry','blue',1190,290,420,-152)),
  // One room for each night, and a light in every one of them.
  nautilus: () => {
    const { on, arc, room } = sawn(970,322,468), first = 118, step = 32, [x,y] = on(first+step*.5,.6)
    const rooms = Array.from({ length: 13 },(_,i) => room(first+i*step,step,['#fff6c4','#ffcf6a','#c98f55'][i] ?? (i%2 ? '#4b3f78' : '#5a4c8c'),Math.max(6,13-i*.6))).reverse().join('')
    return scene(['#4f8a78','#3f4c7c','#251f4a'],shape(run([...arc(16,400,1,64),on(400,.3)]),coat(p.cream,'#d2b48e')) +
      path([60,88,116,144,172,200,228,256,284,312,340,368].map(a => `M${on(a,.985).join(' ')}L${on(a+16,.985).join(' ')}Q${on(a+15,.9).join(' ')} ${on(a+30,.8).join(' ')}Q${on(a+6,.88).join(' ')} ${on(a,.985).join(' ')}Z`).join(''),'#b3334a') + path(run([...arc(20,first+step*.7,.8),...arc(first+step*.7,20,.36)]),'#4a2438',line(),12) + rooms + shape(ring(970,322,26),p.cream,8) +
      glow(x,y,140,140,'#ffd98a') + limb([[660,540],[780,610],[900,610],[x-8,y+44]],28,14,coat('#e6c9a6','#c48f6c')) + at(x,y,shape('M0 -96C10 -50 58 -34 54 14C50 56 -50 56 -54 14C-56 -20 -14 -40 0 -96Z',coat('#ffb54a','#f0702e'),10) + oval(0,18,24,24,'#fff6c4')) + at(630,496,
      ([[[-60,10],[-230,-120],[-360,-230],[-440,-330]],[[-80,20],[-260,-60],[-420,-130],[-540,-210]],[[-80,40],[-280,20],[-450,-20],[-590,-60]],[[-80,60],[-280,90],[-440,110],[-590,90]],[[-60,80],[-220,160],[-380,220],[-500,260]]] as const).map(q => limb(q,36,12,coat('#e6c9a6','#c48f6c'),12)).join('') +
      shape('M150 -40C130 -190 -40 -240 -170 -130C-190 -80 -170 -40 -130 -20C-150 60 -90 130 10 140C110 130 170 60 150 -40Z',coat('#d98a4d','#b95a3a')) + freckles([[60,-120],[0,-160],[-60,-130],[100,-60],[-110,-110],[20,-90]],22,p.cream,.9) + startled(-26,20,74,.24,.06),0,.9))
  },
  // It rang, and somebody came.
  alarm_jelly: () => scene(['#1c4a42','#0f2f2c','#08201f'],glow(520,400,800,600,alarm,.5) + limb([[330,560],[160,640],[60,560],[-60,620]],46,22,coat(scarlet,'#7a1836')) + stroke('M250 610h0M170 632h0M96 590h0M30 566h0','#e58a9c',22) + at(520,400,wheel()) +
    shape('M1700 -80H1260C1090 -60 960 30 930 150C1000 236 1120 276 1250 296C1370 316 1450 366 1470 436C1450 526 1340 582 1190 610C1090 630 1010 650 966 704C1100 860 1400 880 1700 860Z',coat('#46557c','#222a45')) + stroke('M960 140Q1010 40 1140 0M1010 706Q1090 780 1240 806',alarm,16,.6) +
    path('M960 178L984 300L1050 232ZM1070 240L1110 372L1172 272ZM1192 278L1244 400L1300 302ZM1322 312L1374 414L1414 348ZM990 686L1030 560L1080 642ZM1104 630L1144 512L1196 612ZM1214 606L1262 496L1310 582ZM1330 572L1376 480L1416 532Z',p.foam,line(),10) + lidded(1196,142,70,[-.3,.3],'#3a476c',.34,-20,p.glow) +
    at(1046,436,shape('M-190 -20C-120 -90 0 -110 110 -70L250 -150L230 -20L260 110L110 60C0 100 -110 90 -190 40L-120 10Z',coat('#7f9a8c','#dfe6d2')) + shape('M10 -86L90 -170L110 -70Z',coat('#7f9a8c')) + oval(-56,-34,50,50,line()) + oval(-56,-34,40,40,p.foam) + oval(-36,-34,15,15,p.pupil),0,.84)),
  // Down it goes, old and tired; and boing.
  immortal_jelly: () => {
    const legs = [-92,92].map(x => `M${x} 120`+[0,1,2].map(() => 'c100 0 100 46 0 46s-100 46 0 46').join('')).join('')
    return scene(['#6f6a9c','#a88fa0','#d8b088'],inked('sparks',() => glow(960,300,800,620,'#fff0b4') + ground(640,'#a58fa8','#5d4a6c') + oval(900,706,300,40,'#5d4a6c') +
      at(950,330,stroke(legs,line(),44) + stroke(legs,'#e3cdf2',20) + shape('M-160 110C-196 -90 -150 -300 0 -300S196 -90 160 110Q0 154 -160 110Z',coat(p.drift,'#a690d0')) + at(0,-30,heart(1.35)) + shape('M-174 80Q0 130 174 80L168 134Q0 182 -168 134Z',p.cream,12) + path([-140,-100,-60,-20,20,60,100,140].map(x => ring(x,round(132-x*x/800),16)).join(''),p.red),9,.9) +
      at(462,440,spent(),-28,.8) + stroke('M362 110V190M462 80V170M562 120V190M716 610L640 570M1130 640L1200 610M1140 560L1200 510',p.foam,18)))
  },
  // A wave slaps the lamp, and it flares; somebody has been at it with his nose.
  mauve_stinger: () => scene(['#1b3650','#12243a','#0a1626'],path('M0 0H1600V400H0Z','#6a6a96') + path('M0 170Q150 90 320 170T690 140T1100 190V420H0Z','#48557f') + path('M0 260Q230 190 430 260T860 230V460H0Z','#2e4a70') +
    path(breaker,'url(#water)') + stroke('M0 340Q240 270 460 330Q650 370 780 320','#d8efe2',18) + glow(1050,410,560,440,'#ff9fe0',.9) + path(foam,'#d8efe2') +
    shape('M-900 400C100 330 430 370 600 430Q700 460 690 520Q670 590 560 610L590 640Q480 700 340 680L-900 1000Z',coat('#4a5a78','#1a2638')) + stroke('M560 610Q470 580 380 610',line(),14) + stroke('M470 396Q560 416 610 446','#ff9fe0',12,.8) + oval(410,480,56,56,line()) + oval(410,480,46,46,'#c9d2d6') + oval(432,486,18,18,p.pupil) + shape('M350 460Q400 400 474 446Q420 446 350 460Z','#34435c',10) +
    oval(690,500,106,106,line()) + oval(690,500,93,93,coat('#ea4650','#a82a48')) + oval(656,456,24,17,'#ffd0c0') +
    limb([[900,500],[880,640],[790,660],[752,560]],24,12,'#e999d6',12) + at(1050,392,stinger(),-6,1.26) + path(burst(752,546,8,74,32,.2),p.foam,line(),10)),
  // Each of the small ones has a sting to go in with.
  sea_nettle: () => scene(['#f8e29a','#dccb80','#8fae8a'],beams(900,900,6) + frill(990,360,5,300,120,'#dbd0b6') + frill(990,420,5,320,120,'#f5f3e0') +
    at(64,0,shape('M-900 -60C260 -60 450 150 456 380C456 440 440 490 404 530C400 660 60 880 -900 860Z',coat('#4f6170','#26323f')) + stroke('M406 530Q300 480 180 550',line(),16) + path('M392 522L372 576L340 506ZM330 502L306 558L276 506ZM264 508L236 566L212 530Z',p.foam,line(),9) + lidded(308,206,50,[.34,.24],'#3b4854',.36,-24)) +
    ([[744,300,'#e5d53d','#f6ee9c',330],[754,600,'#d982b0','#f0cfe0',480]] as const).map(([x,y,c,b,to]) => cord(`M960 ${to}C${x+230} ${y-90} ${x+80} ${y-112} ${x-40} ${y-112}C${x-150} ${y-112} ${x-90} ${y+10} ${x-250} ${y+18}`,flag,22) + path(burst(x-272,y+18,8,84,36,.3),p.foam,line(),10) + at(x,y,small(c,b) + stroke('M20 -50L74 -34',line(),14),0,1.06,true)).join('') + at(1090,400,cup(),0,.98)),
  // Not a fin does he move.
  lions_mane: () => {
    const from = (deg: number, k: number): readonly [At,At,At,At] => { const u = (112-deg)/124, x = 210+530*u, y = 330-100*u, a = deg*Math.PI/180, go = (r: number, w: number): At => [round(x+r*Math.cos(a)-w*Math.sin(a)),round(y+r*Math.sin(a)+w*Math.cos(a))]
      return [[x,y],go(320,100*k),go(700,-150*k),go(1250,60*k)] }
    const locks = (degs: readonly number[], skin: string, r1: number, k: number) => shape(degs.map((d,i) => lash(from(d,i%2 ? -k : k),11,r1)).join(''),skin,10)
    return scene(['#1f4a4c','#12303a','#0a1c26'],glow(480,190,640,380,'#ffb35c') + path('M170 320L690 270Q880 500 1700 800V900H-60Z','#6b2a37') + shape(lash([[690,240],[1060,60],[1560,240],[1370,800]],12,40),coat('#d98a4d','#a34a35'),12) +
      locks([106,88,76,60,46,-6],coat('#b3334a','#6e2338'),32,1) + locks([112,98,82,68,53,38,-12],coat('#d98a4d','#a34a35'),34,-1) + locks([102,92,72,57,42,30,-1],coat('#e8bd5c','#c07a3c'),34,1) + locks([94,64,34],coat('#f0cf9a','#c98a5c'),32,-1) + at(480,246,cap(),-10) +
      at(1080,420,['#0a1c26',p.foam].map((c,i) => stroke('M-60 -20L-98 -88M-8 -30L6 -108M26 30L54 100M-46 30L-84 94',c,i ? 9 : 22)).join('') + small('#a9c9c0','#eef4ea') + oval(54,-12,46,46,line()) + oval(54,-12,37,37,p.foam) + oval(62,-10,10,10,p.pupil),0,1.3,true) +
      shape(lash([[330,330],[400,600],[860,560],[2000,740]],11,60),coat('#b3334a','#6e2338'),12))
  },
}
