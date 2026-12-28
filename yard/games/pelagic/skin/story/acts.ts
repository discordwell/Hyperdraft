import { bubbles, cos, define, drained, drawn, glow, gradient, ledge, lids, oval, p, path, PI, round, sequence, sin, stand, standHer, stroke, use, water, type Lid, type Pose } from '../unknowns/kit.ts'
import { alive, hangs, moves, still, together, type Box, type Piece, type Way } from '../alive.ts'
import type { Animal } from '../figures.ts'
import { hers, outline, type Act } from '../palette.ts'
import { carmine } from './carmine.ts'
import { hollis } from './hollis.ts'
import { SWORD } from '../hunters.ts'
import { snow } from './end.ts'
import { dart } from './shelf.ts'
import { flecks, rising, shafts } from './water.ts'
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
 * the rock). His eyes are shut, as they were beside the prizes: he swam off awake (the owner's Mac, 2026-12-28).
 */
const swordless = (): readonly Piece[] => [
  moves(drawn(stand('broadbill','sparks',1352,176,300,{ angle: -10, n: 1, sink: .6, breath: 0 }),'shut'),[1052,-124,600,600],hangs(6,5,5100,0,1.4,[1352,176])), still(sword(),[1520,-20,460,390])]
const sword = () =>
  path('M1556 128l10 -8 -4 -5 13 -6L1712 88V101L1577 126l-9 -1 4 6Z',SWORD.steel,edge,6) + stroke('M1582 113L1704 93',SWORD.shine,4.5) +
  path('M1556 128l10 -8 -4 -5 13 -6 4 17 -11 -1 4 6Z',SWORD.bone,edge,3) + gradient('crag',['#8f86a8','#54477c','#2a2050']) +
  path('M1990 -20H1690C1704 20 1676 56 1694 92C1712 128 1700 160 1744 196C1800 240 1860 330 1990 350Z','url(#crag)',edge,6) + stroke('M1696 98l34 -20 26 14M1698 104l40 16 14 30M1700 100l52 6',edge,5,.8)

/**
 * Act 2 begins: behind them is what they left of Act 1's boss (Broadbill has lost his sword to the rock); below, the dark they took for empty is full of little
 * lights, the pack's red and white going down through it, the whale ahead of them all, and at the very bottom one big
 * yellow light that keeps still. Whose it is, nobody knows yet, and nothing here may show.
 */
const opens2 = (behind: () => readonly Piece[], over: readonly Piece[] = []) => (): readonly Piece[] => {
  const r = sequence(214), X = 1176
  const many = ['','',''], strung = ['','','']
  for (let i=0; i<230; i++) {
    const t = r(), y = 330+470*t, wide = 900*(1-t)**.8+90, x = X+(2*r()-1)*wide
    if (x < 720 && y < 700 || x > 1990 || hypot(x-X,(y-716)*1.3) < 150) continue
    many[i%3] += use(lights[i%7 ? i%2 : 2]![0],x,y,(1.15-.7*t)*(.45+.9*r()),0,false,.55+.45*r())
  }
  for (let i=0; i<46; i++) {
    const t = i/45, x = 860+300*t+60*sin(5*t)+(r()-.5)*70*(1.2-t), y = 470+190*t+(r()-.5)*60*(1.2-t)
    strung[i*3/46|0] += use(i%3 ? 'dart' : 'flash',x,y,.5-.3*t,40+(r()-.5)*30)
  }
  // Each lot of the lights comes and goes in its own time, and the pack goes on down into them.
  const alight = (i: number): readonly Way[] => [{ ms: 2300+640*i, from: 1700*i, back: true, ease: 'ease-in-out', steps: [{ seen: .42 },{ seen: 1 }] },hangs(6-3*i,5,5200+800*i,900*i)]
  return [
    still(water('sparks',{ pool: [900,0,900,300], foot: 1, top: .35, shine: .5 }) + glow(1400,330,420,260,'#a99be0',.5) + canyon()),
    ...shafts(900,1100,{ lean: 120, down: 620, seen: .2, color: p.light }),
    moves(glow(X,716,300,190,'#ffb52e',.5) + glow(X,716,96,90,'#ffd75a',.95) + oval(X,716,13,13,'#fff3bd'),[X-310,510,620,410],{ ms: 3600, back: true, ease: 'ease-in-out', about: [X,716], steps: [{ seen: .78, size: .95 },{ seen: 1, size: 1.05 }] }),
    ...over, ...many.map((all,i) => moves(lit3 + all,[640,290,1330,560],...alight(i))),
    ...strung.map((all,i) => moves(dart + all,[800,420,460,300],{ ms: 46000, once: true, ease: 'cubic-bezier(.1,.5,.5,1)', about: [X,716], steps: [{ x: -26, y: -24 },{ x: 70-16*i, y: 58-14*i, size: .8 }] },hangs(5,4,1500+260*i,400*i))),
    moves(whale(1420,356,.3,-24),[1190,190,470,330],{ ms: 60000, once: true, ease: 'cubic-bezier(.2,.5,.6,1)', about: [1420,356], steps: [{ x: 10, y: -14 },{ x: -80, y: 92, size: .82, turn: -5 }] },hangs(0,3,4700)),
    ...behind(),
    still(last(),[-20,340,780,400]),
    alive(stand('bosun','sparks',196,300,280),{ from: 1600, ways: [hangs(3,3,4100)] }),
    alive(standHer('sparks',456,268,350,{ arms: { 4: { to: [[552,280],[650,300],[740,350],[800,430]] } } }),{ ways: [{ ms: 3900, back: true, ease: 'ease-in-out', about: [456,372], steps: [{ tall: .985 },{ tall: 1.018, turn: .7 }] }] }),
    alive(stand('whisk','sparks',800,206,190,{ angle: 30 }),{ ms: 3300, ways: [hangs(6,7,1900)] }),
  ]
}
export const act_2 = opens2(swordless)
/** One that is beaten: its eyes shut, as limp as it lay at the end of its fight; belly up, but for one that lay down. */
const beaten = (id: Animal, act: Act, x: number, y: number, w: number, { up = true, angle = 0, ms = 5100, lid = 'shut', ...held }: Pose & { up?: boolean, ms?: number, lid?: Lid } = {}): Piece =>
  moves(drawn(stand(id,act,x,y,w,{ sink: 1, breath: 0, ...held, angle: angle+(up ? 180 : 0), flip: true }),lid),[x-w,y-w,2*w,2*w],hangs(6,5,ms,0,1.4,[x,y]))
/** The same without a colour left in it, as a squid is that has given up. */
const white = (it: Piece): Piece => ({ ...it, art: drained(it.art,outline.bottom) })
/** What the fight left of Gloves: he drifts belly up in his own blood, and his own pack goes round him. */
const bled = (): readonly Piece[] => {
  const silky = (x: number, y: number, w: number, angle: number, flip: boolean, i: number) =>
    alive(stand('silky','sparks',x,y,w,{ angle, flip }),{ ms: 3000+400*i, ways: [{ ms: 5200+700*i, from: 1500*i, back: true, ease: 'ease-in-out', steps: [{ x: flip ? 46 : -46, y: 12 },{ y: -10 },{ x: flip ? -52 : 52, y: 6 }] }] })
  return [silky(1130,190,150,-6,false,0), silky(1606,96,136,8,true,1), beaten('gloves','sparks',1366,164,330,{ angle: -8, sink: .3, n: 1 }), silky(1712,226,120,-12,true,2)]
}
const wisp = (d: string, c: string, w: number) => stroke(d,c,w,.5)
const gore: readonly Piece[] = [moves(glow(1366,140,580,290,'#a3123c',.95) + glow(1366,160,390,200,'#c21c46',.9) + glow(1330,170,220,130,'#7a0b2c',.8),[780,-160,1180,600],{ ms: 4400, back: true, ease: 'ease-in-out', about: [1366,150], steps: [{ size: .96, seen: .86 },{ size: 1.04 }] }),
  moves(wisp('M1040 70C1120 40 1170 100 1250 66M1480 290C1550 270 1600 316 1690 286','#d2365a',16) + wisp('M1060 280C1120 252 1170 302 1240 274M1490 30C1560 10 1640 56 1720 30','#5e0a26',14),[1020,0,720,330],hangs(16,5,6100,0,1.5,[1366,150]))]
export const act_2_gloves = opens2(bled,gore)
/** What it left of the Bull Sea Lion: he drifts belly up with nothing in his jaws, and the breath he held goes up without him. */
export const act_2_sea_lion = opens2(() => [...rising((x,y,r) => bubbles([x,y,r]),[[1566,66,13],[1588,30,8],[1548,22,18]]), beaten('sea_lion','sparks',1390,164,310,{ angle: -20, sink: .5, n: 0 })])
/** What it left of the Man o' War: limp, its sail fallen flat, as it lay there. */
export const act_2_man_o_war = opens2(() => [beaten('war_sail','sparks',1370,130,300,{ up: false, angle: 8 })])

/** The pale plain of the bottom. */
const plain = () => water('bottom',{ pool: [1100,330,900,360], far: ['fight',.3], foot: .1, top: 1, shine: .6, light: '#b9b6e6' }) + ledge('bottom',[[-20,470],[420,452],[980,446],[1500,454],[1990,470]])
/** The whale come to rest on it, silt drifted up against her. */
const lies = (x: number, y: number, k = 1): Piece => still(`<g transform="translate(${x} ${y}) scale(${k})">${whale(0,-22,.6,2)}${gradient('heap',['#efe8ee','#b9abc4'])}${path('M-430 92C-330 50 -220 76 -90 62C40 50 150 66 260 44C380 34 450 70 520 92Q0 126 -430 92Z','url(#heap)')}</g>`,[x-round(520*k),y-round(260*k),round(1060*k),round(420*k)])

/**
 * Act 3 begins: from the last ledge, far down, the pale plain and the whale come to rest on it, and Carmine there first, his
 * pack going round her in a ring with no way through. She stood beside the whale here, with all of Act 3's way down still
 * before her (a stranger, 2026-12-27).
 */
const opens3 = (behind: () => readonly Piece[]) => (): readonly Piece[] => {
  const r = sequence(88), [X,Y] = [1290,650], parts = 8
  const half = (): { all: string; red: string[] } => ({ all: '', red: Array<string>(parts).fill('') }), far = half(), near = half()
  for (let i=0; i<168; i++) {
    const a = 2*PI*(i+.6*r())/168, lane = 1+.15*(i%3-1)+.1*(r()-.5), y = Y+124*lane*sin(a), k = .34+.2*(1+sin(a))/2
    const put = [X+410*lane*cos(a),y,k,round(atan2(124*cos(a),-410*sin(a))*180/PI+(r()-.5)*14)] as const, side = sin(a) < 0 ? far : near
    side.all += use('dart',...put)
    if (r() < .5) side.red[i*parts/168|0] += use('flashes',...put)
  }
  // The red runs on round the ring, and never stops: there is no way through.
  const RUN = 3600, box: Box = [X-540,Y-200,1080,400]
  const pack = ({ all, red }: typeof far): readonly Piece[] => together([still(dart + all,box), ...red.flatMap((some,i) => some === '' ? [] :
    [moves(dart + some,box,{ ms: RUN, from: RUN*(1-i/parts), steps: [{ seen: 1 },{ at: .16, seen: .9 },{ at: .4, seen: 0 },{ at: .86, seen: 0 },{ seen: 1 }] })])],
    { ms: 5200, back: true, ease: 'ease-in-out', about: [X,Y], steps: [{ x: -7, turn: -.7 },{ x: 7, turn: .7 }] })
  return [
    still(plain() + glow(X,Y,600,210,'#e0566a',.38) + snow(60,31)),
    ...flecks(26,57,{ y: -150, ms: 15000, color: p.pearl }), ...pack(far),
    lies(X,Y,.7),
    ...pack(near), still(glow(1540,440,270,170,'#e0566a',.5),[1260,260,560,360]),
    ...together(carmine(1500,430,.3,-6),{ ms: 9000, once: true, ease: 'cubic-bezier(.12,.6,.3,1)', about: [1500,430], steps: [{ x: 60, y: -24 },{}] },hangs(6,4,4300,0,.6,[1500,430])),
    ...behind(),
    still(last(),[-20,340,780,400]),
    alive(stand('bosun','bottom',196,300,280),{ from: 1600, ways: [hangs(3,3,4100)] }),
    alive(standHer('bottom',456,268,350,{ arms: { 5: { to: [[552,280],[650,300],[740,350],[800,430]], front: true } } }),{ ways: [{ ms: 3900, back: true, ease: 'ease-in-out', about: [456,372], steps: [{ tall: .985 },{ tall: 1.018, turn: .7 }] }] }),
    alive(stand('whisk','bottom',800,206,190,{ angle: 30 }),{ ms: 3300, ways: [hangs(6,7,1900)] }),
  ]
}

/** The arm Maren goes on without, its cut end at `x`, `y`: it rolls itself up yet. */
function arm(x: number, y: number, k: number, angle: number, curl = 1): string {
  const n = 30, at: (readonly [number, number, number, number])[] = []
  for (let i=0, u=0, v=0, a=0; i<=n; i++) {
    const t = i/n
    at.push([u,v,a,15*(1-t)**.8+2.4])
    a += curl*(.035+.42*t**2.4)
    u += 8.6*(1-.62*t)*cos(a); v += 8.6*(1-.62*t)*sin(a)
  }
  const side = (s: number) => at.map(([u,v,a,r]) => `${round(u-s*r*sin(a))} ${round(v+s*r*cos(a))}`)
  const cups = at.filter((_,i) => i%2 === 1 && i < n-3).map(([u,v,a,r]) => { const s = curl*.5*r, cu = u-s*sin(a), cv = v+s*cos(a); return oval(round(cu),round(cv),.42*r,.42*r,hers.ring) + oval(round(cu),round(cv),.2*r,.2*r,hers.well) }).join('')
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k})">${path(`M${side(1).join('L')}L${side(-1).reverse().join('L')}Z`,hers.back,outline.bottom,5) + cups + oval(0,0,6,14,hers.pale) + oval(0,0,2.6,6,hers.ring)}</g>`
}
/** What was left of Act 2's boss on the way down, `goes` in its own time, and her arm in its hold still. */
const kept = (it: Piece, own: string): Piece => ({ ...it, art: it.art + own })

