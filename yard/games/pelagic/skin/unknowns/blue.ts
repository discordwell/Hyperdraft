import { alive, type Deed, type Piece, type Way } from '../alive.ts'
import { eyeOf } from '../profile.ts'
import { bottle } from '../stops/things.ts'
import { rising } from '../story/water.ts'
import { again, actor, at, band, bubbles, coat, define, faint, fine, food, glow, ledge, line, octopus, oval, p, path, ring, round, sequence, shade, shape, sin, stand, stroke, swim, trail, use, type Picture } from './kit.ts'
import { around, becomes, comes, does, fades, goes, gulps, had, her, near, open, pulses, who, whole } from './living.ts'

/** A small lanternfish as the school shows it: a dark back over a lit side, and its light round it. */
const spark = define('spark',glow(0,6,74,46,p.glow,.75) + path('M-34 0L-52 -15L-46 0L-52 15ZM-36 0Q-10 -21 22 -13Q38 -8 42 1Q32 15 6 15Q-18 13 -36 0Z','#24524a',p.ink,3) +
  path('M-28 4Q6 18 39 3Q28 15 6 15Q-14 13 -28 4Z',p.glow) + oval(24,-3,8,8,p.foam) + oval(26,-3,5,5,p.pupil) + stroke('M-24 4h0M-12 9h0M1 10h0M14 9h0',p.foam,8))

const caught = (iris: number, mouth: string) => path('M-66 0L-122 -44L-106 0L-122 44Z',coat('#efe6c8'),p.ink,5) + path('M-30 -44Q0 -84 50 -52ZM-14 44L20 74L40 40Z',coat('#5f7f80'),p.ink,5) +
  path('M-76 0C-52 -60 30 -68 92 -24Q114 -6 106 12C60 62 -40 60 -76 0Z',coat('#93a3a6','#f1eed8'),p.ink,5) + path('M-34 -38Q-22 0 -34 34L-20 38Q-6 0 -18 -44ZM2 -50Q14 0 2 44L18 46Q30 0 18 -52Z','#3f6860') +
  oval(66,-14,22,22,p.ink) + oval(66,-14,19,19,p.foam) + oval(70,-13,iris,iris,p.pupil) + oval(66,-18,4,4,p.foam) + mouth
/** The fish of the net: in it, with their noses through it, and out of it. */
const captive = define('captive',caught(8,stroke('M100 20Q88 12 78 24',p.ink,6))) + '<clipPath id="nose"><path d="M34 -90H140V90H34Z"/></clipPath>' + define('poking','<g clip-path="url(#nose)"><use href="#captive"/></g>') +
  define('loose',caught(12,path('M106 8Q92 34 68 26Q84 18 106 8Z','#5a2a3c',p.ink,4)))

const sea = '#8fe6ff'
/** One of the firefly squid, its arms to the right, sparkling blue. */
const glimmer = define('glimmer',glow(-6,0,96,64,sea,.85) + path('M-66 0L-92 -30L-52 -26ZM-66 0L-92 30L-52 26Z','#cdb8de',p.ink,4) + ['M46 -8Q70 -26 92 -14','M48 -2Q74 -8 98 2','M48 4Q74 8 94 18','M44 9Q62 24 84 32'].map(d => stroke(d,p.ink,12) + stroke(d,'#dccbe6',6)).join('') +
  path('M-84 0Q-56 -30 6 -22Q34 -20 40 0Q34 20 6 22Q-56 30 -84 0Z',coat('#d9c6e6','#f6eefa'),p.ink,4) + oval(34,0,18,18,p.ink) + oval(34,0,15,15,p.foam) + oval(37,-1,9,9,p.pupil) + oval(33,-5,4,4,p.foam) +
  stroke('M-58 -6h0M-40 8h0M-34 -12h0M-16 4h0M-12 -12h0M4 12h0M-60 8h0M-22 16h0',sea,9) + stroke('M-40 8h0M-16 4h0M-34 -12h0M4 12h0',p.foam,4))

