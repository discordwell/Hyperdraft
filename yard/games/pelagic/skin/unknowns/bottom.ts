import type { Deed, Way } from '../alive.ts'
import { rising } from '../story/water.ts'
import { actor, again, asleep, bubbles, coat, cos, define, faint, fine, food, glow, gradient, ledge, octopus, oval, p, path, PI, ring, round, sequence, shape, sin, stroke, trail, use, type Picture } from './kit.ts'
import { becomes, breathes, comes, does, fades, falls, goes, gulps, had, her, hers, hung, lights, lots, near, open, pulses, who, whole } from './living.ts'

/** What falls here, small and slow, over everything. */
function snow(n: number, seed: number) {
  const r = sequence(seed)
  return Array.from({ length: n },() => { const k = 2+5*r()*r(); return oval(r()*1960,r()*980,k*1.2,k,p.pearl,.3+.5*r()) })
}
const falling = (n: number, seed: number) => lots('',snow(n,seed),3,falls(150,16900,3))
const mussel = () => define('mussel',shape('M0 -34C22 -20 24 14 8 34Q-6 40 -14 24C-24 0 -18 -24 0 -34Z',coat('#3d3f5b','#8f93b8'),4) + stroke('M-6 -16C-12 0 -10 14 -4 24','#b8bfe0',3,.7))
const pale = '#e2d3ee', warm = '#ffc27a'

