import { actor, again, cos, define, glow, gradient, ledge, lit, octopus, oval, p, path, PI, round, sequence, sin, stroke, use, water, type Picture } from '../unknowns/kit.ts'
import { flat } from '../alive.ts'
import { carmine } from './carmine.ts'
import { SWORD } from '../hunters.ts'
import { snow } from './end.ts'
import { dart } from './shelf.ts'
import { whale } from './whale.ts'

const edge = '#561873'
/** A small light of the dark, in one of its three colours. */
const { hypot, atan2 } = Math
const lights = ([['blue-one','#6fd6ff'],['green-one','#7df0b4'],['lime-one',p.glow]] as const)
const lit3 = lights.map(([id,c]) => define(id,glow(0,0,20,20,c,.75) + oval(0,0,4,4,c) + oval(0,0,2,2,p.foam))).join('')

/** The slope's two sides, going down until one canyon is left between them; one pair behind another. */
function canyon() {
  const pair = (l: string, r: string, id: string) => path(`M-20 ${l}V1020H-20Z`,`url(#${id})`) + path(`M1990 ${r}V1020H1990Z`,`url(#${id})`)
  return gradient('side-far',['#4a3a74','#2c2150','#191233']) + gradient('side-near',['#33265a','#1c1438','#0f0a22']) +
    pair('470C180 500 330 560 520 600C700 640 860 660 960 700C1040 730 1080 780 1096 860L1100 1020','400C1840 450 1720 520 1580 560C1440 600 1370 640 1310 690C1270 730 1256 790 1250 860L1246 1020','side-far') +
    pair('640C140 650 330 700 480 740C680 780 860 800 960 850C1010 890 1030 950 1040 1020','620C1860 640 1740 700 1620 730C1500 760 1400 800 1340 850C1310 890 1300 950 1296 1020','side-near')
}

/** The last ledge the sun reaches, and the dark under it. */
function last() {
  const top = 'M-20 372C120 356 280 362 420 366C540 370 640 384 700 414'
  return gradient('last',['#8f86a8','#54477c','#2a2050','#191233']) + path(top + 'C716 440 690 466 640 474C570 486 540 520 548 560C556 610 500 640 430 660C330 690 210 700 -20 720Z','url(#last)',edge,6) +
    stroke(top,p.light,8,.7) + stroke('M60 440q50 20 36 70M250 430q-20 46 30 64M430 436q40 22 20 58',edge,5,.35)
}

/**
 * What the fight left of Broadbill: his sword to the hilt in the rock above, and he before it without it, a splintered stump
 * where it was (the owner, 2026-12-21: he is drawn without it, also in the picture that opens Act 2, where it now sticks in
 * the rock).
 */
const swordless = () => actor('broadbill','sparks',1352,176,300,{ angle: -10, n: 1 }) +
  path('M1556 128l10 -8 -4 -5 13 -6L1712 88V101L1577 126l-9 -1 4 6Z',SWORD.steel,edge,6) + stroke('M1582 113L1704 93',SWORD.shine,4.5) +
  path('M1556 128l10 -8 -4 -5 13 -6 4 17 -11 -1 4 6Z',SWORD.bone,edge,3) + gradient('crag',['#8f86a8','#54477c','#2a2050']) +
  path('M1990 -20H1690C1704 20 1676 56 1694 92C1712 128 1700 160 1744 196C1800 240 1860 330 1990 350Z','url(#crag)',edge,6) + stroke('M1696 98l34 -20 26 14M1698 104l40 16 14 30M1700 100l52 6',edge,5,.8)

/**
 * Act 2 begins: behind them is what they left of Act 1's boss (Broadbill has lost his sword to the rock); below, the dark they took for empty is full of little
 * lights, the pack's red and white going down through it, the whale ahead of them all, and at the very bottom one big
 * yellow light that keeps still. Whose it is, nobody knows yet, and nothing here may show.
 */
