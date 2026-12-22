import { actor, asleep, at, bubbles, coat, cos, define, faint, fine, food, glow, gradient, lamp, ledge, line, octopus, oval, p, path, PI, ring, round, sequence, shape, sin, stroke, use, water } from '../unknowns/kit.ts'
import { coral, mound, pipes, star, weed } from '../story/growth.ts'
import { barbell, bottle, bowl, fan, hoop, lids, stones } from './things.ts'
import type { Den } from './rest.ts'

/** The den's mouth in the reef. */
const mouth = 'M96 834C66 700 74 470 186 338C290 216 430 184 566 184C704 184 838 226 920 344C1002 470 1010 690 984 834Z'
const lampAt = [782,352] as const

/** The reef the den is a hole in, with what grows on it, and the light of her lamp on the walls inside. */
function reef() {
  const r = sequence(41)
  let stones = ''
  for (let i=0; i<26; i++) {
    const a = PI*(1.02+.96*r()), k = .62+.3*r()
    stones += path(ring(round(540+430*k*cos(a)),round(800+600*k*sin(a)),round(26+40*r()),round(16+22*r())),'#0f2b2a').replace('/>',` opacity="${round(12+20*r())/100}"/>`)
  }
  return gradient('reef',['#a3b765','#5f8a58','#2f6350','#1a4440']) + weed(60,150,300,70,['#3f7d4a','#5c9a4e'],.8) + weed(960,240,250,60,['#3f7d4a','#5c9a4e'],.9) +
    path('M-20 60C90 20 180 44 290 24C430 -4 560 10 690 22C820 34 930 70 990 150C1050 226 1030 300 1072 380C1116 470 1082 560 1104 650C1118 730 1150 780 1210 840V1020H-20Z','url(#reef)',line(),6) +
    path('M-20 250Q60 210 130 260T230 210M700 60Q770 120 860 96M1010 330Q1040 420 1020 500M1040 600Q1060 700 1050 780M20 520Q60 560 40 640M300 90Q360 130 430 96','none',line(),6).replace('/>',' stroke-linecap="round" opacity=".28"/>') +
    `<radialGradient id="hollow" gradientUnits="userSpaceOnUse" cx="${lampAt[0]}" cy="${lampAt[1]+40}" r="760"><stop offset="0" stop-color="#d6e58a"/><stop offset=".22" stop-color="#86ab5e"/><stop offset=".55" stop-color="#2f6350"/><stop offset="1" stop-color="#14363a"/></radialGradient>` +
    path(mouth,'url(#hollow)') + `<clipPath id="mouth"><path d="${mouth}"/></clipPath><g clip-path="url(#mouth)">${stones}` + path('M60 780Q300 744 560 752T1020 780V860H60Z','#c9c88a').replace('/>',' opacity=".55"/>') + '</g>'
}
/** Its rim of stones, and what grows round it. */
const rim = () => stones([[92,846],[66,690],[92,480],[192,332],[366,218],[566,182],[758,216],[918,338],[1000,490],[1016,690],[990,846]],25,112,[['#8aa35f','#d3dd98'],['#7c9a72','#c6d3a0'],['#a3ab68','#e6e2a6'],['#6f9069','#b9cf8f']]) +
  coral(1070,350,.9,'#d9607c','#ffc3cb',3) + coral(96,300,.7,'#d9607c','#ffc3cb',9) + mound(300,196,.8,'#7fae6a','#d6e39a') + pipes(716,176,.62,'#d99a4a','#f3d9a0','#7a4a2e') + star(1066,610,30,'#e8894a',14)
/** The sand before the den and the yard, from side to side. */
const sand = 'M-20 838C160 822 330 846 540 842C760 838 960 812 1180 806C1420 800 1700 820 1990 796'
const floor = () => gradient('sand',['#b7c06c','#7f9a58','#2f5c49','#1c4438']) + path(sand+'V1020H-20Z','url(#sand)') + stroke(sand,p.core,7,.6)
/** What she has eaten, put in a row at the door. */
const doorstep = () => [[150,846,64,'#e3a08c','#fbe6cf',-14],[232,858,48,'#d9c68f','#fbf3d6',10],[952,850,60,'#d9a6bd','#fbe6ee',12],[1036,862,44,'#e3a08c','#fbe6cf',-8]].map(([x,y,r,c,b,a]) =>
  at(x as number,y as number,fan(r as number,7,c as string,b as string,line()),a as number)).join('') + food(306,862,20) + food(890,868,16)

const bed = { x: 520, y: 672, r: 330 }
/** Her bed, a great clam: its back shell and the soft of it; or shut, with nobody in it. */
const headboard = () => at(bed.x,bed.y+22,fan(350,11,'#e9a99a','#fdeed8','#a45f62')) + oval(bed.x,bed.y,318,52,line()) + oval(bed.x,bed.y-2,310,46,'#7b5aa8') + oval(bed.x,bed.y-12,290,32,'#a98ad0')
const front = () => at(bed.x,bed.y,bowl(bed.r,150,11,'#e9a99a','#fdeed8','#a45f62'))
/** A broad leaf pulled up over her, its edge turned down. */
const blanket = () => shape('M250 690C262 610 330 574 420 566C520 556 640 560 716 584C782 606 812 648 816 700Z',coat('#5f9d4c','#b9d468'),fine) + stroke('M330 690Q420 610 560 600M470 700Q560 640 700 632M640 700Q700 670 770 664','#dbe98f',6,.6) +
  shape('M262 640C300 560 380 540 470 536C570 530 670 536 730 566C780 590 806 616 812 650C760 612 690 596 600 590C480 584 350 590 262 640Z',coat('#d8e58c','#f8f7d0'),fine)