export const bottom: Readonly<Record<string,Picture>> = {
  // A lake with a shore, and the shore has some who did not listen. Something shines in it.
  'a3-lake': () => {
    const [X,Y,A,B] = [735,740,620,176], r = sequence(5)
    const shore = actor('whisk','bottom',760,500,250,{ angle: 34 }) + actor('bosun','bottom',560,400,360,{ angle: 24 }) +
      octopus('bottom',250,520,400,{ arms: { 5: { to: [[380,560],[500,540],[600,600],[640,690],[648,734]] } } })
    let rim = '', salt = ''
    for (let i=0; i<64; i++) {
      const a = i*2*PI/64+.03*r(), near = sin(a) > 0 ? 1 : .72
      rim += use('mussel',X+(A+14+20*r())*cos(a),Y+(B+10+12*r())*sin(a)+(near-1)*10,near*(.8+.35*r()),r()*120-60)
    }
    for (let i=0; i<40; i++) salt += oval(X+(A+6)*cos(i*PI/20),Y+(B+4)*sin(i*PI/20),34+18*r(),15+8*r(),p.pearl)
    const waves = (ms: number, x: number): Way => ({ ms, back: true, ease: 'ease-in-out', steps: [{ x: -x },{ x, y: 1 }] })
    const inLake = (art: string) => `<clipPath id="lake"><path d="${ring(X,Y,A,B)}"/></clipPath><g clip-path="url(#lake)">${art}</g>`
    return [...open('bottom',{ pool: [760,560,900,300], far: ['fight',.5], foot: .35, top: 1, shine: .5, light: pale }), ...falling(60,3), whole(ledge('bottom',[[-20,560],[420,540],[900,548],[1400,530],[1990,560]]) +
      salt + gradient('lake-water',['#dff0b8','#7fb8ae','#3c6f86','#33456e']) + path(ring(X,Y,A,B),'url(#lake-water)','#4d4a6a',8)),
      whole(define('shore',again(shore,'lake')) + inLake(faint(`<g transform="translate(0 1290) scale(1 -1)">${use('shore',0,0)}</g>`,.36)),[100,540,1280,400],waves(2900,4)),
      does([whole(inLake(glow(820,800,210,90,'#ffd86a',.95) + path('M820 752L834 790L880 800L834 810L820 848L806 810L760 800L806 790Z','#fff3b8')),[600,700,440,200],pulses(.35,3700))],{ 0: fades(0,160,300) }),
      whole(inLake(stroke('M250 700Q500 650 700 690M930 660Q1100 660 1240 716M420 860Q560 900 700 890',p.foam,7,.55)),[100,540,1280,400],waves(5300,16)), whole(mussel() + rim),
      whole(stroke('M604 740a44 12 0 1 0 88 0a44 12 0 1 0 -88 0M570 742a78 22 0 1 0 156 0a78 22 0 1 0 -156 0',p.foam,5,.8),[540,700,220,90],{ ms: 3300, ease: 'ease-out', about: [648,741], steps: [{ size: .45, seen: 0 },{ at: .12, size: .55, seen: 1 },{ size: 1.4, seen: 0 }] }),
      // In to the elbow, and the lake goes round it in rings.
      ...[0,1,2].map(i => comes([whole(stroke(ring(748,764,64,18),p.foam,7),[660,730,180,70])],{ 0: { at: 130+110*i, ms: 640, about: [748,764], ease: 'ease-out', steps: [{ size: .4, seen: 0 },{ at: .1, size: .7, seen: .95 },{ size: 5.4-1.1*i, seen: 0 }] } })),
      ...[[700,750,-46,70],[728,744,-20,120],[766,742,22,130],[796,752,52,76]].map(([x,y,u,v]) => comes([whole(oval(x!,y!,11,14,p.foam) + oval(x!+14,y!+10,6,7,p.foam),near(x!,y!,40))],{ 0: { at: 130, ms: 460, about: [x!,y!], ease: 'ease-out', steps: [{ seen: 0 },{ at: .06, seen: 1 },{ at: .45, x: .6*u!, y: -v!, seen: 1 },{ x: u!, y: 0, size: .5, seen: 0 }] } })),
      // These two do not move any more.
      whole(actor('isopod','bottom',1180,560,260,{ angle: 180 }),near(1180,560,170)), whole(actor('kit_first','bottom',1260,850,170),near(1260,850,130)),
      who('whisk','bottom',760,500,250,{ angle: 34 },{ by: [5,7], ms: 2700 }), who('bosun','bottom',560,400,360,{ angle: 24 },{ by: [3,5], ms: 3900 }), ...becomes([her('bottom',250,520,400,{ arms: { 5: { to: [[380,560],[500,540],[600,600],[640,690],[648,734]] } } })],[250,660],{ 0: [her('bottom',262,528,400,{ angle: 5, arms: { 5: { to: [[400,570],[540,540],[670,590],[738,680],[748,762,13]] } } })] }).map(piece => does([piece],{ 1: gulps([250,660],420) })),
      ...[[270,830,120],[352,862,170],[212,790,230],[446,884,280]].map(([x,y,t],i) => comes([whole(mussel() + use('mussel',x!,y!,1.05,40*i-60),near(x!,y!,60))],{ 1: had(x!,y!,[322,600],330,t,60) }))]
  },
  // Bosun has found the best place on the whole sea floor, and he is not coming out of it.
  'a3-warm': () => {
    const r = sequence(9)
    // The chimney's left and right side at a height, its foot at y 890 and its mouth at 430.
    const side = (y: number, s: number) => 830+s*(150+150*((y-430)/460)**2+14*sin(y/27+s))
    const wall = (s: number) => Array.from({ length: 13 },(_,i) => { const y = s < 0 ? 890-i*38 : 434+i*38; return `${round(side(y,s))} ${y}` })
    const stack = 'M'+[...wall(-1),...wall(1)].join('L')+'Z'
    const chimney = shape(stack,coat('#4b4358','#8d8098'),8) + `<clipPath id="stack"><path d="${stack}"/></clipPath><g clip-path="url(#stack)">` + glow(830,430,260,190,warm,.95) +
      stroke('M700 500q-24 90 -4 170t-60 200M770 470q20 110 0 200t-20 200M890 470q-10 100 14 180t0 220M960 500q14 110 0 190t60 190','#2c2538',9,.6) + stroke('M724 500q-20 90 0 170M910 480q-8 90 14 170','#a89bb4',6,.6) + '</g>' +
      path('M682 436Q700 402 760 412Q830 392 900 412Q966 404 980 438Q960 470 830 470T682 436Z',coat('#5f5568'),'#393f4b',fine) + oval(830,434,122,22,warm) + oval(830,436,92,14,'#fff6d8')
    const shimmer = (x: number, y: number, h: number, w: number, n: number, k: number, ms: number) => [0,1].map(half => whole(Array.from({ length: n },(_,i) => {
      const u = x+(i-(n-1)/2)*w, s = h/6
      return stroke(`M${round(u)} ${y}q${k} ${-s/2} 0 ${-s}t0 ${-s}t0 ${-s}t0 ${-s}t0 ${-s}t0 ${-s}`,i%2 ? '#ffe9c0' : '#ffd29a',i%2 ? 9 : 16,.34)
    }).filter((_,i) => i%2 === half).join(''),[round(x-n*w/2-40),round(y-h-120),round(n*w+80),round(h+240)],{ ms: ms+700*half, from: 900*half, ease: 'linear', about: [x,y], steps: [{ y: 60, seen: 0 },{ at: .25, y: 30, seen: 1 },{ at: .7, y: -24, seen: 1 },{ y: -60, seen: 0 }] }))
    const shrimp = (x: number, y: number, k: number, a: number) => use('shrimp',x,y,k,a,r() > .5)
    const crust: string[] = []
    for (let i=0; i<58; i++) {
      const y = 480+370*Math.sqrt(r()), s = r()*2-1
      crust.push(shrimp(830+(side(y,1)-830)*s,y,.34+.2*r(),r()*70-35))
    }
    for (let i=0; i<16; i++) crust.push(shrimp(300+r()*1100,890+r()*85,.36+.2*r(),r()*30-15))
    const vent = shape('M1104 850Q1130 770 1140 716Q1172 700 1206 716Q1218 780 1250 850Z',coat('#4b4358','#8d8098'),fine) + oval(1173,716,32,9,warm)
    const bosun = [830,290,500] as const
    const one = define('shrimp',actor('vent_shrimp','bottom',0,0,150))
    // Always a few of them just moving over.
    const shuffles = (i: number): readonly Way[] => [{ ms: 3300+770*i, from: 1100*i, ease: 'ease-in-out', about: [830,900], steps: [{},{ at: .38 },{ at: .44, x: 4-2*i, y: -5, turn: .4 },{ at: .5, x: 7-4*i, y: -1 },{ at: .78, x: 7-4*i, y: -1 },{ at: .84, x: 3-i, y: -5 },{ at: .9 },{}] }]
    return [...open('bottom',{ pool: [830,420,800,520], far: ['fight',.85], foot: .3, top: 1, shine: .75, light: warm }), ...falling(34,8), whole(glow(830,300,330,330,'#ffe9c0',.8),near(830,300,340),pulses(.7,2900)), comes([whole(glow(640,560,560,420,warm,.95),[60,120,1160,880])],{ 0: lights(1,460,60), 2: lights(.8,460,60) }),
      ...shimmer(830,420,460,46,8,26,3100), who('tube_worms','bottom',1120,760,190,{},{ by: [0,0], turn: 0, limbs: 7900 }), whole(vent,[1090,690,180,170]), ...shimmer(1173,706,250,20,3,14,2700), whole(chimney,[540,370,580,540]), whole(ledge('bottom',[[-20,830],[420,846],[900,850],[1400,836],[1990,820]])),
      // He sleeps on his back, and those on his belly go up and down with it.
      whole(one + actor('bosun','bottom',...bosun,{ flip: true, angle: 180 }) + asleep('bosun','bottom',...bosun,'#87a196',{ flip: true, angle: 180 }) + use('shrimp',800,176,.8,-4) + use('shrimp',918,196,.62,8,true) + use('shrimp',700,196,.56,10,true),[540,100,590,370],breathes(830,430,4300,.02)),
      ...rising((x,y,k) => bubbles([x,y,k]),[[1096,214,15],[1122,160,22],[1108,92,30]],{ up: 230, ms: 8600 }), ...lots(one,crust,5,shuffles,[240,420,1220,580]).map((piece,i) => does([piece],{ 1: { at: 40+36*i, ms: 460, about: [830,900], steps: [{},{ at: .35, x: 14-7*i, y: -54-9*i, turn: .8-.4*i },{ at: .8, x: 20-10*i, y: 4 },{ x: 20-10*i }] } })),
      whole(actor('eelpout','bottom',1010,892,330,{ flip: true }) + asleep('eelpout','bottom',1010,892,330,'#837a8f',{ flip: true }),near(1010,892,210),breathes(1010,940,5700,.02)),
      // Closer to it still; or a few of them that jump come down in her mouth.
      does([her('bottom',480,600,430,{ arms: { 5: { to: [[610,610],[740,560],[870,560],[950,600]], front: true }, 6: { to: [[600,720],[740,740],[880,720],[976,740]], front: true }, 2: { to: [[400,470],[360,400],[384,340]] } } }), whole(one+use('shrimp',400,316,.9,-30),near(400,316,90),hers(480,600,430))],{ 0: { ms: 620, about: [480,745], steps: [{},{ at: .2, tall: .95, x: -6 },{ at: .6, x: 84, y: -6, turn: 5, tall: 1.03 },{ x: 78, turn: 4 }] }, 1: gulps([480,745],400) }),
      ...[[760,560,120],[812,650,170],[700,700,210],[868,590,250]].map(([x,y,t],i) => comes([whole(one+use('shrimp',x!,y!,.62,-20*i,true),near(x!,y!,70))],{ 1: had(x!,y!,[556,662],330,t,90) })),
      who('whisk','bottom',1218,560,230,{ flip: true, angle: -30, recoil: .8 },{ by: [6,7], ms: 2500 })]
  },
  // They have, and Whisk has gone underneath to count them.
  'a3-walkers': () => {
    const herd = trail([[-60,560],[300,530],[800,512],[1300,494],[1700,470]],17).map((s,i) => use('herd',s.x,s.y-20*(i%2),.34-.2*s.t,0,false,.75-.3*s.t))
    const steps = trail([[-60,930],[300,905],[760,900]],26).map((s,i) => oval(s.x,s.y+(i%2 ? 16 : -16),15,6,'#6c5f80',.55)).join('') + trail([[-60,835],[200,805],[420,800]],18).map((s,i) => oval(s.x,s.y+(i%2 ? 10 : -10),10,4,'#6c5f80',.5)).join('')
    /** On the way since before anybody asked: a step, and a rest, and a step. */
    const trudges = (i: number): readonly Way[] => [{ ms: 2300+410*i, from: 800*i, ease: 'ease-in-out', steps: [{},{ at: .3, x: 5, y: -4 },{ at: .5, x: 7 },{ at: .8, x: 3, y: -3 },{}] }]
    const trots = (far: number, n: number, ms: number, at = 0): Deed => ({ at, ms, ease: 'linear', steps: [{},...Array.from({ length: 2*n },(_,i) => ({ at: (i+1)/(2*n), x: round(far*(1-(1-(i+1)/(2*n))**1.6)), y: i%2 ? 0 : -13 }))] })
    return [...open('bottom',{ pool: [900,520,900,330], far: ['passage',.6], foot: .3, top: 1, shine: .55, light: pale }), whole(glow(1560,470,420,170,warm,.7),[1130,290,830,360],pulses(.6,4300)), ...falling(60,8), whole(ledge('bottom',[[-20,560],[420,540],[900,530],[1400,510],[1990,500]])),
      ...lots(define('herd',again(actor('kit_pigs','bottom',0,0,300),'herd')),herd,3,trudges,[-140,380,2000,260]), whole(steps), who('tripod_fish','bottom',300,466,260,{},{ by: [0,1], ms: 4700, turn: .5 }),
      who('bosun','bottom',160,650,310,{ recoil: .3 },{ by: [3,6], ms: 3700 }), does([whole(oval(1000,878,220,24,'#4a3f66',.4) + oval(672,762,140,16,'#4a3f66',.4) + oval(372,796,104,13,'#4a3f66',.4),[250,740,1000,180])],{ 1: goes(46,0,620,60), 2: goes(130,0,980,40) }), does([who('sea_pigs','bottom',760,630,1080,{},{ by: [7,1], ms: 4900, turn: .15, limbs: 6100 })],{ 1: trots(46,2,620), 2: trots(130,5,980) }),
      does([her('bottom',950,368,400,{ arms: { 5: { to: [[1070,424],[1140,440],[1184,410],[1160,372]], front: true } } })],{ 0: gulps([950,504],440), 1: trots(46,2,620,30), 2: trots(130,5,980,40) }), who('whisk','bottom',600,878,290,{ angle: 180, flip: true },{ by: [14,3], ms: 3900 }),
      // What the pigs turn up goes up to her; or they set off, and she sits.
      ...[[1330,880,30,60],[1400,915,24,150],[1276,930,22,230]].map(([x,y,r,t]) => does([whole(food(x!,y!,r!),near(x!,y!,50))],{ 0: { at: t!, ms: 340, about: [x!,y!], ease: 'ease-in-out', steps: [{ seen: 1 },{ at: .4, x: .15*(1040-x!), y: .5*(450-y!), seen: 1 },{ at: .94, x: 1040-x!, y: 450-y!, size: .8, seen: 1 },{ x: 1040-x!, y: 450-y!, size: .2, seen: 0 }] } }))]
  },
}
