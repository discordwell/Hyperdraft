import { moves, still } from '../alive.ts'
import { at, bubbles, coat, cos, define, fine, food, gradient, line, oval, p, path, PI, ring, round, sequence, shape, sin, stroke, use, water } from '../unknowns/kit.ts'
import { coral, mound, pipes, star } from '../story/growth.ts'
import { flecks, rising, shafts } from '../story/water.ts'
import { barbell, bound, fan, hanging, stones, swaying } from './things.ts'
import type { Den, Place } from './rest.ts'
import { covered, practice, sleeper, turned } from './places.ts'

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
  return gradient('reef',['#a3b765','#5f8a58','#2f6350','#1a4440']) +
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
const sands = () => gradient('sand',['#b7c06c','#7f9a58','#2f5c49','#1c4438'])
const floor = () => sands() + path(sand+'V1020H-20Z','url(#sand)') + stroke(sand,p.core,7,.6)
/** The same where nobody practises: it falls away a little before the door, into the deep. */
const brink = 'M-20 838C160 822 330 846 540 842C760 838 900 826 1040 836C1120 842 1150 866 1172 904C1190 936 1196 980 1226 1030'
const falls = () => sands() + path(brink+'H-20Z','url(#sand)',line(),6) + stroke(brink,p.core,7,.6)
/** What she has eaten, put in a row at the door. */
const doorstep = () => [[150,846,64,'#e3a08c','#fbe6cf',-14],[232,858,48,'#d9c68f','#fbf3d6',10],[952,850,60,'#d9a6bd','#fbe6ee',12],[1036,862,44,'#e3a08c','#fbe6cf',-8]].map(([x,y,r,c,b,a]) =>
  at(x as number,y as number,fan(r as number,7,c as string,b as string,line()),a as number)).join('') + food(306,862,20) + food(890,868,16)

/** A broad leaf pulled up over her, its edge turned down. */
const leaf = () => shape(covered,coat('#5f9d4c','#b9d468'),fine) + stroke('M330 690Q420 610 560 600M470 700Q560 640 700 632M640 700Q700 670 770 664','#dbe98f',6,.6) + shape(turned,coat('#d8e58c','#f8f7d0'),fine)
const string = 'M1030 120Q1420 290 1990 70'

/** A school a long way off, that goes by and does not come in. */
const school = () => { const r = sequence(77); return define('off',path('M-30 -13L-17 -4Q8 -18 32 0Q12 16 -17 4L-30 13L-24 0Z','#3c7468')) + Array.from({ length: 22 },() => { const k = .3+.35*r(); return use('off',1500+300*(r()-.5)*(1.4-k),250+120*(r()-.5),k,180+8*(r()-.5),true,.5+.3*r()) }).join('') }

export const blue: Place = {
  behind: away => [still(water('blue',away ? { pool: [1460,200,700,420], far: ['fight',.42], foot: 1, shine: .42 } : { pool: [1450,560,640,420], far: ['fight',.42], foot: .7, top: .1, shine: .72 })),
    ...shafts(1560,900,{ seen: .3 }).map(light => ({ ...light, only: true as const })),
    { ...moves(school(),[1300,140,420,220],{ ms: 71000, from: 9000, steps: [{ x: 700, y: 30 },{ at: .62, x: -700, y: -40 },{ x: -700, y: -40 }] },{ ms: 3900, back: true, ease: 'ease-in-out', steps: [{ y: -8 },{ y: 9 }] }), only: true },
    swaying(60,150,300,70,['#3f7d4a','#5c9a4e'],5300,.8), swaying(960,240,250,60,['#3f7d4a','#5c9a4e'],4100,.9),
    still(reef() + (away ? falls() : floor() + oval(520,838,350,22,p.ink,.34) + oval(1390,834,290,24,p.ink,.32) + stroke(string,line(),14) + stroke(string,'#d9cda4',7))),
    ...flecks(9,41,{ box: [1090,120,820,640], y: 90, ms: 12700 }).map(f => ({ ...f, only: true as const }))],
  lamp: d => hanging(lampAt[0],216,lampAt[1],'#d9cda4',d.asleep ? null : p.core),
  sleep: d => sleeper('blue',{ shell: ['#e9a99a','#fdeed8'], shut: '#c98a80', rib: '#a45f62', soft: ['#7b5aa8','#a98ad0'], cover: leaf },d),
  practise: d => practice('blue',{ hoops: bound.blue, cord: '#d9cda4', lift: barbell(136,54,['#8b9790','#e6e7d6'],'#c79a5e') },d),
  before: away => away ? [still(rim() + doorstep())] : [...rising((x,y,r) => bubbles([x,y,r]),[[688,120,8],[742,96,6]],{ up: 230, ms: 8300 }).map(b => ({ ...b, only: true as const })), still(rim() + doorstep()), swaying(1880,1010,420,-70,['#2f6b46','#4f8f4c'],4700), swaying(1960,1000,520,-40,['#2f6b46','#5c9a4e'],6100),
    still(coral(1790,860,.8,'#d9607c','#ffc3cb',5) + mound(1700,846,.55,'#a77fb5','#e3cbe6'),[1620,700,300,190])],
}
