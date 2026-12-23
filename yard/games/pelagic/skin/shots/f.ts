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
  yeti_crab: () => scene(['#2b444e','#3f5c60','#7d7a58'],inked('bottom',() => {
    const r = sequence(5), wheat = ['#f1e769','#cf9d3a','#f6f0d2'], reach: At[] = [[640,360],[800,170],[960,130],[1060,170]]
    const back = Array.from({ length: 30 },(_,i) => [40+i*40,650-i*4,190+70*r(),-60-14*r()] as const), front = Array.from({ length: 26 },(_,i) => [20+i*46,700-i*4,170+50*r(),-56-16*r()] as const)
    return glow(860,420,620,330,'#ffe07a') + at(450,170,horns('M-70 0C-110 -90 -180 -110 -260 -90M70 0C110 -90 190 -110 270 -80')) + shape(band(reach,46,38),coat(chalk,dusk)) +
      shape('M150 640C130 320 280 140 480 140C690 140 830 320 810 640Z',coat(chalk,dusk)) +
      eye(440,310,68,[.26,.04],blind) + eye(700,310,68,[.26,.04],blind) +
      locks(back,34,['#cf9d3a','#a87628','#e3bb4c']) + food(890,400,50,'#a8dc4a') + food(1240,330,50,'#ff9a3a') + locks(front,34,wheat) + shape(band([[-40,730],[500,700],[1160,590]],66,52),coat(chalk,dusk)) + at(1180,570,claw(),-14,.86) +
      food(1190,220,56,'#a98af0') + at(1050,164,claw(),18,.42)
  }),fireLight),
  // Shoulder to shoulder at the door, chests out; a snout has thought better of it.
  hoff_crab: () => scene(['#8d7a78','#dcae88','#b98672'],inked('bottom',() => {
    const r = sequence(4), hair = ['#7a4326','#a8663a','#5e3220']
    const chest = Array.from({ length: 34 },(_,i) => { const row = i/7|0, c = i%7-3+(row%2)*.5; return [c*46*(1-row*.09),10+row*62,120+30*r(),90-c*7] as const })
    const man = horns('M-60 -236C-80 -300 -120 -330 -170 -320M60 -236C80 -300 120 -330 170 -320') + shape('M-300 560C-330 200 -300 40 -210 -40C-190 -190 -90 -250 0 -250S190 -190 210 -40C300 40 330 200 300 560Z',coat(chalk,dusk)) +
      lidded(-84,-120,48,[.1,.3],chalk,.42,14,blind) + lidded(84,-120,48,[-.1,.3],chalk,.42,-14,blind) + stroke('M-50 -36Q0 -64 50 -36',line(),14) + locks(chest,42,hair)
    const linked = at(-96,70,claw(),4,.44) + at(100,40,claw(),10,.44,true)
    return glow(800,250,900,420,'#ffe2b4') + `<defs><g id="man">${man}</g></defs>` + [[320,356,.94],[1280,356,.94],[800,350,1]].map(([x,y,k]) => `<use href="#man" transform="translate(${x} ${y}) scale(${k})"/>`).join('') + at(560,350,linked) + at(1040,350,linked,0,1,true) +
      at(790,636,shape('M-250 30C-180 -70 -40 -110 90 -90L120 -190Q190 -150 210 -70L420 -20L520 -110Q520 0 470 40Q500 90 500 170L400 60C260 130 -60 140 -250 30Z',coat('#5f7f9c','#d3dee2')) + eye(-70,-22,54,[.3,-.4],p.foam) + stroke('M-180 58Q-120 30 -70 74',line(),14) + path('M-190 -120Q-220 -70 -194 -50Q-164 -66 -190 -120Z','#d8f2fb',line(),8),0,.8)
  }),fireLight),
  // One of his has gone down between his feet, and up goes the great claw.
  king_crab: () => scene(['#3d3360','#8a4a5a','#ffb84a'],inked('sparks',() => {
    const dark = '#6a142c', horn = '#ffd98a'
    const walk = ([[[-120,40],[-330,-170],[-520,60],[-640,440]],[[-110,70],[-280,-70],[-400,120],[-460,440]],[[-90,100],[-210,30],[-270,180],[-280,440]]] as At[][]).map(l => path(along(l,4).filter((_,i) => i%2 === 1 && i < 11).map(s => `M${round(s.x-26*s.v)} ${round(s.y+26*s.u)}L${round(s.x+92*s.u)} ${round(s.y+92*s.v)}L${round(s.x+26*s.v)} ${round(s.y-26*s.u)}Z`).join(''),horn,line(),8) + shape(band(l,58,14),dark)).join('')
    return glow(700,440,900,440,'#ffe58a') + at(620,300,both('walk',walk)) + ground(690,'#5a3040','#2a1630') +
      at(-100,0,path([-3,-2,-1,0,1,2,3].map(i => `M${720+i*66-28} ${170+i*i*12}L${720+i*88} ${40+i*i*16}L${720+i*66+28} ${170+i*i*12}Z`).join(''),horn,line(),10) + shape('M480 330C480 190 600 130 720 130S960 190 960 330S850 480 720 480S480 480 480 330Z',coat(dark,'#f08a4a')) +
      lidded(760,310,46,[.34,-.1],dark,.36,14,p.foam) + lidded(884,310,46,[.34,-.1],dark,.36,-14,p.foam) +
      shape(band([[920,420],[1090,560],[1250,500],[1262,400]],58,70),coat(dark,'#f08a4a')) + at(1236,370,shape('M-130 -40C-90 -110 80 -120 140 -50C190 60 120 160 10 160S-160 70 -130 -40Z',coat('#a8243e',dark)) + shape('M44 20C10 -70 90 -200 210 -270C240 -130 210 -20 140 24C100 44 60 44 44 20Z',coat('#fae8b0','#d99a5a')) + shape('M-60 40C-170 0 -200 -160 -90 -280C-94 -180 -70 -120 0 -80C40 -40 0 50 -60 40Z',coat('#fae8b0','#d99a5a')) + path('M140 56L220 70L112 112ZM-124 60L-200 96L-90 116Z',horn,line(),8),0,.94)) +
      at(610,640,shape('M-30 -20L-60 -104L50 -30Z',p.cream,10) + shape('M130 0Q30 -76 -100 -14L-190 -66Q-176 0 -190 62L-100 22Q30 84 130 0Z',coat(p.cream,'#c9ab9c')) + stroke('M44 -26L86 18M86 -26L44 18',line(),14))
  }),fireLight),
  // From behind the little one: both gloves have landed at once.
  boxer_crab: () => scene(['#e9f0a4','#b7cc6a','#8a9a4e'],(() => {
    const red = '#b8243a', bone = '#f3ead2', sleeve = 'M590 700Q440 660 410 480M1010 700Q1160 660 1190 480', skin = '#5c8c7c'
    return glow(800,300,900,480,p.foam) + shape('M800 -90C560 -90 420 0 330 60C250 110 200 260 230 380C260 560 480 620 560 720L600 900H1000L1040 720C1120 620 1340 560 1370 380C1400 260 1350 110 1270 60C1180 0 1040 -90 800 -90Z',coat(skin,'#9ccaa4')) +
      eye(664,230,112,[.24,.1],p.foam) + eye(936,230,112,[-.24,.1],p.foam) + stroke('M560 80Q640 20 740 70M1040 80Q960 20 860 70',line(),28) + stroke('M600 350Q560 420 600 500M1000 350Q1040 420 1000 500',line(),16) +
      shape('M728 372Q764 326 800 354Q836 326 872 372Q900 408 856 426Q900 452 864 488Q800 520 736 488Q700 452 744 426Q700 408 728 372Z',coat('#e88aa0','#a84a6a')) + stroke('M750 425Q800 408 850 425',line(),14) +
      stroke(sleeve,line(),112) + stroke(sleeve,bone,84) + path('M494 620L432 664M1106 620L1168 664M420 520L340 534M1180 520L1260 534','none',red,44) + `<defs><g id="pom">${pompom()}</g></defs>` + '<use href="#pom" transform="translate(420 320) scale(1.14)"/><use href="#pom" transform="translate(1180 320) rotate(24) scale(1.14)"/>' +
      oval(706,528,50,54,line()) + oval(894,528,50,54,line()) + oval(706,528,36,40,'#cfe85a') + oval(894,528,36,40,'#cfe85a') +
      shape('M480 860C480 640 630 536 800 536S1120 640 1120 860Z',coat('#f6e6b0','#dcae8a')) + stroke('M690 560L724 640L640 730M724 640H876L960 730M876 640L910 560M640 730L520 700M960 730L1080 700M640 730L660 820M960 730L940 820',red,34) +
      stroke('M170 190L90 140M150 330H60M1430 190L1510 140M1450 330H1540',p.foam,22)
  })(),p.foam),
  // Its arms are three times as long as it is: all of it, to me.
  squat_lobster: () => scene(['#bfa678','#a98f62','#86704c'],inked('bottom',() => {
    const r = sequence(3), mauve = '#8f5f80', rosy = '#e8bccb', plum = '#a86f8c'
    const grain = Array.from({ length: 8 },(_,i) => `M-20 ${70+i*100}q400 ${round(50*r()-25)} 820 ${round(30*r()-15)}t840 ${round(20*r())}`).join(''), legs = 'M330 300L250 150L150 100M280 320L160 220L50 230M330 500L250 650L150 700M280 480L160 580L50 570'
    const limb = (s: 1|-1) => shape(band([[470,400+s*70],[640,400+s*236],[960,400+s*272],[1190,400+s*232]],42,46),coat(rosy,plum)) +
      at(1190,400+s*236,`<g transform="scale(1 ${s})">${shape('M-46 -40C0 -90 80 -116 270 -96C180 -70 130 -40 112 -4C160 6 210 30 250 76C160 100 40 90 -46 44Z',coat(rosy,plum))}</g>`,s*-112,.92)
    return stroke(grain,'#9a8056',12) + stroke('M1360 420q60 -44 120 0t120 0','#9a8056',12) +
      [[1080,280,.92,coin.drift],[1100,510,.92,coin.heat],[900,250,.8,coin.heat],[900,560,.86,coin.glow],[1000,410,.7,coin.drift]].map(([x,y,k,of]) => at(x as number,y as number,(of as () => string)(),0,k as number)).join('') +
      shape('M716 296A142 142 0 1 1 716 504Q768 478 742 442Q792 404 748 362Q770 326 716 296Z',coat('#7fc04a','#d2f878')) + path('M790 316A88 88 0 1 1 790 484','none','#e8f7b8',14) + path(ring(806,366,24)+ring(870,366,24)+ring(806,434,24)+ring(870,434,24),'#e8f7b8') + oval(660,350,15,15,'#a8dc4a') + oval(644,430,20,20,'#a8dc4a') +
      limb(1) + limb(-1) + stroke(legs,line(),48) + stroke(legs,mauve,24) + shape('M250 400C60 250 -60 300 -60 400S60 550 250 400Z',coat(rosy,plum)) + shape('M170 400C170 260 330 230 430 262C520 296 550 350 590 400C550 450 520 504 430 538C330 570 170 540 170 400Z',coat(mauve,'#5c3a58')) +
      eye(490,306,54,[.36,.16],p.foam) + eye(490,494,54,[.36,-.16],p.foam)
  }),fireLight),
  // The bite that was meant for the crab: it has a mouth full of petals now.
  cloak_anemone: () => scene(['#56706f','#a89a80','#e2ca9e'],inked('bottom',() => {
    const petal = (from: number, to: number, n: number, long: number) => Array.from({ length: n },(_,i) => at(690,330,shape(`M0 -44Q${round(long*.6)} -60 ${long} ${i%2 ? -34 : 20}Q${round(long*.55)} 48 0 44Z`,coat(i%2 ? '#f8f0f4' : '#ecc0d2','#c78aa8')),round(from+(to-from)*i/(n-1)))).join('')
    const meat = '#e0705e', stalks = 'M420 620L372 480M524 620L540 480'
    return shape('M1660 -60H1000C840 -10 720 60 640 170C620 206 650 226 700 226L1120 330L770 452C730 480 770 550 850 560C1100 630 1400 630 1660 590Z',coat('#5f7c96','#d3dee2')) + path('M680 220L1120 330L770 454Q1010 470 1200 340Q1020 230 680 220Z','#7a2f4c',line(),12) +
      shape('M560 640C600 540 640 480 640 400H780C790 470 860 520 960 560L900 700H600Z',coat('#f8f0f4','#d6a6be')) + petal(-46,46,5,190) + petal(66,294,12,290) + oval(690,330,70,62,line()) + oval(690,330,57,49,'#b98aa8') + oval(694,336,28,20,'#5c3a58') + path('M690 176L742 316L800 196ZM810 206L850 326L908 232ZM780 486L826 376L880 470Z',p.foam,line(),10) +
      eye(1110,170,100,[-.36,.3],p.foam) + stroke('M980 56Q1090 0 1230 60',line(),26) + path('M1196 250Q1150 330 1190 360Q1240 340 1196 250Z','#d8f2fb',line(),10) +
      shape('M640 690C700 560 860 520 960 570C1120 610 1260 690 1360 800H640Z',coat('#e3c25a','#a87f3a')) + stroke('M980 580Q930 680 960 800M1120 640Q1080 720 1100 800','#a87f3a',14) + shape('M560 640C640 520 820 500 940 566C880 620 860 700 880 800H560Z',coat('#f8f0f4','#d6a6be')) + path(ring(730,610,36,26)+ring(820,680,30,38)+ring(680,700,28,22),'#8f4f86') +
      shape(blob([[330,650],[410,590],[550,600],[630,700],[560,820],[340,820]]),coat(meat,'#a83f48')) + stroke(stalks,line(),52) + stroke(stalks,meat,26) + eye(368,440,68,[.3,-.3],p.foam) + eye(544,440,68,[.3,-.3],p.foam) + stroke('M420 690Q470 726 530 694',line(),14)
  }),fireLight),
  // White goes in, and every colour comes out of it: one for each that stands there.
  comb_jelly: () => {
    const cols = ['#ff8fc8','#ffb52e','#f8ec5a','#a8e04a','#5fd0c8','#a98af0'], from = 1030
    const rows = [-1,-.62,-.2,.22,.64,1].map((k,i) => { const d = `M250 400C310 ${round(400+k*428)} 870 ${round(400+k*428)} ${from} 400`; return path(d,'none',line(),58) + cols.map((c,j) => path(d,'none',c,36).replace('/>',` stroke-dasharray="42 330" stroke-dashoffset="${-j*62-i*24}"/>`)).join('') }).join('')
    const fry = (c: string) => shape('M-84 0L-150 -56L-130 0L-150 56ZM-90 0Q10 -92 124 0Q10 92 -90 0Z',coat(c,p.foam),12) + eye(62,-12,24,[.2,.1],p.foam)
    return scene(['#175246','#2a8068','#4aa884'],path('M-20 70L340 330V470L-20 270Z',p.foam) + cols.map((c,i) => path(`M${from-60} 400L1640 ${-150+i*184}V${36+i*184}Z`,c)).join('') +
      path('M250 400C310 -28 870 -28 1030 400C870 828 310 828 250 400Z',coat('#8fd8cc','#cfeee4')) + rows + oval(490,176,110,34,p.foam,.85) +
      at(1190,214,fry('#ffb52e'),8,.86,true) + at(1236,404,fry('#a8e04a'),0,.86,true) + at(1190,594,fry('#a98af0'),-8,.86,true),p.foam)
  },
  // Her best trick is half down already, and it does not let go of it.
  bloody_belly: () => scene(['#b4e6f0','#6fbcd0','#2f7a9a'],(() => {
    const pink = '#e4a2dc', deep = '#b070ba', beads = ['#fcfff5','#f8e04a','#a8e04a','#ef8edb']
    const comb = (d: string) => path(d,'none',line(),50) + beads.map((c,j) => path(d,'none',c,30).replace('/>',` stroke-dasharray="40 200" stroke-dashoffset="${-j*60}"/>`)).join('')
    return beams(760,900,6) + glow(1060,400,420,380,'#fff6b0') + shape('M960 330C820 60 520 -30 300 50C60 140 0 290 20 430C50 660 230 780 450 770C700 750 860 620 960 470L800 400Z',coat(pink,deep)) + comb('M850 170C660 50 440 30 290 90C140 150 60 290 80 440') + comb('M860 610C720 710 520 740 370 700C230 660 140 570 100 500') +
      shape('M150 330C150 200 280 150 430 170C630 200 730 330 870 396C740 450 620 580 450 590C260 600 150 480 150 330Z',coat('#d8243c','#8e1430')) + shape(burst(1050,400,11,250,132,.2),'#ffe36a') + path(burst(1050,400,11,150,84,.2),p.foam) +
      shape('M1050 340C960 170 800 130 650 200C800 240 920 300 940 372Q990 340 1050 340Z',coat('#f8e2f4',deep)) + shape('M1050 462C960 640 810 680 660 610C800 570 920 510 940 430Q990 466 1050 462Z',coat('#f8e2f4',deep)) +
      arm([[1700,660],[1560,600],[1440,420],[1310,250],[1180,250],[1140,370],[1210,440]],96,26,-1) + stroke('M1060 110L1070 40M1290 600L1350 660M1110 690L1124 760',p.foam,20)
  })(),p.foam),
  // One animal of a hundred, and a whale has swum in among them.
  siphonophore: () => scene(['#1d5a4a','#0f3a36','#082226'],(() => {
    const chain = along([[60,800],[90,480],[330,220],[760,150],[1160,190],[1400,400],[1330,640],[1090,700],[930,640]],5)
    const bell = stroke('M0 70Q-50 150 6 220T-16 330','#c9a4d8',30) + shape('M-84 -20C-84 -104 84 -104 84 -20C92 60 66 104 0 104S-92 60 -84 -20Z',coat('#b6a6c6','#80688f'),14) + oval(0,-38,62,48,'#e8f7b8')
    return glow(800,440,760,380,'#5aa870',.75) + `<defs><g id="bell">${bell}</g></defs>` + chain.map((s,i) => `<use href="#bell" transform="translate(${round(s.x)} ${round(s.y)}) rotate(${round(Math.atan2(-s.u,s.v)*180/PI)}) scale(${(1.12-.8*i/chain.length).toFixed(2)})"/>`).reverse().join('') +
      animal('sperm_whale','blue',800,500,400,4) + eye(848,544,24,[.1,-.36],p.foam)
  })()),
  // Down the first one's open mouth and through all that came after it; the newest is just off.
  salp: () => scene(['#7a68b8','#8a78c8','#5b4a98'],(() => {
    const at5 = (t: number) => ({ x: round(620+t*96), y: round(440-t*30), r: 640*.66**t }), hoop = (t: number) => { const q = at5(t); return ring(q.x,q.y,round(q.r*1.2),round(q.r)) }
    const skins = [['#8fd8cc','#fcfff5','#7cc6bb'],['#6fbfb4','#f0f8ec','#5fb0a6'],['#4f9f98','#d8ece2','#43908a'],['#357f7c','#b4d6cc','#2c706e'],['#226060','#8fbcb4','#1a5052']]
    const end = at5(5), one = shape('M-60 -44C-30 -62 30 -62 60 -38L64 36C30 62 -30 64 -60 46Z',coat('#87d0c0','#5a9a94'),9) + stroke('M-30 -44Q-40 0 -30 46M10 -46Q2 0 10 48',p.foam,11) + oval(-44,34,18,18,seedling)
    return skins.map(([near,white,far],i) => { const o = at5(i), s = o.r*.17; return shape(hoop(i),near!,round(20-i*2.4)) + path(hoop(i+.3),white!) + path(hoop(i+.6),far!) + at(round(o.x-o.r*.7),round(o.y+o.r*.56),oval(0,0,s+9,s+9,line()) + oval(0,0,s,s,coat(seedling,'#a89a20'))) }).join('') +
      shape(ring(end.x,end.y,round(end.r*1.2),round(end.r)),'#fff6b0') + at(end.x+6,end.y,one,-24) + food(470,250,84)
  })()),
  // What goes in at the wide end comes out at the narrow one, and once more in light.
  pyrosome: () => scene(['#3f9a78','#2a7a62','#17503f'],(() => {
    const r = sequence(7), studs = ['','']
    for (let i=0;i<10;i++) for (const [j,k] of [-.8,-.42,0,.4,.78].entries()) { const t = i/9; studs[i%2] += ring(round(590+t*400-(1-k*k)*50*(1-t)+(j%2)*26*(1-t*.6)),round(410+k*(320-t*220)-t*40),round((31-t*17)*(.8+.4*r()))) }
    const rim = [0,1,2,3,4].map(i => ring(640+i*82,120+i*36,26-i*3)+ring(640+i*82,688-i*50,26-i*3)).map(d => shape(d,p.foam)).join('')
    const twin = shape('M-84 0L-150 -56L-130 0L-150 56ZM-90 0Q10 -92 124 0Q10 92 -90 0Z','#f2fbd0',0) + oval(62,-12,20,20,'#17503f')
    return beams(300,700,5) + glow(1170,390,330,330,'#e8f7b8',.9) + rim + shape('M440 40C700 150 860 230 1020 290C1050 324 1050 400 1020 434C860 510 700 650 440 780Z',coat('#5fb898','#b8e08a')) + path(studs[0]!,p.foam) + path(studs[1]!,'#cfef8c') +
      shape(ring(440,410,186,372),'#e8f7b8') + path(ring(440,410,144,320),'#123f38',line(),10) + glow(440,410,140,300,'#cfef8c',.8) + animal('fry','blue',430,410,400,0) + animal('fry','blue',1176,270,270,-8) + at(1190,500,twin,8,.98)
  })()),
  // Moves out through the wall, the roof comes down, and three meals roll after it.
  giant_larvacean: () => scene(['#8f7cc0','#6a5698','#453668'],inked('sparks',() => {
    const plum = '#5a2f55', house = 'M620 230C560 170 540 210 470 160C380 90 190 110 110 300C40 480 80 690 270 726C500 756 740 740 880 690C960 640 940 560 850 520C790 480 850 430 880 370C920 290 850 260 780 300C720 330 670 290 620 230Z'
    const tail = band([[1130,330],[1010,240],[900,360],[790,330]],70,20)
    return beams(1100,800,6,200) + glow(1160,360,470,430,'#efe8ff') + shape(house,coat('#e2daf4','#a694cc')) + shape('M700 330C760 250 880 260 890 340C880 410 830 440 800 430C760 420 720 400 700 330Z','#3b2458') + stroke('M520 196C250 210 160 480 270 712M520 196C380 260 330 560 420 736M520 196C560 330 570 560 560 740M520 196C680 300 740 520 700 730','#ef8edb',22) + shape('M470 196C480 150 440 130 390 136L330 60C420 40 560 80 580 200Z',coat('#ede8f8','#a694cc')) + stroke('M700 420Q640 440 610 420M780 470Q700 520 630 510',line(),12) +
      food(860,600,62) + food(1020,640,52,p.pink) + food(1170,610,42) + shape(tail,coat(plum,'#8f5f80')) + shape(ring(1180,330,136,122),coat(plum,'#8f5f80')) + oval(1120,376,46,46,line()) + oval(1120,376,34,34,coat(seedling,'#a89a20')) +
      stroke('M900 170H1060M800 110H900M960 470H1040',p.foam,18)
  }),lilac),
}
