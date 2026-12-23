import { along, animal, arm, at, band, beams, blob, coat, eye, fireLight, food, glow, gradient, ground, inked, lilac, line, oval, p, path, ring, scene, sequence, shadow, shape, stroke, type At, type Scenes } from '../scenes/kit.ts'
import type { Act } from '../palette.ts'
import { both, lidded } from './kit.ts'

const { round, sin, cos, PI } = Math
const seedling = '#e5d53d'

/** The fry of the floor in the line of these pictures; `tint` is a coat of its own. */
const fry = (act: Act, x: number, y: number, width: number, angle = 0, flip = false, tint = '') => {
  const art = animal('fry',act,x,y,width,angle,flip).replace('stroke-width="5"',`stroke-width="${round(8400/width)}"`)
  return tint ? art.replaceAll('ede6c7ede4e9',tint.slice(1)+'fcfff5').replaceAll('ede6c7',tint.slice(1)).replaceAll('fry"',`fry${tint.slice(1)}"`) : art
}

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

/** A source on the wood, from above: the snow's and the vent's. */
const coin = {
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
  // One of his lies between his feet. He stands before the fire, black but for his eyes and the great claw, and the hunter sees it go up.
  king_crab: () => scene(['#3d3360','#8a4a5a','#ffb84a'],inked('sparks',() => {
    const dark = '#43112c', rim = '#c2482e', horn = '#ffc070'
    const walk = ([[[-120,40],[-330,-190],[-500,40],[-600,440]],[[-110,70],[-280,-90],[-400,110],[-440,440]],[[-90,100],[-200,10],[-270,170],[-270,440]]] as At[][]).map(l => path(along(l,4).filter((_,i) => i%2 === 1 && i < 11).map(s => `M${round(s.x-26*s.v)} ${round(s.y+26*s.u)}L${round(s.x+92*s.u)} ${round(s.y+92*s.v)}L${round(s.x+26*s.v)} ${round(s.y-26*s.u)}Z`).join(''),horn,line(),8) + shape(band(l,56,14),dark)).join('')
    return glow(700,480,980,430,'#ffe58a') + at(410,270,both('walk',walk)) + ground(660,'#5a3040','#2a1630') +
      at(-44,0,shape('M1720 -70H1420C1300 -40 1190 70 1160 210C1140 290 1130 330 1160 380C1190 420 1170 460 1220 500C1330 560 1500 590 1720 590Z',coat('#5b5f8a','#e0a07a')) + path('M1196 440Q1300 330 1450 420L1430 470Q1300 410 1216 486Z','#f6e9cc',line(),12) + stroke('M1250 404L1262 450M1312 382V428M1374 388L1364 438',line(),9) +
      oval(1296,226,84,92,line()) + oval(1296,226,70,78,p.foam) + oval(1262,232,20,24,p.pupil) + stroke('M1216 104Q1290 40 1384 74',line(),24)) +
      at(410,0,path([-3,-2,-1,0,1,2,3].map(i => `M${i*66-28} ${156+i*i*12}L${i*90} ${16+i*i*16}L${i*66+28} ${156+i*i*12}Z`).join(''),horn,line(),10) + shape('M-240 310C-240 170 -120 112 0 112S240 170 240 310S130 470 0 470S-240 460 -240 310Z',dark) + path('M-218 372C-180 448 -90 456 0 456S180 448 218 372C170 426 90 432 0 432S-170 426 -218 372Z',rim) +
        lidded(44,304,46,[.34,-.04],dark,.32,7,'#ffe07a') + lidded(164,304,46,[.34,-.04],dark,.32,-7,'#ffe07a')) +
      shape(band([[590,400],[716,570],[850,550],[872,430]],54,70),dark) + at(878,396,shape('M-130 -40C-90 -110 80 -120 140 -50C190 60 120 160 10 160S-160 70 -130 -40Z',coat('#a8243e',dark)) + shape('M44 20C10 -70 90 -200 210 -270C240 -130 210 -20 140 24C100 44 60 44 44 20Z',coat('#fae8b0','#d99a5a')) + shape('M-60 40C-170 0 -200 -160 -90 -280C-94 -180 -70 -120 0 -80C40 -40 0 50 -60 40Z',coat('#fae8b0','#d99a5a')) + path('M-124 60L-200 96L-90 116ZM140 56L220 70L112 112Z',horn,line(),8),12,1.04) +
      oval(500,670,190,24,line(),.5) + fry('sparks',496,614,370,174,true) + oval(591,609,44,42,p.cream) + stroke('M560 624Q591 584 623 618',line(),13)
  }),fireLight),
  // From behind the little one: both gloves have landed at once.
  boxer_crab: () => scene(['#e9f0a4','#b7cc6a','#8a9a4e'],(() => {
    const red = '#b8243a', bone = '#f3ead2', sleeve = 'M500 690Q340 640 384 440M1100 690Q1260 640 1216 440', legs = 'M420 640Q300 600 200 830M1180 640Q1300 600 1400 830', stalks = 'M690 520L668 410M910 520L932 410', back = 'M352 900C330 640 520 470 800 470S1270 640 1248 900Z'
    const net = 'M700 440L720 546L650 600L566 580L500 480M900 440L880 546L950 600L1034 580L1100 480M720 546H880M650 600L660 690L580 820M950 600L940 690L1020 820M660 690L800 736L940 690M566 580L470 650L330 620M1034 580L1130 650L1270 620M470 650L490 820M1130 650L1110 820M800 736V820'
    return glow(800,300,900,480,p.foam) + shape('M800 -90C560 -90 420 0 330 60C250 110 200 260 230 380C260 560 480 620 560 720L600 900H1000L1040 720C1120 620 1340 560 1370 380C1400 260 1350 110 1270 60C1180 0 1040 -90 800 -90Z','#5f8878') +
      eye(694,204,90,[.24,.14],p.foam) + eye(906,204,90,[-.24,.14],p.foam) + stroke('M580 116Q640 46 744 60M1020 116Q960 46 856 60',line(),26) +
      shape('M748 348Q774 314 800 334Q826 314 852 348Q874 374 842 388Q874 408 846 434Q800 458 754 434Q726 408 758 388Q726 374 748 348Z',coat('#d88a98','#a84a6a')) + stroke('M764 388Q800 374 836 388',line(),12) +
      stroke(legs,line(),84) + stroke(legs,bone,56) + path('M300 690L346 730M1300 690L1254 730','none',red,40) + stroke(sleeve,line(),112) + stroke(sleeve,bone,84) + path('M400 640L466 590M1200 640L1134 590M330 536L418 524M1270 536L1182 524','none',red,44) + `<defs><g id="pom">${pompom()}</g></defs>` + '<use href="#pom" transform="translate(396 312) scale(1.12)"/><use href="#pom" transform="translate(1204 312) rotate(24) scale(1.12)"/>' +
      stroke(stalks,line(),66) + stroke(stalks,bone,40) + path('M652 462L700 454M948 462L900 454','none',red,20) + at(800,0,both('ball',oval(134,392,54,56,line()) + oval(134,392,41,43,'#cfe85a') + oval(124,370,30,22,p.pupil) + oval(114,364,8,6,p.foam))) +
      `<clipPath id="back"><path d="${back}"/></clipPath><g clip-path="url(#back)">` + path(back,coat('#f8eccb','#dca98a')) + path('M720 546H880L950 600L940 690L800 736L660 690L650 600Z','#f0c8a0') + stroke(net,red,34) + '</g>' + shape(back,'none') +
      stroke('M170 190L90 140M150 330H60M1430 190L1510 140M1450 330H1540',p.foam,22)
  })(),p.foam),
  // Its arms are three times as long as it is, and it rakes the whole table in.
  squat_lobster: () => scene(['#bfa678','#a98f62','#86704c'],inked('bottom',() => {
    const r = sequence(3), mauve = '#8f5f80', rosy = '#e8bccb', plum = '#a86f8c', deep = '#5c3a58'
    const grain = Array.from({ length: 8 },(_,i) => `M-20 ${70+i*100}q400 ${round(50*r()-25)} 820 ${round(30*r()-15)}t840 ${round(20*r())}`).join('')
    const legs = 'M690 260L560 150L450 170M680 310L520 230L420 280M700 350L560 330L490 400', feelers = 'M-22 424C-200 520 -330 420 -380 300S-500 90 -620 110'
    const nip = shape('M-40 -56C40 -120 160 -130 290 -60C220 -60 150 -50 120 -14C160 0 220 30 250 90C150 110 30 100 -40 56Z',coat(rosy,plum)), limb = (all: At[]) => shape(band(all,44,54),coat(rosy,plum))
    const bitten = 'M-92 -70Q-72 -44 -56 -78Q-32 -18 4 -62Q36 -20 58 -78Q76 -44 92 -70A116 116 0 1 1 -92 -70Z'
    return stroke(grain,'#9a8056',12) + at(100,40,at(800,0,both('legs',at(-800,0,stroke(legs,line(),56) + stroke(legs,mauve,32))) + both('feelers',stroke(feelers,line(),32) + stroke(feelers,rosy,12))) +
      [2,1,0].map(i => shape(`M${690+i*24} ${190-i*46}Q800 ${70-i*46} ${910-i*24} ${190-i*46}Q800 ${250-i*46} ${690+i*24} ${190-i*46}Z`,coat(i%2 ? mauve : rosy,plum))).join('') +
      at(556,610,coin.drift(),0,1.06) + at(1046,620,coin.heat(),0,1.06) + limb([[700,300],[520,200],[330,260],[270,440],[330,590]]) + limb([[900,300],[1080,200],[1270,260],[1330,440],[1280,590]]) + at(340,614,nip,-4) + at(1276,624,`<g transform="scale(1 -1)">${nip}</g>`,184) +
      at(800,556,shape(bitten,'#e8f7b8') + at(0,6,path(bitten,'#3f8f45'),0,.82) + path(ring(-26,4,20)+ring(26,4,20)+ring(-26,54,20)+ring(26,54,20),'none','#e8f7b8',13)) + oval(690,470,14,14,'#a8d850') + oval(916,464,18,18,'#a8d850') +
      shape('M670 290C660 200 720 170 800 170S940 200 930 290C925 360 860 400 800 450C740 400 675 360 670 290Z',coat(mauve,deep)) + stroke('M716 250Q800 290 884 250M730 306Q800 340 870 306',deep,12) +
      at(800,0,both('eyes',oval(68,372,48,48,line()) + oval(68,372,36,36,rosy) + oval(66,376,28,28,p.pupil) + oval(56,364,9,8,p.foam))),0,.875)
  }),fireLight),
  // The bite that was meant for the crab: it has a mouth full of petals now, and he looks out from under the hem.
  cloak_anemone: () => scene(['#56706f','#a89a80','#e2ca9e'],inked('bottom',() => {
    const skin = '#6f7a4a', pale = '#d8d4a0', meat = '#e0705e', white = '#f8f0f4', rose = '#ecc0d2', shade = '#d6a6be', r = sequence(9)
    const fingers = (n: number, k: number, turn: number, color: string) => Array.from({ length: n },(_,i) => { const a = 360*i/n+turn, c = cos(a*PI/180), l = round(k*(170+(c < 0 ? 170 : 90)*Math.abs(c)+24*r())), b = i%2 ? 24 : -28; return at(730,316,shape(`M0 -38Q${round(l*.55)} ${-54+b} ${l-10} ${b-20}Q${l+26} ${b+4} ${l-14} ${b+24}Q${round(l*.5)} ${46+b*.6} 0 38Z`,coat(color,shade)),round(a)) }).join('')
    const tooth = (x: number, y: number, a: number) => at(x,y,path('M-46 -14L4 92L48 -14Z',p.cream,line(),11),a), stem = band([[660,330],[640,480],[690,640]],58,96)
    return shape('M1660 -90H840C660 -70 520 40 520 200C500 420 600 600 780 640C1030 720 1400 700 1660 680Z',coat(skin,pale)) + shape(ring(850,320,320,256),'#c08a80',18) + path(ring(862,322,280,220),'#5a1f3a',line(),10) +
      tooth(900,96,0) + tooth(1030,136,-18) + tooth(900,548,180) + tooth(1030,508,198) +
      eye(1230,170,88,[-.36,.3],p.iris) + shape('M1116 140Q1220 90 1346 160Q1340 40 1230 44T1116 140Z',skin,12) +
      shape('M800 700C860 600 980 590 1070 640C1200 680 1300 740 1380 830H740Z',coat('#e3c25a','#a87f3a')) + stroke('M1100 660Q1050 730 1070 830M1220 706Q1180 770 1200 830','#a87f3a',14) +
      shape(stem,coat(rose,shade)) + shape('M510 830C440 740 480 600 600 570C760 530 930 560 1020 640C950 680 930 740 940 830Z',coat(white,shade)) + path(ring(860,630,38,26)+ring(690,650,34,26)+ring(810,720,30,34),'#8f4f86') + fingers(13,1,8,rose) + fingers(9,.68,20,white) + oval(730,316,72,66,line()) + oval(730,316,58,52,'#a87a9c') +
      shape(blob([[300,720],[380,640],[520,650],[610,720],[590,860],[310,860]]),coat(meat,'#a83f48')) + eye(384,612,62,[.32,-.3],p.foam) + eye(528,618,62,[.32,-.3],p.foam) + stroke('M424 744Q456 722 490 746',line(),13)
  }),fireLight),
  // White goes in, and every colour comes out of it: one for each that stands there.
  comb_jelly: () => {
    const cols = ['#ff8fc8','#ffb52e','#f8ec5a','#a8e04a','#5fd0c8','#a98af0'], from = 1030
    const rows = [-1,-.62,-.2,.22,.64,1].map((k,i) => { const d = `M250 400C310 ${round(400+k*428)} 870 ${round(400+k*428)} ${from} 400`; return path(d,'none',line(),58) + cols.map((c,j) => path(d,'none',c,36).replace('/>',` stroke-dasharray="42 330" stroke-dashoffset="${-j*62-i*24}"/>`)).join('') }).join('')
    return scene(['#175246','#2a8068','#4aa884'],path('M-20 70L340 330V470L-20 270Z',p.foam) + cols.map((c,i) => path(`M${from-60} 400L1640 ${-150+i*184}V${36+i*184}Z`,c)).join('') +
      path('M250 400C310 -28 870 -28 1030 400C870 828 310 828 250 400Z',coat('#8fd8cc','#cfeee4')) + rows + oval(490,176,110,34,p.foam,.85) +
      fry('blue',1190,214,270,8,true,'#ffb52e') + fry('blue',1236,404,270,0,true,'#a8e04a') + fry('blue',1190,594,270,-8,true,'#a98af0'),p.foam)
  },
  // Her best trick is down, and the arm that held it with it: the purse is drawing shut.
  bloody_belly: () => scene(['#b4e6f0','#6fbcd0','#2f7a9a'],(() => {
    const pink = '#e4a2dc', deep = '#b070ba', wine = '#7a0f28', beads = ['#fcfff5','#f8e04a','#a8e04a','#ef8edb'], on = (...all: readonly At[]) => all.map(([a,b]): At => [round(560+a*.9-b*.42),round(250+a*.42+b*.9)])
    const [gem] = on([500,-30])
    const row = (k: number, i: number) => `<defs><path id="row${i}" fill="none" d="M${along(on([190,-230*k],[430,-330*k],[760,-310*k],[980,-150*k],[1050,-10*k]),4).map(s => `${round(s.x)} ${round(s.y)}`).join('L')}"/></defs><use href="#row${i}" stroke="${line()}" stroke-width="50"/>` + beads.map((c,j) => `<use href="#row${i}" stroke="${c}" stroke-width="30" stroke-dasharray="40 200" stroke-dashoffset="${-j*60}"/>`).join('')
    const lip = (k: 1|-1) => shape(blob(on([420,-250*k],[260,-262*k],[60,-220*k],[-90,-140*k],[-120,-84*k],[-40,-92*k],[90,-104*k],[230,-130*k],[380,-196*k])),coat('#f8e2f4',deep))
    return beams(300,900,6) + shape(blob(on([-10,-70],[150,-250],[430,-380],[780,-360],[1070,-150],[1070,150],[780,360],[430,380],[150,250],[-10,70])),coat(pink,deep)) + [1,-1,.66,-.66].map(row).join('') +
      shape(blob(on([60,-30],[260,-160],[560,-196],[820,-130],[880,0],[820,130],[560,196],[260,160],[60,30])),'#cf2338') + path(blob(on([320,120],[560,146],[780,80],[860,20],[820,130],[560,190],[330,166])),'#9c142c') +
      glow(...gem!,270,220,'#ffd860') +
      path(blob(on([-90,0],[-70,-130],[80,-136],[190,-120],[150,0],[190,120],[80,136],[-70,130])),p.foam) + arm([[-120,700],[60,640],[170,500],[240,330],[350,210],[480,206],[600,270],[700,316]],104,46,-1) + arm(on([110,2],[230,24],[380,50],[500,46],[580,-10],[560,-90]),46,20,0,{ back: wine, light: '#a82440', dark: wine, cup: wine }) + oval(...gem!,72,72,'#ffe9a0') + oval(...gem!,46,46,p.foam) + lip(1) + lip(-1)
  })(),p.foam),
  // One animal of a hundred, and a whale has swum in among them.
  siphonophore: () => scene(['#1d5a4a','#0f3a36','#082226'],(() => {
    const chain = along([[60,800],[90,480],[330,220],[760,150],[1160,190],[1400,400],[1330,640],[1090,700],[930,640]],5)
    const bell = stroke('M0 70Q-46 140 6 200T-14 290','#c9a4d8',30) + shape('M-84 -20C-84 -104 84 -104 84 -20C92 60 66 104 0 104S-92 60 -84 -20Z',coat('#b6a6c6','#80688f'),14) + oval(0,-38,62,48,'#e8f7b8')
    return glow(790,480,620,330,'#7cc48a',.85) + `<defs><g id="bell">${bell}</g></defs>` + chain.map((s,i) => `<use href="#bell" transform="translate(${round(s.x)} ${round(s.y)}) rotate(${round(Math.atan2(-s.u,s.v)*180/PI)}) scale(${(1.12-.8*i/chain.length).toFixed(2)})"/>`).reverse().join('') +
      animal('sperm_whale','blue',790,500,500,4) + eye(850,555,32,[.1,-.36],p.foam)
  })()),
  // Down the first one's open mouth and through all that came after it; the newest is just off.
  salp: () => scene(['#8fd8cc','#8fd8cc'],(() => {
    const at5 = (t: number) => ({ x: round(620+t*100), y: round(436-t*18), r: 660*.75**t }), hoop = (t: number) => { const q = at5(t); return ring(q.x,q.y,round(q.r*1.2),round(q.r)) }
    const skins = [['#8fd8cc','#fcfff5','#7cc6bb'],['#7cccc0','#f6fcf2','#6cbab0'],['#62b2a8','#e2f0e8','#56a299'],['#4b9790','#c8e2da','#40867f'],['#377c78','#aed0c8','#2e6c69']]
    const end = at5(4), one = shape('M-150 -84C-80 -124 70 -124 142 -76L150 70C80 118 -80 120 -150 82Z',coat('#87d0c0','#5a9a94')) + stroke('M-96 -92Q-116 0 -96 90M-34 -100Q-54 0 -34 98M28 -98Q10 0 28 96M88 -84Q72 0 90 82',p.foam,24) + shape(ring(146,-3,26,72),'#2e6c69') + oval(-112,76,40,40,line()) + oval(-112,76,29,29,coat(seedling,'#a89a20'))
    return skins.map(([near,white,far],i) => { const o = at5(i-1), s = o.r*.075; return shape(hoop(i-1),near!,round(20-i*2.4)) + path(hoop(i-.72),white!) + path(hoop(i-.42),far!) + (i ? at(round(o.x-o.r*.66),round(o.y+o.r*.62),oval(0,0,s+9,s+9,line()) + oval(0,0,s,s,coat(seedling,'#a89a20'))) : '') }).join('') +
      shape(ring(end.x,end.y,round(end.r*1.2),round(end.r)),'#8a74cc') + glow(end.x+30,end.y,250,200,'#e6dbfa',.9) + at(end.x+16,end.y+4,one,-14) + food(420,246,80)
  })()),
  // What goes in at the wide end comes out at the narrow one, and once more in light.
  pyrosome: () => scene(['#3f9a78','#2a7a62','#17503f'],(() => {
    const r = sequence(7), studs = ['','']
    for (let i=0;i<10;i++) for (const [j,k] of [-.8,-.42,0,.4,.78].entries()) { const t = i/9; studs[i%2] += ring(round(590+t*400-(1-k*k)*50*(1-t)+(j%2)*26*(1-t*.6)),round(410+k*(320-t*220)-t*40),round((31-t*17)*(.8+.4*r()))) }
    const rim = [0,1,2,3,4].map(i => ring(640+i*82,120+i*36,26-i*3)+ring(640+i*82,688-i*50,26-i*3)).map(d => shape(d,p.foam)).join('')
    return beams(300,700,5) + glow(1170,390,330,330,'#e8f7b8',.9) + rim + shape('M440 40C700 150 860 230 1020 290C1050 324 1050 400 1020 434C860 510 700 650 440 780Z',coat('#5fb898','#b8e08a')) + path(studs[0]!,p.foam) + path(studs[1]!,'#cfef8c') +
      shape(ring(440,410,186,372),'#e8f7b8') + path(ring(440,410,144,320),'#123f38',line(),10) + glow(440,410,140,300,'#cfef8c',.8) + fry('blue',430,410,400) + fry('blue',1176,270,280,-8) + shadow('fry','blue',1180,504,280,'#f8ffdc',8) + oval(1255,515,20,20,'#17503f')
  })()),
  // From inside the house it has just left through the wall: the roof comes down, and that is three meals it does not take along.
  giant_larvacean: () => scene(['#fcfff5','#e3d8f8','#b9a8e2'],inked('sparks',() => {
    const plum = '#4c2547', rib = '#ef8edb', ribs = [-1250,-900,-560,-250,30].map(k => `M${560+round(k*.1)} -20C${560+round(k*.9)} 160 ${600+k} 640 ${640+round(k*.14)} 900`).join('')
    const loose = 'M950 600Q1080 640 1110 580T1230 610M990 100Q1080 60 1130 90T1230 60'
    return beams(1400,700,7) + stroke(loose,line(),30) + stroke(loose,rib,14) + gradient('wall',['#9a84d2','#6a50a2','#46307a']) + shape('M-40 -40H1130Q1090 30 1010 50L1050 120Q970 120 940 180L972 226Q880 250 884 330L926 352Q846 400 870 470L950 480L916 560Q960 560 1000 610L946 680Q1040 690 1080 760V840H-40Z','url(#wall)',18) +
      stroke('M-20 330Q500 440 900 340M-20 560Q500 660 950 600',rib,12,.8) + stroke(ribs,line(),40) + stroke(ribs,rib,22) + path('M-20 650Q380 580 700 670T1010 720L1050 820H-20Z','#3a2362') +
      shape('M-20 -20H760C740 90 640 100 560 200C500 270 420 260 360 190C280 110 220 330 120 330C60 330 20 280 -20 290Z',coat('#d9cef2','#8d78c2')) + stroke('M620 -20C560 60 500 100 470 190M330 -20C340 60 300 100 330 140M120 -20C140 100 80 200 110 280',rib,20) +
      shape(band([[1130,280],[1020,370],[900,300],[780,330],[690,440],[570,400]],52,14),coat(plum,'#8f5f80')) + stroke('M1080 320Q1010 376 900 310T690 432',rib,14) + shape(ring(1160,250,150,138),coat(plum,'#8f5f80')) + oval(1084,302,46,46,line()) + oval(1084,302,34,34,coat(seedling,'#a89a20')) +
      oval(420,676,150,22,line(),.5) + oval(650,694,104,18,line(),.5) + oval(826,700,74,14,line(),.5) + food(410,584,98) + food(640,626,72,p.pink) + food(820,650,50)
  }),lilac),
}