const opens2 = (behind: () => string, over = ''): Picture => () => {
  const r = sequence(214), X = 1176
  let many = '', pack = ''
  for (let i=0; i<230; i++) {
    const t = r(), y = 330+470*t, wide = 900*(1-t)**.8+90, x = X+(2*r()-1)*wide
    if (x < 720 && y < 700 || x > 1990 || hypot(x-X,(y-716)*1.3) < 150) continue
    many += use(lights[i%7 ? i%2 : 2]![0],x,y,(1.15-.7*t)*(.45+.9*r()),0,false,.55+.45*r())
  }
  for (let i=0; i<46; i++) {
    const t = i/45, x = 860+300*t+60*sin(5*t)+(r()-.5)*70*(1.2-t), y = 470+190*t+(r()-.5)*60*(1.2-t)
    pack += use(i%3 ? 'dart' : 'flash',x,y,.5-.3*t,40+(r()-.5)*30)
  }
  return lit(water('sparks',{ pool: [900,0,900,300], foot: 1, top: .35, shine: .5 }) + glow(1400,330,420,260,'#a99be0',.5) + canyon() +
    glow(X,716,300,190,'#ffb52e',.5) + glow(X,716,96,90,'#ffd75a',.95) + oval(X,716,13,13,'#fff3bd') + lit3 + over + many + dart + pack + whale(1420,356,.3,-24) +
    behind() +
    last() + actor('bosun','sparks',196,300,280) + octopus('sparks',456,268,350,{ arms: { 4: { to: [[552,280],[650,300],[740,350],[800,430]] } } }) + actor('whisk','sparks',800,206,190,{ angle: 30 }))
}
export const act_2 = opens2(swordless)
/** What the fight left of Gloves: he hangs in his own blood up there with his white gloves drawn in, and his own pack goes round him. */
const bled = () => {
  const silky = (x: number, y: number, w: number, angle: number, flip: boolean, name: string) => again(actor('silky','sparks',x,y,w,{ angle, flip }),name)
  return silky(1130,190,150,-6,false,'s1') + silky(1606,96,136,8,true,'s2') + actor('gloves','sparks',1366,164,330,{ angle: -4, n: 1 }) + silky(1712,226,120,-12,true,'s3')
}
const wisp = (d: string, c: string, w: number) => stroke(d,c,w,.5)
const gore = glow(1366,140,580,290,'#a3123c',.95) + glow(1366,160,390,200,'#c21c46',.9) + glow(1330,170,220,130,'#7a0b2c',.8) +
  wisp('M1040 70C1120 40 1170 100 1250 66M1480 290C1550 270 1600 316 1690 286','#d2365a',16) + wisp('M1060 280C1120 252 1170 302 1240 274M1490 30C1560 10 1640 56 1720 30','#5e0a26',14)
export const act_2_gloves = opens2(bled,gore)

/**
 * Act 3 begins: the pale plain and the whale come to rest on it, and Carmine there first, his pack going round her in a
 * ring with no way through.
 */
export const act_3: Picture = () => {
  const r = sequence(88), [X,Y] = [1230,556]
  let behind = '', before = ''
  for (let i=0; i<168; i++) {
    const a = 2*PI*(i+.6*r())/168, lane = 1+.15*(i%3-1)+.1*(r()-.5), y = Y+190*lane*sin(a), k = .5+.34*(1+sin(a))/2
    const one = use(r() < .3 ? 'flash' : 'dart',X+580*lane*cos(a),y,k,round(atan2(190*cos(a),-580*sin(a))*180/PI+(r()-.5)*14))
    if (sin(a) < 0) behind += one
    else before += one
  }
  return lit(water('bottom',{ pool: [1100,330,900,360], far: ['fight',.3], foot: .1, top: 1, shine: .6, light: '#b9b6e6' }) +
    ledge('bottom',[[-20,470],[420,452],[980,446],[1500,454],[1990,470]]) + glow(X,Y,820,300,'#e0566a',.38) + snow(120,31) + dart + behind +
    whale(X,Y-22,.6,2) + gradient('heap',['#efe8ee','#b9abc4']) + path(`M${X-430} ${Y+92}C${X-330} ${Y+50} ${X-220} ${Y+76} ${X-90} ${Y+62}C${X+40} ${Y+50} ${X+150} ${Y+66} ${X+260} ${Y+44}C${X+380} ${Y+34} ${X+450} ${Y+70} ${X+520} ${Y+92}Q${X} ${Y+126} ${X-430} ${Y+92}Z`,'url(#heap)') +
    before + glow(1560,280,360,230,'#e0566a',.5) + flat(carmine(1500,270,.42,-6)) +
    actor('bosun','bottom',206,668,290) + octopus('bottom',452,560,330,{ arms: { 1: { to: [[372,590],[320,560],[300,510],[326,480]] } } }) + actor('whisk','bottom',300,400,180,{ angle: 6 }))
}
