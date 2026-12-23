import { animal, arm, at, blob, coat, eye, falling, food, freckles, glow, inked, line, p, path, ring, scene, shape, stroke, type At, type Scenes } from '../scenes/kit.ts'
import { face, rock, trunk } from './kit.ts'

const { abs, cos, PI, round, sin } = Math
const many = (n: number, one: (i: number) => string) => Array.from({ length: n },(_,i) => one(i)).join('')
const use = (id: string, x: number, y: number, k: number, turn = 0) => `<use href="#${id}" transform="translate(${round(x)} ${round(y)})${turn ? ` rotate(${round(turn)})` : ''} scale(${k})"/>`
/** Water between two ranks: what lies behind it is farther off. */
const veil = (color: string, a: number) => path('M0 0H1600V800H0Z',color).replace('/>',` opacity="${a}"/>`)

/** A wreckfish from the side, its nose to the right, in the pieces that its shadow is cut from too. */
const cut = {
  tail: 'M-300 -60C-400 -130 -470 -150 -500 -120C-480 -40 -480 60 -510 140C-460 160 -390 110 -290 60Z',
  fins: 'M-40 -190C-130 -300 -220 -330 -260 -290C-300 -240 -300 -140 -270 -40ZM-40 170C-120 290 -200 320 -240 280C-270 220 -260 130 -220 60Z',
  crown: 'M270 -130L230 -330L160 -240L110 -400L48 -262L-24 -410L-56 -254L-130 -350L-130 -140Z',
  body: 'M-340 -50C-220 -120 -160 -250 40 -260C220 -260 320 -170 370 -70L200 40L470 -20C520 60 430 190 260 236C60 280 -120 240 -220 130C-280 80 -310 60 -340 50Z',
  jaw: 'M150 40C250 90 360 60 500 -90C570 20 480 190 280 236C170 220 120 130 150 40Z',
}
const bark = '#8a745c', web = '#5b4637', pale = '#c9ad83'
const wreckfish = () => shape(cut.tail,coat(web)) + stroke('M-330 -20L-470 -96M-340 0L-486 10M-330 26L-474 116',pale,11) + shape(cut.fins,coat(web)) + shape(cut.crown,coat(p.cream)) + shape(cut.body,coat(bark,pale)) + path('M366 -70L180 30L160 60L300 66L462 -10Z',p.wine,line(),10) +
  path('M-250 -40L-120 -96L-150 -54L10 -90L-60 -36L70 -20L-90 4L-60 34L-190 6Z',p.cream,line(),8) + shape('M60 60C0 20 -120 40 -160 110C-170 170 -110 200 -60 190C0 190 50 140 80 100Z',coat(pale)) + stroke('M40 76L-120 110M44 90L-100 156M50 104L-50 178',web,9) +
  shape(cut.jaw,coat(bark,pale)) + shape('M170 62C270 104 380 60 496 -92C516 -50 504 -10 470 20C380 100 250 130 180 104Z',p.cream,10) + path('M300 76L316 -6L344 66ZM392 34L420 -60L436 10Z',p.foam,line(),8) + eye(196,-110,74,[.24,-.16],p.hunt)

/** A bristlemouth from in front, and nearly all of that is mouth: needle between needle, the lamps along its chin. */
const singer = () => {
  const needle = (a: number, y: number, l: number) => { const x = round(202*cos(a)), v = round(y+203*sin(a)); return `M${x-18} ${v}L${round(x*.9)} ${round(v+l)}L${x+18} ${v}Z` }
  return shape('M0 -300C160 -300 250 -230 262 -110C290 40 240 290 0 300S-290 40 -262 -110C-250 -230 -160 -300 0 -300Z',coat(p.pink,p.rose)) + shape('M0 -176C130 -176 206 -90 206 30C206 170 110 236 0 236S-206 170 -206 30C-206 -90 -130 -176 0 -176Z',p.wine) + path('M0 -100C80 -100 124 -40 124 40S80 172 0 172S-124 120 -124 40S-80 -100 0 -100Z',p.pupil) +
    path(many(7,i => needle(PI*(1.1+.8*i/6),30,140-abs(i-3)*14)) + many(6,i => needle(PI*(.86-.72*i/5),34,abs(i-2.5)*14-124)),p.foam,line(),8) + stroke('M-176 212h0M-94 262h0M0 274h0M94 262h0M176 212h0',p.core,30) +
    eye(-200,-206,76,[.1,.1],p.cream) + eye(200,-206,76,[-.1,.1],p.cream)
}

