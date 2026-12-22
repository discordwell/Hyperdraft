import { eyeOf } from '../profile.ts'
import { actor, at, band, coat, define, faint, fine, food, glow, lamp, ledge, line, lit, octopus, oval, p, path, ring, round, sequence, shade, shape, sin, stroke, swim, trail, use, water, type Picture } from './kit.ts'

/** A small lanternfish as the school shows it: a dark back over a lit side, and its light round it. */
const spark = define('spark',glow(0,6,74,46,p.glow,.75) + path('M-34 0L-52 -15L-46 0L-52 15ZM-36 0Q-10 -21 22 -13Q38 -8 42 1Q32 15 6 15Q-18 13 -36 0Z','#24524a',p.ink,3) +
  path('M-28 4Q6 18 39 3Q28 15 6 15Q-14 13 -28 4Z',p.glow) + oval(24,-3,8,8,p.foam) + oval(26,-3,5,5,p.pupil) + stroke('M-24 4h0M-12 9h0M1 10h0M14 9h0',p.foam,8))

/** A stoppered bottle with a light in it, as Maren carries one. */
const bottle = lamp(0,20,26) + path('M-14 -34H14V-14Q34 -4 34 16V44Q34 56 22 56H-22Q-34 56 -34 44V16Q-34 -4 -14 -14Z',p.glass+'99',p.ink,5) + oval(0,24,17,17,p.foam) + path('M-13 -50H13V-34H-13Z','#9b927d',p.ink,5) + stroke('M-23 14V38',p.foam,6,.9)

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
    let far = '', near = '', shine = ''
    for (const s of trail(line,30)) shine += glow(s.x,s.y,130+90*s.t,110+80*s.t,p.light,.5)
    for (const [i,s] of school.entries()) {
      const wide = 26+96*Math.min(1,4*(1-s.t)), out = (r()+r()-1)*wide
      const k = .26+.62*s.t+.2*r()*s.t
      const one = swim('spark',s.x-sin(s.turn)*out,s.y+Math.cos(s.turn)*out,k,s.angle+(r()-.5)*18,Math.min(1,.4+.9*s.t))
      if (i%3) far += one
      else near += one
    }
    let up = ''
    for (const s of trail([[1110,115],[1500,40],[1800,90],[2100,-20]],44)) up += swim('spark',s.x,s.y+(r()-.5)*130,.42-.2*s.t+.1*r(),s.angle+(r()-.5)*20,.8-.3*s.t)
    return lit(water('blue',{ pool: [760,520,560,330], far: ['fight',.24], foot: 1, top: .95, shine: .34 }) + shine + spark + up + far + near +
      actor('bosun','blue',330,545,390,{ angle: 2 }) + glow(286,586,150,80,p.glow,.95) + faint(use('spark',266,582,1.15,6),.8) +
      path('M516 553L574 524L562 556L584 588Z','#24524a',p.ink,5) + stroke('M527 554h0M541 553h0',p.foam,10) +
      at(948,356,bottle,8,1.05) + octopus('blue',790,610,430,{ arms: { 4: { to: [[905,590],[965,520],[940,450],[905,415],[915,378],[960,372],[990,392]] } } }) +
      actor('whisk','blue',1170,700,250,{ recoil: .8, flip: true }))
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
    const one = (x: number, y: number, k: number, a: number, id = 'captive') => swim(id,x,y,k,a)
    const boot = at(890,690,shape('M-60 -110L46 -120L50 20Q120 26 150 70Q152 104 120 108L-54 104Q-74 20 -60 -110Z',coat('#8a5a3c','#c99a6a'),fine) + path('M-58 84L-54 106L122 108Q150 104 150 82Z','#4a3040') + stroke('M46 -60L12 -52M48 -30L14 -22M50 0L18 6',p.cream,8) + path('M-66 -112L50 -124L52 -98L-62 -86Z','#a87452',p.ink,fine),-20,1.05)
    const outside = [[1180,290,1.15,-24],[1205,575,1.15,14],[716,640,1.1,160]] as const
    return lit(water('blue',{ pool: [820,430,760,430], far: ['fight',.3], foot: .9, top: .2, shine: .62 }) + captive + glow(960,470,600,430,p.core,.4) +
      one(820,270,.95,190) + one(990,250,1,-14) + one(1040,400,1.05,172) + one(880,420,1.1,24) + one(1070,690,1,-16) + one(1000,570,1.15,184) + one(1150,440,1,20) + boot + actor('squat_lobster','blue',1070,790,200,{ angle: -14 }) +
      outside.map(([x,y,k,a]) => one(x,y,k,a)).join('') + path(mesh,'none',p.ink,8).replace('/>',' opacity=".45" transform="translate(3 5)"/>') + stroke(mesh,'#f3edd2',5) + outside.map(([x,y,k,a]) => one(x,y,k,a,'poking')).join('') +
      stroke('M536 330q-40 10 -44 44t-34 26M560 610q-44 -6 -60 -40M620 650q-30 40 -14 70','#f3edd2',5) +
      one(560,470,1.25,186,'loose') + stroke('M700 420L742 400M716 470H764M700 520L740 544',p.foam,8,.9) +
      octopus('blue',250,560,440,{ arms: { 4: { to: [[340,500],[420,380],[500,330],[528,350]] }, 5: { to: [[370,660],[470,800],[610,850],[700,830],[716,780],[680,760]] } } }) +
      at(536,352,path('M-20 26Q-34 -34 6 -58Q40 -24 24 26Q2 40 -20 26Z',coat('#f3e3d0','#d99ac0'),p.ink,5) + stroke('M-8 22L4 -44M8 22L6 -44','#b87a98',4),38) +
      stroke(rope,p.ink,26) + stroke(rope,'#d9cda4',16) + [.04,.2,.36,.52,.68,.84,.98].map(u => { const [x,y] = net(u,0); return shape(`M${round(x)-34} ${round(y)}a34 24 0 1 0 68 0a34 24 0 1 0 -68 0Z`,coat('#e08a4a','#ffd8a0'),fine) }).join('') +
      food(690,790,30) + actor('bosun','blue',130,236,220,{ recoil: .35 }) + actor('whisk','blue',310,150,160,{ angle: 14 }))
  },
  // Six of them are right there. Whisk is looking for them, and Maren has half of the trick already.
  'a1-hatchets': () => {
    const see = eyeOf('hatchetfish')!
    const looking = (x: number, y: number, w: number, look: readonly [number, number], a: number, flip: boolean) => {
      const r = w*.086
      return at(x,y,at(see.x*w*(flip ? -1 : 1),see.y*w*.8,oval(0,0,r*1.22,r*1.22,line()) + oval(0,0,r,r,'#e4dc62') + oval(look[0]*r*.34,look[1]*r*.34,r*.64,r*.64,p.pupil) + oval(look[0]*r*.34-r*.24,look[1]*r*.34-r*.26,r*.22,r*.2,p.foam)),a)
    }
    // One that has put its light out against the light: an eye, and the least edge of a fish.
    const gone = (x: number, y: number, w: number, look: readonly [number, number], a = 0, flip = false, seen = .2) => {
      return faint(shade('hatchetfish','blue',x,y,w,p.foam,{ flip, angle: a }),seen) + faint(shade('hatchetfish','blue',x,y,w-14,'#b9dc74',{ flip, angle: a }),seen*1.6) +
        looking(x,y,w,look,a,flip)
    }
    const maren = octopus('blue',900,745,430,{ arms: { 4: { to: [[985,690],[1040,600],[1090,560],[1120,580]] } } })
    const slow = actor('hatchetfish','blue',1215,700,300,{ flip: true, angle: 6 })
    return lit(water('blue',{ pool: [760,330,900,470], far: ['fight',.24], foot: .75, shine: .9 }) + glow(720,60,960,440,p.foam,.8) +
      gone(1130,215,400,[-.8,.5],4,true) + gone(290,215,380,[.9,.4],-6) + gone(120,560,230,[.8,-.6],-4,false,.16) + gone(700,120,190,[.1,.9],0,false,.16) +
      actor('bosun','blue',320,690,430,{ strike: .8 }) + gone(620,700,200,[-1,.1],-6,true) + actor('whisk','blue',700,395,330,{ recoil: .4 }) +
      '<linearGradient id="half" x2="0" y2="1"><stop offset=".3" stop-color="#000"/><stop offset=".62" stop-color="#fff"/></linearGradient><mask id="fading" maskUnits="objectBoundingBox"><path d="M0 0H1960V1000H0Z" fill="url(#half)"/></mask>'.replace('id="half"','id="half" gradientUnits="userSpaceOnUse" y1="450" ').replace('x2="0" y2="1"','x1="0" x2="0" y2="960"') +
      faint(maren,.24) + `<g mask="url(#fading)">${maren.replaceAll('id="maren','id="half-maren').replaceAll('#maren','#half-maren').replaceAll('"smaren','"shalf-maren').replaceAll('#smaren','#shalf-maren')}</g>` +
      faint(slow,.3) + `<g mask="url(#fading)">${slow}</g>` + looking(1215,700,300,[-.8,-.5],6,true) + glow(1200,790,150,70,p.core,.9))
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
    return lit(water('blue',{ pool: [800,430,820,440], far: ['fight',.42], foot: .85, top: .15, shine: .62 }) +
      ledge('blue',[[-20,760],[420,790],[860,800],[1300,770],[1990,800]]) + oval(790,852,560,46,p.ink,.45) +
      '<g transform="translate(22 60) scale(.93)">' + at(810,640,boat,-7,.98) + shape(ring(1216,520,52,56),'#b98556',8) + oval(1216,520,38,42,'#1a0f1c') +
      '<clipPath id="port"><path d="M1216 478a38 42 0 0 0 0 84L1170 620V900H1700V200H1216Z"/></clipPath><g clip-path="url(#port)">' + shape(band([[1190,520],[1280,512],[1362,560],[1392,660],[1352,752],[1270,770],[1222,716],[1252,664],[1290,684]],36,4),coat(eel,'#d8cf9a'),fine) + '</g>' + stroke('M1262 494Q1356 520 1380 610','#b5ad78',7,.8) +
      actor('bosun','blue',560,430,330,{ angle: 24 }) + actor('whisk','blue',1140,330,240,{ recoil: 1 }) + '</g>' +
      octopus('blue',215,560,400,{ arms: { 4: { to: [[290,500],[356,506],[400,556],[384,596]] }, 5: { to: [[300,640],[360,690],[420,690],[436,650]] } } }) + food(388,574,20) + food(210,868,26) + food(300,890,20) + food(140,880,18))
  },
  // The pack goes over, looking. Maren has nothing under her at all.
  'a1-swarm': () => {
    const hid = ([[470,700,.9,-60],[560,770,1.1,-96],[660,820,1.15,-80],[770,830,1.2,-104],[880,790,1.1,-70],[960,720,.95,-110],[620,690,.95,-90],[830,700,.95,-84],[720,730,1.1,-92]] as const).map(([x,y,k,a]) => swim('glimmer',x,y,k,a)).join('')
    const pack = trail([[1990,60],[1500,150],[980,70],[420,130],[-60,40]],17).map((s,i) => faint(use('dart',s.x,s.y+(i%3-1)*46,.42+.1*(i%3),s.angle-180,true),.75)).join('')
    return lit(water('blue',{ pool: [700,700,700,330], far: ['fight',.26], foot: 1, top: .8, shine: .5 }) + glow(700,700,560,330,sea,.85) + glimmer +
      define('dart',actor('pack_squid','blue',0,0,300) + path('M-70 -28Q-58 0 -72 28L-56 26Q-42 0 -54 -30ZM-34 -26Q-22 0 -36 26L-20 24Q-6 0 -18 -26Z',p.red)) + pack + actor('pack_squid','blue',1140,250,640,{ flip: true, angle: -16 }) +
      hid + octopus('blue',700,560,640,{ arms: { 0: { to: [[560,560],[430,600],[380,720],[420,840],[480,850]] }, 4: { to: [[850,560],[990,590],[1050,700],[1020,830],[950,850]] } } }) +
      use('glimmer',236,428,.8,-8) + actor('bosun','blue',210,560,360,{ angle: -4 }) + actor('whisk','blue',1200,700,230,{ flip: true, recoil: .5 }))
  },
}
