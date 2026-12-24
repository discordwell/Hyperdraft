import { sequence } from '../palette.ts'
import type { Animal } from '../figures.ts'
import { actor, bubbles, cos, define, faint, glow, gradient, lit, octopus, oval, p, path, PI, round, shade, sin, stroke, swim, use, water, type Picture } from '../unknowns/kit.ts'
import { coral, mound, pipes, star, weed } from './growth.ts'
import { carmine } from './carmine.ts'
import { hollis } from './hollis.ts'
import { whale } from './whale.ts'

const { atan2 } = Math

/** What comes away from the whale as she goes, and hangs in the water she has gone through. */
function wake(points: readonly (readonly [x: number, y: number, w: number])[], n: number, seed: number) {
  const r = sequence(seed)
  return points.map(([x,y,w]) => Array.from({ length: n },() => { const k = 2+7*r()*r(); return oval(x+(r()-.5)*w,y+(r()-.5)*w*.7,k*1.2,k,p.paper,.35+.5*r()) }).join('')).join('')
}

/** The end of the shelf, sunlit on top and hollow under its lip, with what grows there. */
function brink() {
  const top = 'M-20 520C140 500 300 512 440 508C560 506 650 524 706 566'
  const rock = top + 'C716 596 690 616 640 620C590 634 566 668 584 706C610 740 602 770 560 786C520 812 520 850 540 890C552 940 530 980 500 1020H-20Z'
  return gradient('rock',['#a7b765','#5d8455','#2c5a48','#173a38']) + weed(70,540,430,60,['#3f7d4a','#5c9a4e']) + weed(180,520,300,-50,['#3f7d4a','#6fae52']) +
    path(rock,'url(#rock)',p.ink,6) + `<clipPath id="brink"><path d="${rock}"/></clipPath><g clip-path="url(#brink)">` +
    path('M-20 640Q160 610 330 640T640 620L720 640L700 700Q560 660 420 690T-20 700Z','#1c4438').replace('/>',' opacity=".35"/>') + path('M-20 800Q200 760 380 790T600 770V830Q420 850 300 836T-20 880Z','#12302f').replace('/>',' opacity=".4"/>') +
    stroke('M40 560q60 30 40 90M240 556q-20 50 30 76M420 550q40 30 24 70M560 552q-10 34 40 56',p.ink,5,.3) + '</g>' +
    stroke(top,p.core,9,.8) + pipes(84,522,.9,'#d99a4a','#f3d9a0','#7a4a2e') + coral(640,540,.62,'#d9607c','#ffc3cb',3) + mound(330,516,.5,'#7fae6a','#d6e39a') + star(640,592,20,'#e8894a',14)
}

/** The shelf's side, going down past them. */
const wall = () => gradient('wall',['#6f8f58','#2f5c49','#173a38']) + weed(40,330,330,90,['#3f7d4a','#5c9a4e'],.9) +
  path('M-20 250C60 270 96 330 84 400C120 470 70 520 96 600C130 690 84 740 108 830C130 900 96 960 110 1020H-20Z','url(#wall)',p.ink,6) + coral(84,604,.4,'#d9607c','#ffc3cb',9)

/** One of the many far off, only its outline. */
const small = define('small',path('M-30 -13L-17 -4Q8 -18 32 0Q12 16 -17 4L-30 13L-24 0Z','#16403c'))

/** One of the pack in a crowd, its arms to the right; as it flashes, red. */
export const dart = `<defs><g id="dart">${path('M-46 0L-34 -17L-20 -11Q4 -14 16 -8Q22 -4 22 0Q22 4 16 8Q4 14 -20 11L-34 17Z','#ede4e9',p.ink,2.4) + stroke('M20 -5Q34 -14 46 -8M22 -2Q36 -4 50 -1M22 2Q36 5 49 6M20 5Q32 14 44 14',p.ink,5) + stroke('M20 -5Q34 -14 46 -8M22 -2Q36 -4 50 -1M22 2Q36 5 49 6M20 5Q32 14 44 14','#dccbdc',2.6) + oval(14,-1,6,6,p.ink) + oval(15,-2,2,2,p.foam)}</g>` +
  `<g id="flash">${glow(-8,0,54,34,'#ff5a6e',.6)}<use href="#dart"/>${path('M-20 -11Q-14 0 -20 11L-13 12Q-6 0 -13 -12ZM-4 -13Q3 0 -4 13L3 12Q9 0 3 -12Z',p.red)}</g></defs>`