export const blue: Readonly<Record<string,Picture>> = {
  // Thousands of them wind in from the deep to her lamp. Bosun has had one already, and it shows.
  'a1-lanterns': () => {
    const r = sequence(52)
    const n = 380, line = [[2100,900],[1700,950],[1150,905],[560,935],[170,790],[70,470],[260,190],[700,85],[1110,115],[1270,280],[1180,440],[1030,372]] as const
    const school = trail(line,n)
    let shine = ''
    for (const s of trail(line,30)) shine += glow(s.x,s.y,130+90*s.t,110+80*s.t,p.light,.5)
    // They keep their places in the stream, and it runs through them from the deep to her lamp, one lot after another.
    const lamp = { to: [[905,590],[965,520],[940,450],[905,415],[915,378],[960,372],[990,392]] } as const
    const LOTS = 24, stream = Array.from({ length: LOTS },() => ({ far: '', close: '' }))
    for (const [i,s] of school.entries()) {
      const wide = 26+96*Math.min(1,4*(1-s.t)), out = (r()+r()-1)*wide
      const k = .26+.62*s.t+.2*r()*s.t
      stream[Math.floor(i/n*LOTS)]![i%3 ? 'far' : 'close'] += swim('spark',s.x-sin(s.turn)*out,s.y+Math.cos(s.turn)*out,k,s.angle+(r()-.5)*18,Math.min(1,.4+.9*s.t))
    }
    const runs = (x: number, y: number, i: number): Way => ({ ms: 1700, from: 3400-(i*430)%3400, back: true, ease: 'ease-in-out', steps: [{ x: -x, y: -y },{ x, y }] })
    let up = ''
    for (const s of trail([[1110,115],[1500,40],[1800,90],[2100,-20]],44)) up += swim('spark',s.x,s.y+(r()-.5)*130,.42-.2*s.t+.1*r(),s.angle+(r()-.5)*20,.8-.3*s.t)
    return [...open('blue',{ pool: [760,520,560,330], far: ['fight',.24], foot: 1, top: .95, shine: .34 },.1), whole(shine), whole(spark+up,[1040,-80,1100,340],runs(12,3,0)),
      ...stream.map(({ far, close },i) => {
        const { turn, x, y } = school[Math.round((i+.5)*n/LOTS)]!, far0 = 8+9*i/LOTS, last = LOTS-1-i, on = 60+100*i/LOTS, box = around(school.slice(Math.floor(i*n/LOTS),Math.ceil((i+1)*n/LOTS)),150)
        // Her lamp goes on ahead, and the stream after it, the nearest first; or the nearest are in her arm.
        return does([whole(spark+far+close,box,runs(far0*Math.cos(turn),far0*sin(turn),i))],{ 0: last < 3 ? goes(70,-120+20*last,520,110) : goes(on*Math.cos(turn),on*sin(turn),560,110+12*last),
          ...(last < 4 ? { 2: goes(.8*(1120-x),.8*(520-y),300,170,{ size: .55, seen: 0 },[Math.round(x),Math.round(y)]) } : {}) })
      }),
      who('bosun','blue',330,545,390,{ angle: 2 },{ by: [3,6], ms: 3700 }), whole(spark + glow(286,586,150,80,p.glow,.95) + faint(use('spark',266,582,1.15,6),.8),[120,490,330,190],pulses(.45,2300)),
      whole(path('M516 553L574 524L562 556L584 588Z','#24524a',p.ink,5) + stroke('M527 554h0M541 553h0',p.foam,10),[500,510,100,90],{ ms: 640, back: true, ease: 'ease-in-out', about: [516,553], steps: [{ turn: -7 },{ turn: 8 }] },{ ms: 3700, back: true, ease: 'ease-in-out', steps: [{ x: -3, y: -6 },{ x: 3, y: 6 }] }),
      does([{ ...whole(glow(948,370,170,150,p.core,.8),[770,210,360,330],pulses(.2,2900)), only: true }, whole(at(948,356,bottle,8,1.05),near(948,376,140))],{ 0: { at: 60, ms: 330, about: [948,370], ease: 'cubic-bezier(.3,.1,.3,1.2)', steps: [{},{ at: .2, x: -16, y: 12 },{ x: 160, y: -100, turn: 9 }] } }),
      ...becomes([her('blue',790,610,430,{ arms: { 4: lamp } })],[790,756],{ 0: [her('blue',790,610,430,{ arms: { 4: { to: [[912,590],[1012,560],[1084,490],[1098,390],[1068,315],[1075,278],[1120,272],[1150,292]] } } })],
        2: [her('blue',790,610,430,{ arms: { 4: lamp, 5: { to: [[930,690],[1060,712],[1160,650],[1196,550],[1160,480],[1110,500]] } } })] }).map(piece => does([piece],{ 1: gulps([790,756],330) })),
      ...[[1010,392,150,60],[1052,404,164,120],[1040,440,172,190],[1090,430,170,260]].map(([x,y,a,t]) => comes([whole(spark+swim('spark',x!,y!,.95,a!),near(x!,y!,90))],{ 1: had(x!,y!,[900,650],260,t) })),
      who('whisk','blue',1170,700,250,{ recoil: .8, flip: true },{ by: [7,9], ms: 2600 })]
  },
  // A bag of fish, somebody's boot and no way out, until she finds the cord to cut.
  'a1-net': () => {
    const top = (u: number) => 70+96*sin(Math.PI*u)-24*u
    const net = (u: number, v: number): readonly [number, number] => {
      const bag = .34+.66*Math.sqrt(Math.max(0,1-v**4)), sag = sin(Math.PI*u)
      return [905-20*v+(u-.5)*(920+90*sin(Math.PI*v))*bag+9*sin(9*v+7*u), top(u)+v*(690+110*sag-60*v)]
    }
    const point = (u: number, v: number) => net(u,v).map(round).join(' ')
    // The hole she has cut, on the near side.
    const cut = (u: number, v: number) => ((u-.06)/.15)**2+((v-.56)/.17)**2 < 1
    let mesh = ''
    const across = 15, down = 12
    for (const way of [1,-1]) for (let k=-down; k<=across+down; k++) {
      let on = false
      for (let i=0; i<=down*4; i++) {
        const v = i/(down*4), u = (k+way*i/4)/across, here = u >= -.001 && u <= 1.001 && !cut(u,v)
        if (here) mesh += (on ? 'L' : 'M')+point(u,v)
        on = here
      }
    }
    const rope = Array.from({ length: 33 },(_,i) => (i ? 'L' : 'M')+point(i/32,0)).join('')
    // All of it hangs from its floats and swings; and in it each of them tries again, in his own time.
    const sways: Way = { ms: 6900, from: 2000, back: true, ease: 'ease-in-out', about: [905,60], steps: [{ turn: -.55 },{ turn: .6 }] }
    const tries = (x: number, y: number, i: number): Way => ({ ms: 3100+670*(i*5%7), from: 900*i, ease: 'ease-in-out', about: [x,y], steps: [{},{ at: .58, x: -3 },{ at: .62, x: 9, turn: 4 },{ at: .66, x: -7, turn: -5 },{ at: .7, x: 10, turn: 4 },{ at: .75, x: -2, turn: -1 },{}] })
    let nth = 0
    // Cut, the net goes down out of the way and each of them is off along his own nose; pulled at, it swings with all that is in it.
    const falls: Deed = { at: 190, ms: 640, about: [905,60], ease: 'cubic-bezier(.5,0,.9,.6)', steps: [{ seen: 1 },{ at: .6, y: 250, turn: 5, seen: 1 },{ y: 620, turn: 11, tall: .8, seen: 0 }] },
      swings: Deed = { at: 60, ms: 520, about: [905,60], steps: [{},{ at: .22, turn: 2.6 },{ at: .5, turn: -1.7 },{ at: .76, turn: .8 },{}] }
    const off = (a: number, i: number): Deed => ({ ...goes(1750*Math.cos(a*Math.PI/180),1750*sin(a*Math.PI/180),620,210+34*(i%9)), ease: 'cubic-bezier(.5,0,.8,.6)' })
    const one = (x: number, y: number, k: number, a: number, id = 'captive', i = nth++) => does([whole(captive+swim(id,x,y,k,a),near(x,y,165),sways,tries(x,y,i))],{ 0: off(a,i), 1: swings })
    const sinks = (...pieces: readonly Piece[]) => does(pieces,{ 0: { at: 230, ms: 660, ease: 'cubic-bezier(.5,0,.9,.6)', steps: [{},{ y: 460 }] }, 1: swings })
    const boot = at(890,690,shape('M-60 -110L46 -120L50 20Q120 26 150 70Q152 104 120 108L-54 104Q-74 20 -60 -110Z',coat('#8a5a3c','#c99a6a'),fine) + path('M-58 84L-54 106L122 108Q150 104 150 82Z','#4a3040') + stroke('M46 -60L12 -52M48 -30L14 -22M50 0L18 6',p.cream,8) + path('M-66 -112L50 -124L52 -98L-62 -86Z','#a87452',p.ink,fine),-20,1.05)
    const slash = { to: [[340,500],[420,380],[500,330],[528,350]] } as const, holds = { to: [[370,660],[470,800],[610,850],[700,830],[716,780],[680,760]] } as const
    const outside = [[1180,290,1.15,-24],[1205,575,1.15,14],[716,640,1.1,160]] as const
    return [...open('blue',{ pool: [820,430,760,430], far: ['fight',.3], foot: .9, top: .2, shine: .62 }), whole(glow(960,470,600,430,p.core,.4)),
      one(820,270,.95,190), one(990,250,1,-14), one(1040,400,1.05,172), one(880,420,1.1,24), one(1070,690,1,-16), one(1000,570,1.15,184), one(1150,440,1,20), sinks(whole(boot,near(890,700,230),sways), alive(stand('squat_lobster','blue',1070,790,200,{ angle: -14 }),{ ways: [sways] })),
      ...outside.map(([x,y,k,a],i) => one(x,y,k,a,'captive',20+i)), does([whole(path(mesh,'none',p.ink,8).replace('/>',' opacity=".45" transform="translate(3 5)"/>') + stroke(mesh,'#f3edd2',5),[380,40,1050,900],sways)],{ 0: falls, 1: swings }), ...outside.map(([x,y,k,a],i) => one(x,y,k,a,'poking',20+i)),
      does([whole(stroke('M536 330q-40 10 -44 44t-34 26M560 610q-44 -6 -60 -40M620 650q-30 40 -14 70','#f3edd2',5),[440,310,230,440],sways)],{ 0: falls, 1: swings }),
      does([whole(captive+swim('loose',560,470,1.25,186),near(560,470,180),{ ms: 2700, back: true, ease: 'ease-in-out', about: [560,470], steps: [{ x: 9, y: 5, turn: -2 },{ x: -13, y: -6, turn: 3 }] })],{ 0: off(192,1) }), does([whole(stroke('M700 420L742 400M716 470H764M700 520L740 544',p.foam,8,.9),[680,380,110,180],pulses(.15,1300))],{ 0: fades(0,90) }),
      ...[[840,600,150],[930,660,210],[790,690,270]].map(([x,y,t]) => comes([whole(food(x!,y!,24),near(x!,y!,50))],{ 1: had(x!,y!,[694,786],330,t,40) })),
      ...becomes([her('blue',250,560,440,{ arms: { 4: slash, 5: holds } })],[250,710],{ 0: [her('blue',250,560,440,{ arms: { 4: { to: [[350,520],[460,460],[590,470],[676,540]] }, 5: holds } })], 1: [her('blue',250,560,440,{ arms: { 4: { to: [[350,530],[450,470],[560,440],[640,470],[620,520]] }, 5: holds } })] }),
      comes([whole(stroke('M572 296Q716 400 706 640',p.foam,16,.95),[550,270,190,400])],{ 0: { at: 120, ms: 260, steps: [{ seen: 0 },{ at: .15, seen: 1 },{ at: .4, seen: 1 },{ seen: 0 }] } }),
      does([whole(at(536,352,path('M-20 26Q-34 -34 6 -58Q40 -24 24 26Q2 40 -20 26Z',coat('#f3e3d0','#d99ac0'),p.ink,5) + stroke('M-8 22L4 -44M8 22L6 -44','#b87a98',4),38),near(536,352,90))],{ 0: { at: 60, ms: 200, about: [536,352], ease: 'cubic-bezier(.3,.1,.2,1)', steps: [{},{ at: .3, x: 40, y: -50, turn: -20 },{ x: 148, y: 192, turn: 60 }] }, 1: goes(92,166,240,60) }),
      does([whole(stroke(rope,p.ink,26) + stroke(rope,'#d9cda4',16) + [.04,.2,.36,.52,.68,.84,.98].map(u => { const [x,y] = net(u,0); return shape(`M${round(x)-34} ${round(y)}a34 24 0 1 0 68 0a34 24 0 1 0 -68 0Z`,coat('#e08a4a','#ffd8a0'),fine) }).join(''),[380,0,1060,230],sways)],{ 0: { at: 200, ms: 700, steps: [{},{ at: .3, y: -40 },{ at: .65, y: 8 },{ y: -10 }] }, 1: swings }),
      whole(food(690,790,30),near(690,790,60)), who('bosun','blue',130,236,220,{ recoil: .35 },{ by: [5,8], ms: 3300, from: 900 }), who('whisk','blue',310,150,160,{ angle: 14 },{ by: [9,6], ms: 2300 })]
  },
  // Six of them are right there. Whisk is looking for them, and Maren has half of the trick already.
  'a1-hatchets': () => {
    const see = eyeOf('hatchetfish')!
    const looking = (x: number, y: number, w: number, look: readonly [number, number], a: number, flip: boolean) => {
      const r = w*.086
      return at(x,y,at(see.x*w*(flip ? -1 : 1),see.y*w*.8,oval(0,0,r*1.22,r*1.22,line()) + oval(0,0,r,r,'#e4dc62') + oval(look[0]*r*.34,look[1]*r*.34,r*.64,r*.64,p.pupil) + oval(look[0]*r*.34-r*.24,look[1]*r*.34-r*.26,r*.22,r*.2,p.foam)),a)
    }
    // One that has put its light out against the light: an eye, and the least edge of a fish, which comes and goes.
    let nth = 0
    const gone = (x: number, y: number, w: number, look: readonly [number, number], a = 0, flip = false, seen = .2): readonly Piece[] => {
      const i = nth++, floats: Way = { ms: 4100+510*i, from: 1300*i, back: true, ease: 'ease-in-out', steps: [{ x: -9, y: -4 },{ x: 9, y: 5 }] }
      // The hunt is on, and they are off, each with his nose before him.
      const off = goes(flip ? -1500 : 1500,-90+60*(i%4),520,130+45*i)
      return [does([whole(faint(shade('hatchetfish','blue',x,y,w,p.foam,{ flip, angle: a }),seen) + faint(shade('hatchetfish','blue',x,y,w-14,'#b9dc74',{ flip, angle: a }),seen*1.6),near(x,y,.7*w),floats,pulses(.12,3700+640*i,2100*i)), whole(looking(x,y,w,look,a,flip),near(x,y,.6*w),floats)],{ 2: { ...off, ease: 'cubic-bezier(.5,0,.8,.6)' } })]
    }
    // Maren, and the one that is slow to go: there below, and nearly gone above.
    const going = octopus('blue',900,745,430,{ arms: { 4: { to: [[985,690],[1040,600],[1090,560],[1120,580]] } } }) + actor('hatchetfish','blue',1215,700,300,{ flip: true, angle: 6 })
    const tries: Way = { ms: 5300, back: true, ease: 'ease-in-out', about: [980,880], steps: [{ tall: .995 },{ tall: 1.01, y: -4 }] }
    return [...open('blue',{ pool: [760,330,900,470], far: ['fight',.24], foot: .75, shine: .9 }), whole(glow(720,60,960,440,p.foam,.8)),
      ...gone(1130,215,400,[-.8,.5],4,true), ...gone(290,215,380,[.9,.4],-6), ...gone(120,560,230,[.8,-.6],-4,false,.16), ...gone(700,120,190,[.1,.9],0,false,.16),
      who('bosun','blue',320,690,430,{ strike: .8 },{ by: [5,6], ms: 3900 }), ...gone(620,700,200,[-1,.1],-6,true), who('whisk','blue',700,395,330,{ recoil: .4 },{ by: [10,8], ms: 2700 }),
      ...becomes([whole(faint(again(going,'faint'),.27),[620,500,800,480],tries),
      whole(define('going',going) + '<linearGradient id="half" gradientUnits="userSpaceOnUse" x1="0" y1="450" x2="0" y2="960"><stop offset=".3" stop-color="#000"/><stop offset=".62" stop-color="#fff"/></linearGradient>' +
        `<mask id="fading" maskUnits="userSpaceOnUse" x="0" y="0" width="1960" height="1000"><path d="M0 0H1960V1000H0Z" fill="url(#half)"/></mask><g mask="url(#fading)">${use('going',0,0)}</g>`,[620,500,800,480],tries,pulses(.35,4700)),
      whole(looking(1215,700,300,[-.8,-.5],6,true),near(1215,700,170),tries), whole(glow(1200,790,150,70,p.core,.9),[1040,710,320,160],pulses(.2,4700))],[980,880],{
        // It is out: what is left of her is an edge and two eyes. Or she is there all at once, and has it.
        0: [whole(faint(again(going,'faded'),.2),[620,500,800,480],tries), whole(looking(1215,700,300,[-.8,-.5],6,true),near(1215,700,170),tries), whole(define('hers',octopus('blue',900,745,430)) + '<clipPath id="eyes"><circle cx="944" cy="697" r="32"/><ellipse cx="989" cy="680" rx="21" ry="25"/></clipPath><g clip-path="url(#eyes)"><use href="#hers"/></g>',[840,620,240,170],tries)],
        2: [whole(actor('hatchetfish','blue',1215,690,300,{ flip: true, angle: -14 }),near(1215,690,190)), her('blue',935,735,430,{ arms: { 4: { to: [[1020,690],[1110,590],[1200,560],[1290,620],[1280,720],[1190,740]], front: true }, 5: { to: [[1030,780],[1120,810],[1220,800],[1262,740]], front: true } } })] })]
  },
  // Bosun looks into the hold, and the hold looks at Bosun. Whisk has found the other end of it.
  'a1-boat': () => {
    const hull = 'M-500 -150Q-20 -20 560 -236Q548 -40 380 96Q180 210 -110 206Q-330 200 -440 110Q-496 20 -500 -150Z'
    const plank = (d: string) => stroke(d,'#4e3228',7,.8)
    const hole = 'M-150 -20L-96 -70L-30 -52L20 -84L88 -60L150 -66L176 4L150 62L170 112L96 140L30 128L-30 156L-104 132L-160 118L-142 60L-178 26Z'
    const mussel = (x: number, y: number, a: number, k: number) => at(x,y,shape('M0 -34C22 -20 24 14 8 34Q-6 40 -14 24C-24 0 -18 -24 0 -34Z',coat('#3d3f6b','#8fa3d8'),4) + stroke('M-6 -16C-12 0 -10 14 -4 24','#a9b8e6',3,.7),a,k)
    const eel = '#6f6a45'
    const boat = stroke('M150 -120L250 -470',p.ink,44) + stroke('M150 -120L250 -470','#8a6146',32) + stroke('M250 -462Q120 -330 -300 -128M250 -462Q420 -340 520 -240',p.ink,9) + stroke('M250 -462Q120 -330 -300 -128M250 -462Q420 -340 520 -240','#d9cda4',4) +
      path('M236 -420Q330 -330 306 -210Q270 -240 250 -200Q226 -240 190 -190Q204 -320 236 -420Z',p.cream,p.ink,fine).replace('/>',' opacity=".85"/>') +
      `<clipPath id="hull"><path d="${hull}"/></clipPath>` + shape(hull,coat('#9a6a48','#c99a6a'),8) +
      `<g clip-path="url(#hull)">${plank('M-500 -80Q-20 50 570 -170M-490 -10Q-20 118 560 -96M-470 60Q-20 180 520 -16M-420 130Q-60 226 460 70')}${stroke('M-300 -120l-8 70M-60 -58l0 72M330 -140l14 66M-380 -20l-6 66M250 56l8 60M420 -100l8 60','#4e3228',6,.7)}</g>` +
      stroke('M-508 -150Q-20 -14 566 -238',p.ink,40) + stroke('M-508 -150Q-20 -14 566 -238','#b98556',28) + stroke('M-490 -152Q-20 -20 550 -238','#e8c08a',7) +
      path(hole,'#1a0f1c',p.ink,8) + `<clipPath id="hold"><path d="${hole}"/></clipPath><g clip-path="url(#hold)">` +
      stroke('M-190 130C-60 60 60 150 190 60',eel,66,.4) + stroke('M-160 40C-90 -20 -30 60 30 10S130 -40 190 0',eel,58,.55) + glow(84,96,60,44,'#ffd86a',.9) + '</g>' +
      path('M84 66L94 88L118 96L94 104L84 128L74 104L50 96L74 88Z','#fff3b8') +
      [[-56,34],[8,28]].map(([x,y]) => glow(x!,y!,48,48,'#e9f07a',.7) + oval(x!,y!,21,21,'#e9f07a') + path(`M${x} ${y!-16}Q${x!+9} ${y} ${x} ${y!+16}Q${x!-9} ${y} ${x} ${y!-16}Z`,p.pupil) + oval(x!-7,y!-8,4,4,p.foam)).join('') +
      path('M-86 78Q-24 112 44 72L34 88L22 80L12 94L0 86L-12 98L-24 90L-38 98L-50 88L-64 92L-70 80Z',p.foam) +
      [[-446,-40,10,1.2],[-404,-88,-20,1],[-424,40,30,1.3],[-376,-20,0,1.1],[-352,70,-14,1.2],[-384,122,16,1],[-300,130,-30,1.1],[-316,10,24,.9],[-250,164,10,1]].map(m => mussel(...m as [number,number,number,number])).join('') +
      shape(band([[-250,-60],[-262,10],[-236,60],[-250,130]],13,3),'#5d8f3f',4) + shape(band([[-190,-46],[-176,20],[-200,70]],12,3),'#76a845',4) + shape(band([[470,-170],[486,-100],[462,-50],[478,0]],13,3),'#5d8f3f',4)
    const moored = (art: string) => `<g transform="translate(22 60) scale(.93)">${art}</g>`, X = (x: number) => round(22+.93*x), Y = (y: number) => round(60+.93*y)
    // Where a thing of the boat's own is on the page: it leans by 7 degrees.
    const aboard = (art: string) => moored(at(810,640,art,-7,.98))
    return [...open('blue',{ pool: [800,430,820,440], far: ['fight',.42], foot: .85, top: .15, shine: .62 }), whole(ledge('blue',[[-20,760],[420,790],[860,800],[1300,770],[1990,800]]) + oval(790,852,560,46,p.ink,.45)),
      whole(aboard(boat) + moored(shape(ring(1216,520,52,56),'#b98556',8) + oval(1216,520,38,42,'#1a0f1c'))),
      whole(aboard(glow(84,96,60,44,'#ffd86a',1) + path('M84 66L94 88L118 96L94 104L84 128L74 104L50 96L74 88Z','#fff3b8')),near(862,733,100),pulses(.1,2300)),
      // It has all the time there is, and shuts its eyes over it now and then.
      { ...whole(aboard([[-56,34],[8,28]].map(([x,y]) => oval(x!,y!,23,23,'#4d4a30') + stroke(`M${x!-19} ${y!+3}Q${x} ${y!+15} ${x!+19} ${y!+3}`,'#1a0f1c',5)).join('')),[680,630,160,110],{ ms: 6700, from: 2900, steps: [{ seen: 0 },{ at: .93, seen: 0 },{ at: .935, seen: 1 },{ at: .972, seen: 1 },{ at: .978, seen: 0 },{ seen: 0 }] }), only: true },
      whole(moored('<clipPath id="port"><path d="M1216 478a38 42 0 0 0 0 84L1170 620V900H1700V200H1216Z"/></clipPath><g clip-path="url(#port)">' + shape(band([[1190,520],[1280,512],[1362,560],[1392,660],[1352,752],[1270,770],[1222,716],[1252,664],[1290,684]],36,4),coat(eel,'#d8cf9a'),fine) + '</g>' + stroke('M1262 494Q1356 520 1380 610','#b5ad78',7,.8)),[1090,470,270,360],
        { ms: 3100, from: 800, back: true, ease: 'ease-in-out', about: [X(1222),Y(522)], steps: [{ turn: -1.6 },{ at: .4, turn: .4 },{ turn: 2.2 }] }),
      ...rising((x,y,k) => bubbles([x,y,k]),[[X(812),Y(520),9],[X(850),Y(500),6]],{ up: 380, ms: 8700 }).map(piece => ({ ...piece, only: true as const })),
      who('bosun','blue',X(560),Y(430),.93*330,{ angle: 24 },{ by: [3,6], ms: 3700 }), who('whisk','blue',X(1140),Y(330),.93*240,{ recoil: 1 },{ by: [8,9], ms: 2500 }),
      her('blue',215,560,400,{ arms: { 4: { to: [[290,500],[356,506],[400,556],[384,596]] }, 5: { to: [[300,640],[360,690],[420,690],[436,650]] } } }), whole(food(388,574,20) + food(210,868,26) + food(300,890,20) + food(140,880,18),[100,540,340,380])]
  },
  // The pack goes over, looking. Maren has nothing under her at all.
  'a1-swarm': () => {
    const swarm = [[470,700,.9,-60],[560,770,1.1,-96],[660,820,1.15,-80],[770,830,1.2,-104],[880,790,1.1,-70],[960,720,.95,-110],[620,690,.95,-90],[830,700,.95,-84],[720,730,1.1,-92]] as const
    const dart = define('dart',again(actor('pack_squid','blue',0,0,300),'dart') + path('M-70 -28Q-58 0 -72 28L-56 26Q-42 0 -54 -30ZM-34 -26Q-22 0 -36 26L-20 24Q-6 0 -18 -26Z',p.red))
    const pack = trail([[1990,60],[1500,150],[980,70],[420,130],[-60,40]],17).map((s,i) => faint(use('dart',s.x,s.y+(i%3-1)*46,.42+.1*(i%3),s.angle-180,true),.75))
    // Each lot shoots on a little and is carried back, never two lots at once.
    const shoots = (ms: number, from: number, far: number): Way => ({ ms, from, ease: 'ease-in-out', steps: [{},{ at: .3, x: .2*far },{ at: .42, x: -.8*far, y: 5 },{ at: .6, x: -far, y: 7 },{}] })
    // Once round her and on.
    const round9 = (x: number, y: number, i: number): Deed => {
      const [u,v] = [x-700,1.5*(y-640)], a = Math.atan2(v,u), far = Math.hypot(u,v)+60, on = (t: number) => ({ at: t, x: round(700+far*Math.cos(a-t*5.2)-x), y: round(640+far*sin(a-t*5.2)/1.5-y), turn: round(-t*40) })
      return { at: 12*i, ms: 860, ease: 'linear', about: [x,y], steps: [{},...[.14,.28,.42,.56,.7,.84,1].map(on)] }
    }
    return [...open('blue',{ pool: [700,700,700,330], far: ['fight',.26], foot: 1, top: .8, shine: .5 },.08), does([whole(glow(700,700,560,330,sea,.85),[140,370,1120,630],pulses(.6,3700))],{ 0: fades(.16,260,60) }),
      ...[0,1,2,3].map(i => does([whole(dart+pack.filter((_,k) => k%4 === i).join(''),[-140,-60,2260,380],shoots(4300+610*i,1500*i,46))],{ 0: goes(-620-90*i,20,700,190+40*i) })),
      // They look, and go by; or they are off, and she with those they were after.
      does([alive(stand('pack_squid','blue',1140,250,640,{ flip: true, angle: -16 }),{ ms: 5300, ways: [shoots(7900,5200,34)] })],{ 0: { ...goes(-1700,-150,640,300), ease: 'cubic-bezier(.5,0,.7,1)' } }),
      ...swarm.map(([x,y,k,a],i) => does([whole(glimmer+swim('glimmer',x,y,k,a),near(x,y,140),{ ms: 2300+290*(i*4%9), from: 700*i, back: true, ease: 'ease-in-out', about: [x,y], steps: [{ y: -5, turn: -3 },{ y: 6, turn: 4 }] },pulses(.72,1900+330*i,400*i))],{ 0: goes(.75*(700-x),600-y,300,14*i,{ size: .55 },[x,y]), 2: round9(x,y,i) })),
      does([her('blue',700,560,640,{ arms: { 0: { to: [[560,560],[430,600],[380,720],[420,840],[480,850]] }, 4: { to: [[850,560],[990,590],[1050,700],[1020,830],[950,850]] } } })],{ 0: { at: 120, ms: 380, about: [700,790], steps: [{},{ at: .5, tall: .9 },{ tall: .94 }] },
        2: { ms: 820, about: [700,700], steps: [{},{ at: .15, tall: .93, y: 10 },{ at: .5, y: -90, turn: -5, tall: 1.05 },{ at: .8, y: -40, turn: 3 },{ y: -24 }] } }),
      whole(glimmer+use('glimmer',236,428,.8,-8),near(236,428,110),{ ms: 2700, back: true, ease: 'ease-in-out', steps: [{ x: -4, y: -7 },{ x: 5, y: 8 }] }), who('bosun','blue',210,560,360,{ angle: -4 },{ by: [3,5], ms: 3700 }), who('whisk','blue',1200,700,230,{ flip: true, recoil: .5 },{ by: [9,7], ms: 2300 })]
  },
}
