import { along, animal, arm, at, band, beams, blob, burst, coat, eye, fireLight, food, glow, ground, inked, lilac, line, oval, p, path, ring, scene, sequence, shape, stroke, type At, type Scenes } from '../scenes/kit.ts'
import { both, lidded } from './kit.ts'

const { round, sin, cos, PI } = Math
const seedling = '#e5d53d'

/** Hair by the lock, each from its root as long as `long` and off at `angle`: the tones take turns, and one outline goes round them all. */
function locks(roots: readonly (readonly [x: number, y: number, long: number, angle: number])[], wide: number, tones: readonly string[]) {
  const d = tones.map(() => '')
  roots.forEach(([x,y,long,angle],i) => {
    const a = angle*PI/180, u = cos(a), v = sin(a), s = (f: number, k: number) => `${round(x+u*long*f-v*wide*k)} ${round(y+v*long*f+u*wide*k)}`
    d[i%tones.length] += `M${s(0,-.5)}Q${s(.45,-1.1)} ${s(1,.5)}Q${s(.55,.9)} ${s(0,.5)}Z`
  })
  return path(d.join(''),line(),line(),26) + d.map((v,i) => path(v,tones[i]!)).join('')
}

const chalk = '#f3eef2', dusk = '#b3a4b6', blind = '#8d869c'
/** An open claw that points to the right, its wrist at 0,0. */
const claw = () => shape('M-40 -70C40 -130 130 -150 200 -140C300 -140 390 -90 420 -20C340 -60 260 -60 210 -20C270 -10 340 20 380 80C300 130 180 130 90 110C30 100 -20 80 -40 70Z',coat(chalk,dusk))
/** Two horns on a brow, their roots at 0,0. */
const horns = (d: string) => stroke(d,line(),38) + stroke(d,chalk,18)

/** An anemone as a pompom: fingers with pink ends round a green heart. */
function pompom() {
  const n = 15, tips = Array.from({ length: n },(_,i) => { const a = 2*PI*i/n, r = i%2 ? 150 : 128; return `${round(r*cos(a))} ${round(r*sin(a))}` })
  const fingers = tips.map(t => `M0 0L${t}`).join(''), ends = tips.map(t => `M${t}h0`).join('')
  return stroke(fingers,line(),60) + stroke(ends,line(),86) + stroke(fingers,'#eef2cc',34) + oval(0,0,82,82,'#a8d850') + stroke(ends,'#ef8edb',58) + stroke('M-34 -30h0M40 -14h0M-6 42h0','#ef8edb',44)
}

/** A source laid on the wood: the plankton's, the Drift's, the vent's from above. */
const coin = {
  glow: () => oval(0,0,118,118,line()) + oval(0,0,104,104,coat('#7fc04a','#d2f878')) + path(ring(0,0,74),'none','#e8f7b8',12) + path(ring(-26,-24,20)+ring(26,-24,20)+ring(-26,26,20)+ring(26,26,20),'#e8f7b8'),
  drift: () => oval(0,0,118,118,line()) + oval(0,0,104,104,coat('#a48ae0','#e6dbfa')) + oval(-36,-40,26,18,p.foam),
  heat: () => oval(0,0,118,118,line()) + oval(0,0,104,104,'#5d5566') + path(blob([[-70,-20],[-40,-66],[20,-60],[66,-20],[60,40],[10,66],[-50,50]]),'#ffb52e',line(),8) + path(blob([[-40,-10],[-10,-40],[36,-16],[30,26],[-16,34]]),'#fff3b0'),
}