/** A sea cucumber's feeler up from 0,0, `l` long: a stalk, and a mop that things stick to. */
const petal = '#f3cfda', plum = '#c98fb0', crumb = '#ffd95a'
const mop = (l: number) => { const y = (k: number) => round(-l*k); return shape(`M-24 10C-32 ${y(.5)} -30 ${y(.7)} -18 ${y(.8)}H18C30 ${y(.7)} 32 ${y(.5)} 24 10Z`,coat(petal,plum)) +
  shape(blob([[-20,y(.76)],[-86,y(.84)],[-92,y(1.02)],[-50,-l],[-52,y(1.2)],[-10,y(1.12)],[10,y(1.28)],[40,y(1.08)],[84,y(1.12)],[70,y(.94)],[96,y(.8)],[20,y(.76)]]),coat(petal,plum)) }

/** A vent shrimp from above, its head up, and on its back the patch that sees the glow. */
const legs = [-1,1].map(s => [-110,-50,10].map((y,i) => `M${s*60} ${y}L${s*150} ${y-40+i*30}L${s*180} ${y+20+i*36}`).join('')).join('')
const whips = 'M-30 -210C-60 -330 -200 -360 -300 -300M30 -210C60 -330 200 -360 300 -300'
const shrimp = () => stroke(legs,line(),34) + stroke(legs,p.pearl,16) + shape('M0 300C-20 360 -110 390 -130 440C-90 470 -30 450 0 430C30 450 90 470 130 440C110 390 20 360 0 300Z',coat(p.pink)) +
  many(5,i => shape(ring(0,300-i*52,40+i*11,38+i*3),coat(i%2 ? p.pink : p.pearl))) + shape('M0 -250C40 -220 100 -120 100 -20C100 60 50 100 0 100S-100 60 -100 -20C-100 -120 -40 -220 0 -250Z',coat(p.pearl,p.pink)) +
  shape(ring(0,0,40,58),'#ffcf4a',10) + eye(-62,-150,36,[-.1,-.2],p.iris) + eye(62,-150,36,[.1,-.2],p.iris)