const maren = { x: 520, y: 470, w: 430 }
const tucked = { 0: { to: [[400,560],[330,600],[290,650]] }, 1: { to: [[430,600],[380,640],[350,690]] }, 2: { to: [[460,620],[440,660],[430,700]] }, 3: { to: [[560,620],[560,660],[560,700]] }, 5: { to: [[610,600],[660,640],[690,700]] }, 6: { to: [[590,620],[620,660],[640,700]] }, 7: { to: [[540,620],[520,660],[500,700]] } } as const
function sleeper(d: Den) {
  if (d.full) return at(bed.x,bed.y+40,`<g transform="scale(1 -1)">${bowl(bed.r-4,150,11,'#e9a99a','#c98a80','#a45f62')}</g>`) + front() +
    octopus('blue',520,424,380,{ arms: { 0: { to: [[400,470],[340,520],[300,570],[322,604]] }, 1: { to: [[446,510],[410,550],[392,590],[420,614]] }, 5: { to: [[614,510],[650,550],[664,594],[694,606]], front: true }, 4: { to: [[630,460],[690,424],[716,366],[688,326]] } } })
  if (!d.asleep) return headboard() + octopus('blue',maren.x,maren.y,maren.w,{ arms: { ...tucked, 4: { to: [[650,520],[720,500],[760,458],[774,404]] } } }) + blanket() + front()
  const lying = { angle: -10, arms: { ...tucked, 4: { to: [[640,600],[700,640],[730,700]] } } } as const, x = maren.x-10, y = maren.y+44
  return headboard() + octopus('blue',x,y,maren.w,lying) + faint(octopus('blue',x,y,maren.w,{ ...lying, ink: '#f3e2ea' }),.42) + lids(x,y,maren.w,lying.angle) + blanket() + front() + bubbles([700,372,16],[738,312,24],[728,240,32])
}

const string = 'M1030 120Q1420 290 1990 70'
/** Where they practise: hoops on a line to go through, and a bar with a stone on each end to lift. */
function yard(d: Den) {
  const colors = ['#fff3d8','#e8743a'] as const, hoops = [[1210,300],[1420,318],[1630,302]] as const
  const through = [1424,318,290] as const, down = [1320,742,400] as const
  const half = (near: boolean) => hoops.map(([x,y]) => hoop(x,y,42,98,near,colors)).join('')
  return hoops.map(([x,y]) => stroke(`M${x} ${y-104}V${y-130}`,line(),12) + stroke(`M${x} ${y-104}V${y-130}`,'#d9cda4',6)).join('') + half(false) +
    (d.asleep ? '' : stroke('M1262 282h-70M1256 318h-100M1268 352h-60',p.foam,8,.85)) + actor('whisk','blue',1424,318,290,{ strike: .6 }) + half(true) +
    (d.asleep ? at(1560,792,barbell(136,54,['#8b9790','#e6e7d6'],'#c79a5e')) + actor('bosun','blue',...down) + asleep('bosun','blue',...down,'#8a9b92')
      : actor('bosun','blue',1350,676,400,{ angle: -46, strike: .25 }) + at(1506,500,barbell(136,54,['#8b9790','#e6e7d6'],'#c79a5e'),-5) + stroke('M1306 440l-24 -20M1356 420l-10 -30M1650 398l10 -30M1702 420l24 -20',p.foam,8,.85))
}

export const blue = {
  behind: () => water('blue',{ pool: [1450,560,640,420], far: ['fight',.42], foot: .7, top: .1, shine: .72 }) + reef() + floor() + oval(520,838,350,22,p.ink,.34) + oval(1390,834,290,24,p.ink,.32) + stroke(string,line(),14) + stroke(string,'#d9cda4',7),
  lamp: (d: Den) => stroke(`M${lampAt[0]} 216V${lampAt[1]-50}`,line(),10) + stroke(`M${lampAt[0]} 216V${lampAt[1]-50}`,'#d9cda4',5) + (d.asleep ? '' : glow(lampAt[0],lampAt[1]+20,330,300,p.core,.7)) + at(lampAt[0],lampAt[1],bottle,6,1.2),
  sleep: sleeper,
  practise: yard,
  before: () => rim() + doorstep() + weed(1880,1010,420,-70,['#2f6b46','#4f8f4c']) + weed(1960,1000,520,-40,['#2f6b46','#5c9a4e']) + coral(1790,860,.8,'#d9607c','#ffc3cb',5) + mound(1700,846,.55,'#a77fb5','#e3cbe6'),
}