export const shots: Scenes = {
  // The farmer behind his field: it waves over the warm water, and what is ripe in it he picks.
  yeti_crab: () => scene(['#35525a','#5b7672','#a59a68'],inked('bottom',() => {
    const r = sequence(5), wheat = ['#f1e769','#cf9d3a','#f6f0d2'], reach: At[] = [[640,360],[800,170],[960,130],[1060,170]]
    const back = Array.from({ length: 30 },(_,i) => [40+i*40,650-i*4,190+70*r(),-60-14*r()] as const), front = Array.from({ length: 26 },(_,i) => [20+i*46,700-i*4,170+50*r(),-56-16*r()] as const)
    return glow(760,330,860,420,'#ffe98a') + at(450,170,horns('M-70 0C-110 -90 -180 -110 -260 -90M70 0C110 -90 190 -110 270 -80')) + shape(band(reach,46,38),coat(chalk,dusk)) +
      shape('M150 640C130 320 280 140 480 140C690 140 830 320 810 640Z',coat(chalk,dusk)) +
      eye(440,310,68,[.26,.04],blind) + eye(700,310,68,[.26,.04],blind) +
      locks(back,34,wheat) + food(890,400,50,'#a8dc4a') + food(1240,330,50,'#ff9a3a') + locks(front,34,wheat) + shape(band([[-40,730],[500,700],[1160,590]],66,52),coat(chalk,dusk)) + at(1180,570,claw(),-14,.86) +
      food(1190,220,56,'#a98af0') + at(1050,164,claw(),18,.42)
  }),fireLight),
  // Shoulder to shoulder at the door, chests out; a snout has thought better of it.
  hoff_crab: () => scene(['#8d7a78','#dcae88','#b98672'],inked('bottom',() => {
    const r = sequence(4), hair = ['#7a4326','#a8663a','#5e3220']
    const chest = Array.from({ length: 34 },(_,i) => { const row = i/7|0, c = i%7-3+(row%2)*.5; return [c*46*(1-row*.09),10+row*62,120+30*r(),90-c*7] as const })
    const man = horns('M-60 -236C-80 -300 -120 -330 -170 -320M60 -236C80 -300 120 -330 170 -320') + shape('M-300 560C-330 200 -300 40 -210 -40C-190 -190 -90 -250 0 -250S190 -190 210 -40C300 40 330 200 300 560Z',coat(chalk,dusk)) +
      lidded(-84,-120,48,[.1,.3],chalk,.42,14,blind) + lidded(84,-120,48,[-.1,.3],chalk,.42,-14,blind) + stroke('M-50 -36Q0 -64 50 -36',line(),14) + locks(chest,42,hair)
    const linked = shape(band([[-70,20],[-10,130],[60,40]],56,56),coat(chalk,dusk)) + stroke('M-20 104L10 70L26 112',line(),12)
    return glow(800,250,900,420,'#ffe2b4') + `<defs><g id="man">${man}</g></defs>` + [[320,356,.94],[1280,356,.94],[800,350,1]].map(([x,y,k]) => `<use href="#man" transform="translate(${x} ${y}) scale(${k})"/>`).join('') + at(560,360,linked) + at(1040,360,linked,0,1,true) +
      at(790,636,shape('M-250 30C-180 -70 -40 -110 90 -90L120 -190Q190 -150 210 -70L420 -20L520 -110Q520 0 470 40Q500 90 500 170L400 60C260 130 -60 140 -250 30Z',coat('#5f7f9c','#d3dee2')) + eye(-70,-22,54,[.3,-.4],p.foam) + stroke('M-180 58Q-120 30 -70 74',line(),14) + path('M-190 -120Q-220 -70 -194 -50Q-164 -66 -190 -120Z','#d8f2fb',line(),8),0,.8)
  }),fireLight),
  // One of his has gone down between his feet, and up goes the great claw.
  king_crab: () => scene(['#3d3360','#8a4a5a','#ffb84a'],inked('sparks',() => {
    const dark = '#6a142c', horn = '#ffd98a'
    const walk = ([[[-120,40],[-330,-170],[-520,60],[-640,440]],[[-110,70],[-280,-70],[-400,120],[-460,440]],[[-90,100],[-210,30],[-270,180],[-280,440]]] as At[][]).map(l => path(along(l,4).filter((_,i) => i%2 === 1 && i < 11).map(s => `M${round(s.x-26*s.v)} ${round(s.y+26*s.u)}L${round(s.x+92*s.u)} ${round(s.y+92*s.v)}L${round(s.x+26*s.v)} ${round(s.y-26*s.u)}Z`).join(''),horn,line(),8) + shape(band(l,58,14),dark)).join('')
    return glow(740,440,900,440,'#ffe58a') + at(720,300,both('walk',walk)) + ground(690,'#5a3040','#2a1630') +
      path([-3,-2,-1,0,1,2,3].map(i => `M${720+i*66-28} ${170+i*i*12}L${720+i*88} ${40+i*i*16}L${720+i*66+28} ${170+i*i*12}Z`).join(''),horn,line(),10) + shape('M480 330C480 190 600 130 720 130S960 190 960 330S850 480 720 480S480 480 480 330Z',coat(dark,'#f08a4a')) +
      lidded(760,310,46,[.34,-.1],dark,.36,14,p.foam) + lidded(884,310,46,[.34,-.1],dark,.36,-14,p.foam) +
      shape(band([[920,420],[1090,560],[1250,500],[1262,400]],58,70),coat(dark,'#f08a4a')) + at(1250,350,shape('M-20 40C-160 -10 -190 -150 -90 -250C-90 -160 -50 -110 10 -80C60 -170 130 -230 220 -230C250 -90 180 30 70 60Z',coat('#f8e4a6','#d99a5a')) + shape('M-128 -20C-90 10 -40 -10 0 -30C50 -10 100 -20 150 -50C170 60 120 130 20 140S-130 80 -128 -20Z',coat('#a8243e',dark)) + path('M136 36L214 50L116 90ZM-116 50L-190 84L-84 104Z',horn,line(),8)) +
      at(720,640,shape('M130 0Q30 -76 -100 -14L-190 -66Q-176 0 -190 62L-100 22Q30 84 130 0Z',coat(p.cream,'#c9ab9c')) + shape('M-20 -44L-40 -100L30 -50Z',p.cream,10) + stroke('M44 -26L86 18M86 -26L44 18',line(),14))
  }),fireLight),
  // From behind the little one: both gloves have landed at once.
  boxer_crab: () => scene(['#e9f0a4','#b7cc6a','#8a9a4e'],(() => {
    const red = '#b8243a', bone = '#f3ead2', sleeve = 'M590 700Q440 660 410 480M1010 700Q1160 660 1190 480', skin = '#5c8c7c'
    return glow(800,300,900,480,p.foam) + shape('M800 -90C560 -90 420 0 330 60C250 110 200 260 230 380C260 560 480 620 560 720L600 900H1000L1040 720C1120 620 1340 560 1370 380C1400 260 1350 110 1270 60C1180 0 1040 -90 800 -90Z',coat(skin,'#9ccaa4')) +
      eye(664,230,112,[.24,.1],p.foam) + eye(936,230,112,[-.24,.1],p.foam) + stroke('M560 80Q640 20 740 70M1040 80Q960 20 860 70',line(),28) + stroke('M600 350Q560 420 600 500M1000 350Q1040 420 1000 500',line(),16) +
      shape('M728 372Q764 326 800 354Q836 326 872 372Q900 408 856 426Q900 452 864 488Q800 520 736 488Q700 452 744 426Q700 408 728 372Z',coat('#e88aa0','#a84a6a')) + stroke('M750 425Q800 408 850 425',line(),14) +
      stroke(sleeve,line(),112) + stroke(sleeve,bone,84) + stroke('M486 628L430 676M1114 628L1170 676',red,44) + `<defs><g id="pom">${pompom()}</g></defs>` + '<use href="#pom" transform="translate(400 320) scale(1.18)"/><use href="#pom" transform="translate(1200 320) rotate(24) scale(1.18)"/>' +
      stroke('M690 560L672 516M910 560L928 516',line(),50) + oval(668,500,46,46,line()) + oval(932,500,46,46,line()) + oval(668,500,32,32,'#cfe85a') + oval(932,500,32,32,'#cfe85a') +
      shape('M480 860C480 640 630 536 800 536S1120 640 1120 860Z',coat('#f6e6b0','#dcae8a')) + stroke('M690 560L724 640L640 730M724 640H876L960 730M876 640L910 560M640 730L520 700M960 730L1080 700M640 730L660 820M960 730L940 820',red,34) +
      stroke('M170 190L90 140M150 330H60M1430 190L1510 140M1450 330H1540',p.foam,22)
  })(),p.foam),
  // Its arms are three times as long as it is: all of it, to me.
  squat_lobster: () => scene(['#bfa678','#a98f62','#86704c'],inked('bottom',() => {
    const r = sequence(3), mauve = '#8f5f80', rosy = '#e8bccb', plum = '#a86f8c'
    const grain = Array.from({ length: 8 },(_,i) => `M-20 ${70+i*100}q400 ${round(50*r()-25)} 820 ${round(30*r()-15)}t840 ${round(20*r())}`).join(''), legs = 'M330 300L250 150L150 100M280 320L160 220L50 230M330 500L250 650L150 700M280 480L160 580L50 570'
    const limb = (s: 1|-1) => shape(band([[470,400+s*70],[640,400+s*236],[960,400+s*270],[1210,400+s*200]],42,48),coat(rosy,plum)) +
      at(1210,400+s*200,`<g transform="scale(1 ${s})">${shape('M-46 -30C-20 -110 90 -130 190 -90C130 -70 100 -50 90 -20C140 -30 190 -20 230 10C190 80 60 110 -40 60Z',coat(rosy,plum))}</g>`,s*-104)
    return stroke(grain,'#8f7650',12) + stroke('M1360 420q60 -44 120 0t120 0','#8f7650',12) +
      [[1080,280,.92,coin.drift],[1100,510,.92,coin.heat],[900,250,.8,coin.heat],[900,560,.86,coin.glow],[1000,410,.7,coin.drift]].map(([x,y,k,of]) => at(x as number,y as number,(of as () => string)(),0,k as number)).join('') +
      at(810,400,coin.glow(),0,1.2) + path('M640 320Q730 300 722 352Q764 372 728 404Q762 440 716 456Q716 500 650 490Z','#a98f62') + stroke('M700 300Q732 330 722 352Q764 372 728 404Q762 440 716 456Q722 480 700 500',line(),14) + oval(640,350,13,13,'#a8dc4a') + oval(628,430,17,17,'#a8dc4a') +
      limb(1) + limb(-1) + stroke(legs,line(),48) + stroke(legs,mauve,24) + shape('M250 400C60 250 -60 300 -60 400S60 550 250 400Z',coat(rosy,plum)) + shape('M170 400C170 260 330 230 430 262C520 296 550 350 590 400C550 450 520 504 430 538C330 570 170 540 170 400Z',coat(mauve,'#5c3a58')) +
      eye(490,306,54,[.36,.16],p.foam) + eye(490,494,54,[.36,-.16],p.foam)
  }),fireLight),
  // The bite that was meant for the crab: it has a mouth full of petals now.
  cloak_anemone: () => scene(['#56706f','#a89a80','#e2ca9e'],inked('bottom',() => {
    const petal = (from: number, to: number, n: number, long: number) => Array.from({ length: n },(_,i) => at(690,330,shape(`M0 -44Q${round(long*.6)} -60 ${long} ${i%2 ? -34 : 20}Q${round(long*.55)} 48 0 44Z`,coat(i%2 ? '#f8f0f4' : '#ecc0d2','#c78aa8')),round(from+(to-from)*i/(n-1)))).join('')
    const meat = '#e0705e', stalks = 'M420 620L372 480M524 620L540 480'
    return shape('M1660 -60H1000C840 -10 720 60 640 170C620 206 650 226 700 226L1120 330L770 452C730 480 770 550 850 560C1100 630 1400 630 1660 590Z',coat('#5f7c96','#d3dee2')) + path('M680 220L1120 330L770 454Q1010 470 1200 340Q1020 230 680 220Z','#7a2f4c',line(),12) +
      shape('M560 640C600 540 640 480 640 400H780C790 470 860 520 960 560L900 700H600Z',coat('#f8f0f4','#d6a6be')) + petal(70,290,12,290) + path('M690 176L742 316L800 196ZM810 206L850 326L908 232ZM780 486L826 376L880 470Z',p.foam,line(),10) +
      eye(1110,170,100,[-.36,.3],p.foam) + stroke('M980 56Q1090 0 1230 60M1000 300L1040 296M1220 270L1290 330',line(),26) + path('M1196 250Q1150 330 1190 360Q1240 340 1196 250Z','#d8f2fb',line(),10) +
      shape('M640 690C700 560 860 520 960 570C1120 610 1260 690 1360 800H640Z',coat('#e3c25a','#a87f3a')) + stroke('M980 580Q930 680 960 800M1120 640Q1080 720 1100 800','#a87f3a',14) + shape('M560 640C640 520 820 500 940 566C880 620 860 700 880 800H560Z',coat('#f8f0f4','#d6a6be')) + path(ring(730,610,36,26)+ring(820,680,30,38)+ring(680,700,28,22),'#8f4f86') +
      shape(blob([[330,650],[410,590],[550,600],[630,700],[560,820],[340,820]]),coat(meat,'#a83f48')) + stroke(stalks,line(),52) + stroke(stalks,meat,26) + eye(368,440,68,[.3,-.3],p.foam) + eye(544,440,68,[.3,-.3],p.foam) + stroke('M420 690Q470 726 530 694',line(),14)
  }),fireLight),
  // White goes in, and every colour comes out of it: one for each that stands there.
  comb_jelly: () => {
    const cols = ['#ff8fc8','#ffb52e','#f8ec5a','#a8e04a','#5fd0c8','#a98af0'], from = 1120
    const rows = [-1.02,-.62,-.2,.22,.64,1.02].map((k,i) => { const d = `M330 400C480 ${round(400+k*420)} 900 ${round(400+k*420)} ${from} 400`; return path(d,'none',line(),58) + cols.map((c,j) => path(d,'none',c,36).replace('/>',` stroke-dasharray="42 330" stroke-dashoffset="${-j*62-i*24}"/>`)).join('') }).join('')
    const fry = (c: string) => shape('M-84 0L-150 -56L-130 0L-150 56ZM-90 0Q10 -92 124 0Q10 92 -90 0Z',coat(c,p.foam),12) + eye(62,-12,24,[.2,.1],p.foam)
    return scene(['#175246','#2a8068','#4aa884'],path('M-20 40L420 330V470L-20 260Z',p.foam) + cols.map((c,i) => path(`M${from-60} 400L1640 ${-150+i*184}V${36+i*184}Z`,c)).join('') +
      shape(ring(730,400,410,322),coat('#8fd8cc','#cfeee4')) + rows + oval(560,176,110,34,p.foam,.85) +
      at(1290,226,fry('#ffb52e'),8,1,true) + at(1370,420,fry('#a8e04a'),0,.9,true) + at(1280,606,fry('#a98af0'),-8,1,true),p.foam)
  },
  // Too late: her best trick is going down, and shines through the last gap.
  bloody_belly: () => scene(['#b4e6f0','#6fbcd0','#2f7a9a'],(() => {
    const pink = '#e4a2dc', deep = '#b070ba', beads = ['#fcfff5','#f8e04a','#a8e04a','#ef8edb'], trick = burst(500,370,9,120,60,.3)
    const comb = (d: string) => path(d,'none',line(),50) + beads.map((c,j) => path(d,'none',c,30).replace('/>',` stroke-dasharray="40 200" stroke-dashoffset="${-j*60}"/>`)).join('')
    return beams(760,900,6) + path('M960 400L1660 90V720Z','#fff6b0').replace('/>',' opacity=".85"/>') + arm([[1680,760],[1520,690],[1380,560],[1270,440],[1270,350],[1340,350]],92,22,1) +
      shape('M1120 340C960 60 640 -40 400 40C120 130 60 280 90 430C130 660 330 790 560 770C820 750 1000 620 1120 460L900 400Z',coat(pink,deep)) + comb('M960 160C760 40 540 30 380 90C230 150 150 270 160 420') + comb('M980 610C840 710 640 740 480 700C330 660 230 570 200 480') +
      shape('M250 330C250 200 380 150 540 170C740 200 840 330 990 396C860 450 740 570 560 580C370 590 250 480 250 330Z',coat('#d8243c','#8e1430')) + path(trick,'#ffb070').replace('/>',' opacity=".75"/>') + path(blob([[1130,400],[960,360],[800,390],[960,440]]),'#fffbd0') +
      shape('M1180 372C1080 190 940 150 800 210C940 250 1060 310 1180 372Z',coat('#f8e2f4',deep)) + shape('M1180 420C1090 600 950 660 800 600C940 560 1060 490 1180 420Z',coat('#f8e2f4',deep))
  })(),p.foam),
  // One animal of a hundred, and a whale has swum in among them.
  siphonophore: () => scene(['#1d5a4a','#0f3a36','#082226'],(() => {
    const chain = along([[60,800],[90,480],[330,220],[760,150],[1160,190],[1400,400],[1330,640],[1090,700],[930,640]],5)
    const bell = stroke('M-30 70Q-70 160 -24 250T-46 420M34 70Q-6 170 40 260T14 390','#c9a4d8',20) + shape('M-84 -20C-84 -104 84 -104 84 -20C92 60 66 104 0 104S-92 60 -84 -20Z',coat('#b6a6c6','#80688f'),14) + oval(0,-38,62,48,'#e8f7b8')
    return glow(800,440,760,380,'#5aa870',.75) + `<defs><g id="bell">${bell}</g></defs>` + chain.map((s,i) => `<use href="#bell" transform="translate(${round(s.x)} ${round(s.y)}) rotate(${round(Math.atan2(-s.u,s.v)*180/PI)}) scale(${(1.12-.8*i/chain.length).toFixed(2)})"/>`).reverse().join('') +
      animal('sperm_whale','blue',800,480,420,4)
  })()),
  // Down the first one's open mouth and through all that came after it; the newest is just off.
  salp: () => scene(['#7a68b8','#7a68b8','#5b4a98'],(() => {
    const at7 = (t: number) => ({ x: round(640+t*60), y: round(440-t*24), r: 640*.62**t })
    let rings = ''
    for (let i=0;i<7;i++) {
      const [o,white,far] = [0,.33,.62].map(k => at7(i+k)) as [ReturnType<typeof at7>,ReturnType<typeof at7>,ReturnType<typeof at7>], s = o.r*.16
      const hoop = (q: typeof o) => ring(q.x,q.y,round(q.r*1.2),round(q.r))
      rings += shape(hoop(o),'#5aa8a0',round(18-i*1.6)) + path(hoop(white),p.foam) + path(hoop(far),i%2 ? '#93d6ca' : '#7cc6bb') + at(round(o.x-o.r*.66),round(o.y+o.r*.6),oval(0,0,s*1.16,s*1.16,line()) + oval(0,0,s,s,coat(seedling,'#a89a20')))
    }
    const end = at7(7)
    return rings + oval(end.x,end.y,end.r*1.2,end.r,p.foam) + food(420,250,74) + food(810,236,34)
  })()),
  // What goes in at the wide end comes out at the narrow one, and once more in light.
  pyrosome: () => scene(['#3f9a78','#2a7a62','#17503f'],(() => {
    const r = sequence(7), studs = ['','']
    for (let i=0;i<11;i++) for (const [j,k] of [-.8,-.42,0,.4,.78].entries()) { const t = i/10; studs[i%2] += ring(round(590+t*560-(1-k*k)*60*(1-t)+(j%2)*30*(1-t*.6)),round(410+k*(320-t*230)-t*50),round((30-t*18)*(.8+.4*r()))) }
    const ghost = shape('M-84 0L-150 -56L-130 0L-150 56ZM-90 0Q10 -92 124 0Q10 92 -90 0Z','#e8f7b8',0) + oval(62,-12,20,20,'#17503f')
    return beams(300,700,5) + glow(1330,380,330,330,'#e8f7b8',.8) + shape('M440 40C760 160 980 240 1190 286C1220 320 1220 390 1190 420C980 510 760 660 440 780Z',coat('#5fb898','#b8e08a')) + path(studs[0]!,p.foam) + path(studs[1]!,'#cfef8c') +
      shape(ring(440,410,196,372),'#e8f7b8') + path(ring(440,410,154,320),'#123f38',line(),10) + glow(440,410,150,300,'#cfef8c',.8) + animal('fry','blue',350,410,420,0) + animal('fry','blue',1290,250,230,-16) + at(1330,480,ghost,14,.95)
  })()),
  // Moves out through the wall, the roof comes down, and three meals roll after it.
  giant_larvacean: () => scene(['#8f7cc0','#6a5698','#453668'],inked('sparks',() => {
    const house = 'M600 190C470 90 230 120 130 300C50 480 80 690 270 730C500 760 740 740 880 690C960 640 940 560 850 520C780 480 850 420 890 370C930 290 860 260 780 310C710 340 690 260 600 190Z', plum = '#5a2f55'
    const tail = band([[1130,330],[1000,250],[900,340],[800,300]],64,18)
    return beams(1100,800,6,200) + shape(house,coat('#e2daf4','#a694cc')) + stroke('M590 196C420 240 280 460 300 724M590 196C540 330 490 560 540 742M590 196C680 340 730 500 740 724M330 140C190 270 130 480 200 690','#ef8edb',22) + stroke('M640 250Q720 380 800 340M250 560Q420 640 640 590',p.foam,16,.7) +
      food(860,600,62) + food(1020,640,52,p.pink) + food(1170,610,42) + shape(tail,coat(plum,'#8f5f80')) + shape(ring(1180,330,136,122),coat(plum,'#8f5f80')) + oval(1120,376,46,46,line()) + oval(1120,376,34,34,coat(seedling,'#a89a20')) +
      stroke('M900 170H1060M800 110H900M960 470H1040',p.foam,18)
  }),lilac),
}