export const shelf = {
  // The whale goes by the shelf's edge, longer than their whole ledge, and Whisk asks if she is asleep.
  'intro_1': () => lit(water('blue',{ pool: [1180,330,900,420], far: ['fight',.3], foot: 1, shine: .7 }) + glow(1290,300,760,330,p.foam,.7) +
    wake([[1600,120,420],[1290,170,500],[980,230,300]],22,5) + whale(1275,480,.88,-19) + bubbles([1010,250,18],[1040,196,11],[1022,150,24],[1420,150,14],[1444,96,22]) +
    brink() + actor('bosun','blue',232,416,290) + octopus('blue',486,394,350,{ arms: { 4: { to: [[576,392],[656,404],[716,380],[752,336],[744,300]] } } }) + actor('whisk','blue',812,250,200,{ angle: 22 })),
  // Old Hollis, close by and in no hurry, with the whole blue rising to the whale under him. Maren has made up her mind.
  'intro_2': () => {
    const r = sequence(729), [X,Y] = [1130,668]
    let crowd = ''
    for (let i=0; i<150; i++) {
      const a = PI*(.02+.96*r()), d = 250+800*r()**.8, x = X+d*cos(a)*1.25, y = Y+20+d*sin(a)*.5
      crowd += swim('small',x,y,(.4+1.1*r())*(.5+d/900),round(atan2(Y-y,X-x)*180/PI+(r()-.5)*16),.3+.5*r())
    }
    const rising = (id: Animal, x: number, y: number, w: number, a = .72) => {
      const left = x > X
      return faint(shade(id,'blue',x,y,w,'#103532',{ flip: left, angle: round(atan2(Y-y,X-x)*180/PI)+(left ? 180 : 0) }),a)
    }
    return lit(water('blue',{ pool: [1000,330,1000,430], foot: .8, shine: .8 }) + glow(1230,250,900,330,p.core,.7) + glow(X,Y,560,250,p.foam,.8) + small + crowd +
      rising('blue_shark',560,860,300) + rising('broadbill',1590,830,430,.8) + rising('pack_squid',1770,640,240,.6) + rising('blue_shark',1010,950,260,.6) + rising('lancetfish',780,760,170,.55) + rising('pack_squid',1400,930,260,.7) +
      whale(X,Y,.36,-14) + wake([[X+60,Y-130,260]],26,8) + hollis(1230,304,1.03,-3) +
      wall() + actor('whisk','blue',262,330,190,{ recoil: .6 }) + actor('bosun','blue',290,610,300,{ angle: -4 }) + octopus('blue',452,440,360,{ arms: { 5: { to: [[552,480],[642,540],[712,566],[786,556]] } } }))
  },
  // The pack goes round them, hundreds of them, and Carmine comes out of it to say whose the whale is. Maren has seen big.
  'intro_3': () => {
    const r = sequence(447), [X,Y] = [560,440]
    let far = '', near = ''
    for (let i=0; i<560; i++) {
      const u = r(), d = 1+2.1*u**.8, a = 2*PI*r(), x = X+470*d*cos(a), y = Y+330*d*sin(a)
      if (x < -60 || x > 2020 || y < -50 || y > 1050) continue
      const one = use(i%4 ? 'dart' : 'flash',x,y,.34+.7*u+.14*r(),atan2(330*cos(a),-470*sin(a))*180/PI+(r()-.5)*20,false,.4+.6*u)
      if (u < .5) far += one
      else near += one
    }
    return lit(water('blue',{ pool: [X,Y,560,380], foot: 1, top: .85, shine: .62 }) + glow(1420,360,760,420,'#e0566a',.34) + dart + far +
      glow(X,Y,430,300,p.core,.5) + near + define('scout',actor('pack_squid','blue',0,0,460)) + use('scout',150,96,.92,24) + use('scout',150,800,1.05,-30) + use('scout',760,850,.8,192,true) + use('scout',1010,70,.62,160,true) +
      carmine(1330,390,1,-12) + actor('whisk','blue',352,290,210,{ recoil: .8 }) + actor('bosun','blue',282,500,320) +
      octopus('blue',560,450,390,{ arms: { 1: { to: [[470,500],[410,520],[366,480],[380,440]] }, 5: { to: [[660,500],[730,520],[776,476],[756,436]], front: true } } }))
  },
} satisfies Readonly<Record<string,Picture>>