export const shots: Scenes = {
  // Inside the wreck: how small it is, and on the planks how large it will be once it has had these two and one more.
  wreckfish: () => scene(['#edf3ee','#bcd3da','#7ea3b4'],stroke('M-40 190L1230 140M-40 350L1310 310M1400 336L1660 326M-40 510L1660 480M-40 670L1660 646',line(),12,.5) + stroke('M330 176L340 340M980 150L986 318M640 328L644 498M1260 312L1266 486M240 508L250 664M1010 494L1016 656M620 660L630 820',line(),10,.4) + stroke('M60 250h0M300 230h0M370 230h0M610 390h0M1220 390h0M1310 390h0M210 570h0M290 570h0',line(),22,.45) +
    shape('M1210 -40H1660V300L1520 260L1410 336L1310 250L1230 150Z','#3f9fc4') + glow(1510,40,300,260,p.foam,.9) +
    at(770,410,`<g opacity=".9">${Object.values(cut).map(d => path(d,'#24485a','#24485a',22)).join('')}</g>`,-7,1.02) + at(586,530,wreckfish(),-10,.6) + falling(926,400,54,190) + falling(1066,270,44,150)),
  // Round the rock from the dark side. She has just played her trick, and he was in on it.
  grouper: () => inked('sparks',() => {
    const fin = '#5c726a', spot = '#3f5a55', lip = '#ecd2ca'
    return scene(['#e2d6fb','#a48fd6','#5f4597'],glow(400,240,560,520,p.foam,.9) + shape([[330,277,96],[460,156,110],[640,87,116],[840,79,110],[1030,130,100]].map(([x,y,r]) => ring(x!,y!,r!)).join(''),coat(fin)) +
      at(760,430,face(540,370,'#9aa79e',p.belly) + freckles([[-340,140],[-20,-270],[120,-300],[300,-220],[-180,-290],[20,-170],[400,-60],[-450,-60]],52,spot,.95)) +
      eye(580,280,116,[-.1,.1],p.iris) + shape('M450 220Q570 120 710 216Q580 170 450 220Z',spot,10) + stroke('M846 280Q950 180 1036 300',line(),34) + stroke('M876 326L842 360M954 320V370M1020 336L1054 370',line(),18) +
      shape('M420 530C440 440 580 416 720 450C850 416 1010 440 1056 540C1010 590 870 570 730 570C580 590 460 590 420 530Z',coat(lip)) + shape('M456 556C540 540 610 574 730 570C850 566 930 540 1030 550C1046 640 916 700 740 700S450 660 456 556Z',coat(lip,'#c99f9c')) + stroke('M428 544Q570 590 730 570T1056 540',line(),16) +
      rock('M1140 -40L1220 90L1120 220L1190 400L1100 560L1170 700L1140 840H1640V-40Z','M1140 -40L1220 90L1120 220L1190 400L1100 560L1170 700L1230 640L1180 560L1270 410L1210 230L1310 80L1240 -40Z') +
      shape('M1290 430C1190 360 1070 390 1050 440C1050 476 1090 486 1120 480C1050 496 1030 540 1060 566C1090 580 1120 566 1140 556C1090 590 1100 630 1130 646C1210 640 1280 590 1320 540Z',coat(fin)) + arm([[60,860],[60,700],[150,590],[270,540],[370,500],[392,440],[350,420]],80,24,1))
  }),
  // A choir. There is no other fish of which there are so many, and every one of them takes the high part.
  bristlemouth: () => scene(['#3f8a6a','#1f5a4a','#0b2624'],glow(800,60,1000,300,'#a5dd9c',.8) + `<defs><g id="singer">${singer()}</g></defs>` +
    ([[19,122,.15],[14,164,.21],[9,216,.3],[8,292,.42],[5,396,.6]] as const).map(([n,y,k]) => many(n,i => use('singer',800+(i-(n-1)/2)*k*640,y,k)) + veil('#17493f',.13)).join('') + use('singer',800,500,1)),
  // Up she goes, near enough to poke us with the beak that never shuts; and off the end of her tail, far down, comes a fry.
  snipe_eel: () => inked('sparks',() => {
    const body = trunk([[1040,500],[985,560],[900,560],[820,590],[720,650],[590,660],[450,600],[350,490],[320,360],[380,240],[500,190],[640,250]],[3,12,20,29,38,47,56,64,71,77,80,74],3)
    const beak = 'M60 -40C150 -30 250 -6 380 -20C480 -34 540 -80 572 -146C586 -176 612 -160 606 -130C586 -30 520 34 390 42C270 48 150 30 60 20Z'
    return scene(['#2b9474','#2a4a68','#2a2152'],glow(1100,20,760,380,'#a5ecb8',.7) + shape(body.all,p.rose) + path(body.skin(-.62,.62),p.drift) + path(body.skin(-.46,-.16,.1,.97),p.foam) + animal('fry','sparks',1160,580,280,-12) +
      at(670,266,`<g transform="translate(0 14) scale(.96 -1)">${shape(beak,coat(p.drift))}</g>` + shape(beak,coat(p.drift)) + shape('M-60 -86C70 -112 170 -70 230 -10C180 60 60 100 -56 80Q-104 0 -60 -86Z',coat(p.drift)) + eye(64,-14,68,[.2,.06],p.iris),3))
  }),
  // At the height of the mud. It licks its fingers one after the other, and there is something on each.
  sea_cucumber: () => inked('sparks',() => {
    const finger = (a: number, l: number) => at(round(740+200*sin(a*PI/180)),round(500-170*cos(a*PI/180)),mop(l) + food(0,-l-40,50,crumb),a)
    return scene(['#4b3b80','#8a74c4','#d2c2f2'],glow(520,240,760,480,'#efe4ff',.8) + many(8,i => at(970+i*90,round(280-130*sin(i/8*PI*.7)+i*4),shape('M-40 30L6 -140L42 24Z',coat(p.pink),12),-30+i*6)) + shape('M860 840C720 600 820 290 1080 190C1340 110 1500 160 1700 300V840Z',coat('#cf9fbd','#80598f')) +
      [-86,-58,-32,-7,18,46,74].map((a,i) => finger(a,160+i%2*26)).join('') + shape(ring(740,480,250,226),coat(p.pink,p.rose)) + shape('M554 460C610 416 870 416 926 460C940 600 840 670 740 670S540 600 554 460Z',p.wine) + path('M610 610Q730 530 860 610Q810 662 740 662T610 610Z','#e58ba6',line(),10) +
      stroke('M534 452Q554 430 576 438M946 452Q926 430 904 438',line(),16) + at(960,770,mop(280) + food(0,-326,58,crumb),-44) + shape('M-60 700Q400 650 800 712T1660 690V840H-60Z','#6b4d86'))
  }),
  // Straight down into the fire. All the places are taken, and it comes back all the same.
  vent_shrimp: () => inked('bottom',() => scene(['#6a6d6c','#54565c','#3b3c47'],`<defs><g id="shrimp">${shrimp()}</g></defs>` +
    shape(blob(Array.from({ length: 18 },(_,i): At => { const a = PI*i/9, r = 1+.1*(i%3); return [round(800+470*r*cos(a)),round(400+270*r*sin(a))] })),'#7a2f22') + glow(800,400,460,290,'#ff8a2a') +
    many(13,i => { const a = 2*PI*(i+.5)/13; return use('shrimp',800+545*cos(a),400+310*sin(a),.5,a*180/PI-90+(i%3-1)*16) }) + veil('#45434c',.38) + glow(830,380,400,250,'#ffc94a') + glow(850,370,260,170,'#fff3b0') + at(660,500,stroke(whips,line(),28) + stroke(whips,p.cream,12) + use('shrimp',0,0,1),52,1.06))),
}