/** An eye shut that `drawn` leaves open: Mother Holdfast's own heavy lid lies over it, and there it goes unseen. */
const shut = (x: number, y: number, r: number, color: string) => lids([{ part: 0, x, y, r, color, belly: color }],'shut')

/** Auntie Glim, her lamp out and the arm between her teeth. */
export const act_3 = opens3(() => [kept(beaten('glim','sparks',1130,150,290,{ up: false, angle: 14, n: 0 }),arm(1108,236,1,158))])
/** Mother Holdfast, the arm in one of hers. */
export const act_3_holdfast = opens3(() => [kept(beaten('holdfast','sparks',1150,150,300,{ up: false, angle: 10, n: 0 }),shut(1129,140,18.5,'#7d2a44') + arm(1064,150,1,160))])
/** The Flasher, as pale as she fell, the arm among its hooks. */
export const act_3_flasher = opens3(() => [kept(white(beaten('flasher','sparks',1150,150,320,{ up: false, angle: 10 })),arm(1072,214,1,158))])
/** The Fire Body, the arm in its open end. */
export const act_3_fire_body = opens3(() => [kept(beaten('fire_body','sparks',1160,150,320,{ up: false, angle: 10 }),arm(1046,136,1,164))])

/** Carmine is beaten: he lies on the plain as he fell, white; his whole pack goes off without him; Old Hollis is on his way to him; and nobody is between Maren and the whale. */
export const left = (): readonly Piece[] => {
  const r = sequence(61), parts = 4, going = Array<string>(parts).fill('')
  for (let i=0; i<150; i++) {
    const t = r()**.8, x = 1500-1120*t+(r()-.5)*190*(1.15-t), y = 330-330*t**.8+110*sin(3.4*t)+(r()-.5)*150*(1.15-t)
    going[i%parts] += use('dart',x,y,.62-.46*t,196+18*cos(3.4*t)+(r()-.5)*20,false,1-.5*t)
  }
  return [
    still(plain() + snow(60,31)), ...flecks(26,57,{ y: -150, ms: 15000, color: p.pearl }),
    ...together(hollis(1720,300,.2,-4),{ ms: 60000, once: true, ease: 'linear', steps: [{ x: 60, y: -10 },{ x: -160, y: 60 }] }),
    ...going.map((all,i) => moves(dart + all,[180,-60,1560,560],{ ms: 52000, once: true, ease: 'cubic-bezier(.1,.5,.5,1)', about: [300,20], steps: [{ x: 60+20*i, y: 26 },{ x: -150-30*i, y: -70, size: .8 }] },hangs(6,4,1700+260*i,400*i))),
    lies(1130,520),
    white(beaten('carmine','bottom',1370,732,380,{ up: false, angle: 60 })),
    alive(stand('bosun','bottom',206,668,290),{ from: 1600, ways: [hangs(3,3,4300)] }),
    alive(standHer('bottom',500,560,330,{ arms: { 5: { to: [[600,560],[660,520],[700,500],[730,506]], front: true } } }),{ ms: 6400, ways: [{ ms: 3700, back: true, ease: 'ease-in-out', about: [500,660], steps: [{ y: 2, tall: .985 },{ y: -3, tall: 1.018 }] }] }),
    alive(stand('whisk','bottom',640,372,180,{ angle: 14 }),{ ms: 3000, ways: [hangs(5,6,1700)] }),
  ]
}
