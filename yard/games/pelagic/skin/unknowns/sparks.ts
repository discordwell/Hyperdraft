import type { Deed, Way } from '../alive.ts'
import { actor, alight, at, blob, coat, cos, define, faint, fine, food, glow, ledge, line, octopus, oval, p, path, PI, ring, round, sequence, shade, shape, sin, stroke, trail, use, type Picture } from './kit.ts'
import { becomes, breathes, comes, does, fades, falls, goes, gulps, had, her, hers, hung, lights, lots, near, open, pulses, who, whole } from './living.ts'

/** Three flakes of what falls: loose, soft and none of them round. */
const flakes = define('fleck',path('M-20 2Q-16 -14 -4 -10Q4 -20 14 -10Q24 -2 14 8Q6 18 -6 12Q-18 14 -20 2Z',p.pearl) + oval(-3,-3,7,5,p.foam)) +
  define('tuft',path('M-14 0Q-10 -12 2 -8Q16 -10 14 2Q12 12 0 9Q-12 10 -14 0Z','#cfc3dc') + oval(0,-2,5,3,p.foam)) + define('crumb',path('M-10 0L-2 -7L8 -3L6 6L-5 7Z','#b7a9c8'))
const flake = ['fleck','tuft','crumb']
/** Snow lying heaped: a soft white back, lilac underneath. */
const heap = (d: string) => path(d,coat('#e4daee','#a693c4'),line(),fine)

const rainbow = ['#ff7a8a','#ffb05a','#ffe45a','#a9ec5a','#5fe6c0','#6fc0ff','#b79bff']

export const sparks: Readonly<Record<string,Picture>> = {
  // It comes down in one thick fall, and Agnes has turned herself inside out to catch it.
  'a2-snow': () => {
    const r = sequence(31)
    const falling = (points: readonly (readonly [number, number])[], n: number, wide: number, narrow: number, k: number, a = 1) => trail(points,n).map((s,i) =>
      use(flake[i%3]!,s.x+(r()+r()-1)*(wide+(narrow-wide)*s.t),s.y+(r()-.5)*40,k*(.45+.8*r()),r()*360,false,a))
    const loose: string[] = [], red: string[] = []
    for (let i=0; i<110; i++) loose.push(use(flake[i%3]!,r()*1960,r()*960,.25+.5*r(),r()*360,false,.75))
    // They look like more snow, and nobody remarks on them.
    for (let i=0; i<11; i++) red.push(oval(880+(r()-.5)*190,40+i*31,5,5,'#d6455a'))
    // On a head it lies as still as she and Bosun let it.
    const [bosun, agnes] = [{ by: [2,4], ms: 4300 }, { by: [3,5], ms: 5100, turn: .5 }] as const
    return [...open('sparks',{ pool: [760,420,820,520], far: ['passage',.8], foot: .8, top: .3, shine: .6, light: '#cbb9ee' }),
      whole(shade('loosejaw','sparks',1290,880,400,'#140c26',{ flip: true, angle: 8 }),near(1290,880,260)), whole(glow(1190,872,130,90,'#ff4a5c',.95) + oval(1190,872,15,11,'#ffd0c8'),[1050,770,280,200],{ ms: 9700, from: 3000, steps: [{},{ at: .74 },{ at: .755, seen: .08 },{ at: .9, seen: .08 },{ at: .915 },{}] }),
      ...lots(flakes,falling([[1560,-60],[1400,180],[1290,420],[1240,640],[1210,820]],110,120,46,.9,.7),3,falls(190,8300,3,-70),[1000,-200,800,1260]),
      ...lots(flakes,loose,3,falls(170,14900,3)), ...lots(flakes,falling([[850,-60],[900,140],[876,330]],110,130,88,1.25),4,falls(170,5300,4),[640,-220,480,760]), whole(ledge('sparks',[[-20,770],[300,800],[640,860],[960,930],[1180,1010]])),
      does([whole(heap('M676 420Q690 336 770 330Q810 260 880 274Q950 262 984 326Q1066 330 1076 420Q880 500 676 420Z'),[650,240,450,260],hung(872,560,agnes)), whole(actor('agnes','sparks',872,560,500,{ angle: -94, coil: .8 }),near(872,560,330),hung(872,560,agnes),breathes(872,760,5100,.014))],{ 0: { ms: 420, about: [872,800], steps: [{},{ at: .5, turn: -13 },{ turn: -9 }] }, 2: { ms: 460, about: [872,800], steps: [{},{ at: .3, turn: 3, tall: .96 },{ at: .6, turn: -5, tall: 1.02 },{ turn: -3 }] } }),
      ...lots(flakes,falling([[870,300],[880,380],[870,420]],26,170,190,1.1),2,falls(70,4700,2),[640,200,480,330]), ...lots(flakes,falling([[1062,430],[1108,520],[1130,700],[1160,900]],20,20,60,1),2,falls(150,5900,2),[960,300,330,780]), ...lots('',red,2,falls(170,5300,2),[760,-120,240,620]),
      whole(heap('M-30 850Q-10 762 90 780Q150 742 240 786Q330 764 390 822Q480 808 540 872Q640 868 690 930Q300 1000 -30 940Z'),[-40,730,750,270]),
      does([her('sparks',500,640,390,{ arms: { 4: { to: [[570,590],[624,520],[640,440],[610,410]] }, 5: { to: [[570,650],[640,620],[690,560],[684,500],[660,490]] } } }), does([whole(heap('M560 440Q556 380 610 372Q640 336 690 362Q738 372 728 430Q700 476 640 474Q580 480 560 440Z'),[540,330,210,170],hers(500,640,390))],{ 2: { at: 380, ms: 300, about: [640,470], ease: 'ease-out', steps: [{},{ at: .6, size: 1.5 },{ size: 1.38 }] } })],{ 0: gulps([500,780],380) }),
      // She tips it, and it comes down to who is under it: into her mouth, or onto what she holds.
      ...[[742,352,90],[700,400,140],[790,330,170],[724,376,230]].map(([x,y,t],i) => comes([whole(at(x!,y!,use(flake[i%2]!,0,0,2.6-.4*(i%3),70*i)),near(x!,y!,70))],{ 0: had(x!,y!,[566,690],270,t,20) })),
      ...[[980,90,40],[330,60,90],[860,120,130],[470,70,180],[1010,250,220],[720,40,250]].map(([x,y,t],i) => comes([whole(at(x!,y!,use(flake[i%2]!,0,0,2.2-.3*(i%3),50*i)),near(x!,y!,60))],{ 2: had(x!,y!,[640,400],360,t) })),
      who('bosun','sparks',200,680,360,{},bosun), whole(heap('M96 612Q104 566 160 566Q196 530 250 556Q310 566 316 626Q250 600 200 602Q140 598 96 612Z'),[80,530,250,110],hung(200,680,bosun)), who('whisk','sparks',360,300,230,{ recoil: 1 },{ by: [6,8], ms: 2700 }),
      ...lots(flakes,falling([[430,120],[440,170],[436,214]],7,20,14,1.2),2,falls(90,4300,2),[380,40,110,260])]
  },
  // A lamp of every colour as big as a house. Whoever comes near it is striped too.
  'a2-rainbows': () => {
    const A = 440, B = 300
    // Each comb takes the colour of the one before it, and so they run along her.
    const combs = ['','','']
    let light = ''
    for (let row=0; row<7; row++) {
      const bend = sin((row-3)/3.35*PI/2)
      const spine = trail(Array.from({ length: 9 },(_,i) => { const v = PI*(i/8-.5)*.94; return [A*sin(v),bend*B*cos(v)] as const }),30)
      for (const [i,s] of spine.entries()) {
        const fat = cos(PI*(s.t-.5)*.9), hue = rainbow[Math.floor((i*.62+row*2.3)%7)]!
        for (const run of [0,1,2]) combs[run] += `<path d="M${round(s.x)} ${round(s.y-(26*fat+5)*(1-.6*Math.abs(bend)))}q${round(5+8*fat)} ${round((26*fat+5)*(1-.6*Math.abs(bend)))} 0 ${round((52*fat+10)*(1-.6*Math.abs(bend)))}" stroke="${rainbow[Math.floor((i*.62+row*2.3+(3-run)*7/3)%7)]!}" stroke-width="${round(6+8*fat)}"/>`
        if (i%4 === 2) light += glow(s.x,s.y,96*fat+30,70*fat+24,hue,.55)
      }
    }
    const combed = (run: 0 | 1 | 2) => `<g fill="none" stroke-linecap="round">${combs[run]}</g>`
    const jelly = '<radialGradient id="jelly" cx=".42" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".5" stop-color="#c9f2ee" stop-opacity=".22"/><stop offset="1" stop-color="#e6c9ff" stop-opacity=".6"/></radialGradient>' +
      path(`M${-A-8} -40C${-A} ${-B*1.25} ${A*.7} ${-B*1.32} ${A} -34Q${A+30} 0 ${A} 34C${A*.7} ${B*1.32} ${-A} ${B*1.25} ${-A-8} 40Q${-A+60} 0 ${-A-8} -40Z`,'url(#jelly)',p.foam,5) +
      stroke(`M${-A+50} 0Q-120 34 140 0T${A-30} 0`,'#fff',26,.2) + light + combed(0) + stroke('M-300 -176Q-140 -272 60 -272',p.foam,15,.85)
    const striped = (id: string, x: number, y: number, w: number, art: string, a: number) => `<linearGradient id="${id}-hue" x1="${x}" y1="${y}" x2="${x+w}" y2="${y+w*.5}" gradientUnits="userSpaceOnUse" spreadMethod="repeat">${[...rainbow,rainbow[0]!].map((c,i) => `<stop offset="${(i/7).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>` +
      `<mask id="${id}-in" maskUnits="userSpaceOnUse" x="0" y="0" width="1960" height="1000">${art}</mask><path d="M0 0H1960V1000H0Z" fill="url(#${id}-hue)" mask="url(#${id}-in)" opacity="${a}"/>`
    const arms = { 4: { to: [[520,660],[570,590],[640,570],[700,600],[716,640]] } } as const
    const pulled = { 4: { to: [[500,650],[560,620],[600,560],[610,500],[590,470]] } } as const
    const whisk = [1180,700,280,{ flip: true, recoil: .5 }] as const
    const drifts: Way = { ms: 7900, from: 2500, back: true, ease: 'ease-in-out', about: [850,380], steps: [{ x: -9, y: -8, turn: -.8 },{ x: 10, y: 10, turn: 1 }] }
    const run = (k: 1 | 2) => ({ ...whole(at(850,380,combed(k),-13),near(850,380,520),drifts,{ ms: 2700, from: 2700-900*k, steps: [{ seen: 1 },{ at: 1/3, seen: 0 },{ at: 2/3, seen: 0 },{ seen: 1 }] }), only: true as const })
    const startled = { by: [6,8], ms: 2500 } as const
    return [...open('sparks',{ pool: [820,440,900,480], far: ['passage',.7], foot: .9, top: .55, shine: .3, light: '#cbb9ee' }),
      ...lots('',rainbow.map((c,i) => glow(840+470*cos(i*2*PI/7),390+360*sin(i*2*PI/7),430,350,c,.42)),2,i => [pulses(.5,3700+1100*i,1900*i)]), does([whole(at(850,380,jelly,-13),near(850,380,560),drifts), run(1), run(2)],{ 0: { at: 60, ms: 620, about: [850,380], steps: [{},{ at: .4, size: 1.05, y: 14 },{ size: 1.02, y: 6 }] },
        1: { at: 170, ms: 520, about: [850,380], steps: [{},{ at: .3, x: 66, y: -34, turn: 5, size: .96 },{ at: .7, x: 30, y: -14, turn: 1 },{ x: 38, y: -18, turn: 2 }] } }),
      who('flashlight_fish','sparks',900,830,150,{ flip: true },{ by: [16,5], ms: 5300 }), who('fry','sparks',1040,900,120,{},{ by: [22,8], ms: 4100, from: 900 }), who('barreleye','sparks',770,910,130,{ angle: -12 },{ by: [5,4], ms: 4700 }),
      who('bosun','sparks',190,430,350,{ recoil: .3 },{ by: [3,6], ms: 3700 }), whole(actor('whisk','sparks',...whisk) + striped('whisk',1040,610,150,shade('whisk','sparks',whisk[0],whisk[1],whisk[2],'#fff',whisk[3]),.5),near(1180,700,200),hung(1180,700,startled)),
      ...becomes([whole(octopus('sparks',410,740,430,{ arms }) + striped('maren',220,540,190,octopus('sparks',410,740,430,{ arms, ink: '#fff' }),.34) + stroke('M716 636L742 566M704 606L716 548M660 574L668 520M690 590L700 530','#f3d6ff',5,.9),[140,480,660,490],hers(410,740,430))],[410,890],{
        // One comb comes away with her arm. Or the colours of it run over all of her.
        1: [whole(octopus('sparks',410,740,430,{ arms: pulled }) + striped('pulled',220,540,190,octopus('sparks',410,740,430,{ arms: pulled, ink: '#fff' }),.34),[140,440,660,530],hers(410,740,430)),
          whole(glow(608,520,110,100,'#c9f2ee',.7) + rainbow.map((c,i) => stroke(`M${590+4*i} ${452+20*i}q22 6 44 -2`,c,15)).join(''),[480,400,260,250],hers(410,740,430))],
        2: [whole(octopus('sparks',410,740,430,{ arms }) + striped('learnt',220,540,190,octopus('sparks',410,740,430,{ arms, ink: '#fff' }),.82),[140,480,660,490],hers(410,740,430),{ ms: 900, from: 0, back: true, ease: 'ease-in-out', steps: [{ seen: 1 },{ seen: .86 }] })] }),
      comes([whole(rainbow.map((c,i) => stroke(ring(410,740,150+26*i,130+22*i),c,9,.8)).join(''),near(410,740,340))],{ 2: { ms: 430, about: [410,740], ease: 'ease-out', steps: [{ size: 1.15, seen: 0 },{ at: .3, size: .95, seen: 1 },{ size: .3, seen: 0 }] } })]
  },
  // The light goes one way and Agnes goes the other.
  'a2-trick': () => {
    const r = sequence(77)
    const burst: string[] = []
    for (let i=0; i<230; i++) {
      const a = r()*2*PI, d = Math.sqrt(r()), k = 3+9*r()*r()
      burst.push(oval(800+390*d*cos(a),390+310*d*sin(a),k,k,i%3 ? p.glow : p.foam,.95))
    }
    const wake = trail([[600,660],[650,610],[690,530],[700,450]],34).map((s,i) => { const k = 3+6*r(); return oval(s.x+(r()-.5)*70,s.y+(r()-.5)*70,k,k,i%5 < 3 ? p.glow : p.foam,.95) })
    const puff = Array.from({ length: 9 },(_,n) => { const k = 4+4*r(); return oval(430+34*cos(n*2.4)*r(),262+30*sin(n*2.4)*r(),k,k,n%2 ? p.glow : p.foam) }).join('')
    // The cloud keeps her shape, her folds and her great eye.
    const cloud = faint(alight('agnes','sparks',790,400,540,'#8fe4c2','#fdfff2',{ flip: true, angle: 8 }),.94)
    const spreads = (ms: number, from: number): Way => ({ ms, from, ease: 'ease-in-out', about: [800,390], steps: [{ size: .93, seen: .1 },{ at: .2, size: .97, seen: 1 },{ at: .7, size: 1.05, seen: .9 },{ size: 1.1, seen: .1 }] })
    return [...open('sparks',{ pool: [820,400,900,520], far: ['passage',.9], foot: .9, top: .45, shine: .4, light: '#a8f0dc' }), whole(glow(800,390,600,480,'#a8f0dc',.95) + glow(800,390,400,320,p.core,.9),[190,-100,1220,980],pulses(.72,3100)),
      whole(cloud,[440,40,720,740],{ ms: 6100, back: true, ease: 'ease-in-out', about: [790,400], steps: [{ size: .985 },{ size: 1.025, y: -5, turn: 1 }] },pulses(.7,4300)), ...lots('',burst,4,i => [spreads(5300+470*i,1400*i)],[340,20,920,740]), ...lots('',wake,3,i => [pulses(.1,1700+430*i,900*i)],[540,380,240,340]),
      // It has bitten light, and bites again.
      does([who('viperfish','sparks',1130,310,600,{ flip: true, strike: 1, angle: 4 },{ by: [15,4], ms: 1900, turn: 1.2 })],{ 2: { ms: 900, about: [1130,310], steps: [{},{ at: .1, x: 34, y: -6 },{ at: .3, x: -190, y: 70, turn: -8 },{ at: .36, x: -170, y: 60, turn: 6 },{ at: .5, x: 20, y: -30, turn: 14 },{ x: 1250, y: -190, turn: 6 }] } }), who('bosun','sparks',170,800,340,{ recoil: .3 },{ by: [3,6], ms: 3900 }), whole(glow(430,262,110,100,'#a8f0dc',.9),near(430,262,125),pulses(.4,2100)),
      // Learnt: there are two of her, and one is light. Watching: whatever comes too near has her arm to deal with.
      comes([whole(alight('maren','sparks',250,470,400,'#8fe4c2','#fdfff2'),near(250,470,300))],{ 0: { at: 40, ms: 400, about: [250,470], ease: 'cubic-bezier(.2,.7,.3,1)', steps: [{ seen: 0 },{ at: .15, seen: .9 },{ x: 330, y: -60, size: 1.06, seen: .85 }] } }),
      ...becomes([her('sparks',250,470,400,{ arms: { 4: { to: [[330,440],[400,400],[436,340],[430,290]] } } })],[250,606],{ 2: [her('sparks',250,470,400,{ arms: { 4: { to: [[350,440],[500,400],[640,410],[760,390],[860,340]], front: true } } })] },190), whole(puff,near(430,262,60),pulses(.3,1300)),
      does([whole(actor('agnes','sparks',560,740,380,{ angle: 14, strike: .4 }),near(560,740,260),hung(560,740,{ by: [12,8], ms: 3300, turn: 1.5 }),{ ms: 1500, back: true, ease: 'ease-in-out', about: [560,740], steps: [{ size: .985 },{ size: 1.015 }] })],{ 1: { ms: 640, about: [560,740], ease: 'linear', steps: [{},{ at: .15, y: 20, turn: 14 },{ at: .5, y: -70, turn: -170 },{ at: .85, y: -10, turn: -350 },{ turn: -360 }] } }),
      comes([whole(glow(560,740,330,280,'#a8f0dc',1) + burst.slice(0,40).map(d => at(560-.6*800,740-.6*390,d,0,.6)).join(''),near(560,740,360))],{ 1: { at: 120, ms: 520, about: [560,740], steps: [{ size: .4, seen: 0 },{ at: .3, size: 1, seen: 1 },{ size: 1.25, seen: 0 }] } }), who('whisk','sparks',560,150,210,{ recoil: 1 },{ by: [8,8], ms: 2300 })]
  },
  // The pack's lights are going away down the canyon, and here is the one they did not wait for.
  'a2-left': () => {
    const r = sequence(12)
    const pack = trail([[960,90],[1120,250],[1290,450],[1480,660],[1760,860]],84).map((s,i) => {
      const x = s.x+(r()-.5)*210*(1-.5*s.t), y = s.y+(r()-.5)*170*(1-.5*s.t), k = .42*(1-s.t)**1.4+.04
      return use('far',x,y,k,38+20*r(),false,.95-.45*s.t) + (i%3 ? '' : glow(x-14*k,y-12*k,70*k+10,70*k+10,p.red,.95) + oval(x-14*k,y-12*k,14*k+2,14*k+2,'#ff9a9a'))
    })
    const small = { by: [1,3], ms: 3100, turn: .7, blinks: 3700 } as const
    return [...open('sparks',{ pool: [580,600,680,430], far: ['passage',.9], foot: 1, top: .75, shine: .62, light: '#ffdcae' }), ...lots(define('far',actor('pack_squid','sparks',0,0,300)),pack,4,falls(96,11900,4,100),[740,-100,1220,1120]),
      whole(ledge('sparks',[[-20,810],[300,790],[700,800],[1060,850],[1210,1010]]) + oval(620,846,540,34,'#1d1536',.5)),
      comes([whole(glow(640,600,520,400,'#ffcf8a',.9),[100,180,1080,840])],{ 2: lights(1,480,60) }), does([her('sparks',330,590,480,{ arms: { 4: { to: [[480,540],[600,470],[730,436],[784,462],[780,514],[730,524]] }, 5: { to: [[430,640],[500,720],[570,730],[600,690]] } } })],{ 2: goes(46,0,420,40,{ turn: 3 },[330,750]) }), does([whole(food(604,664,30),near(604,664,60),hers(330,590,480))],{ 0: { at: 40, ms: 330, about: [604,664], ease: 'ease-in-out', steps: [{ seen: 1 },{ at: .6, x: 40, y: -80, seen: 1 },{ at: .95, x: 66, y: -30, size: .8, seen: 1 },{ x: 66, y: -30, size: .3, seen: 0 }] } }),
      does([who('kit_deserter','sparks',650,540,560,{ angle: 80 },small)],{ 0: { at: 300, ms: 520, about: [650,800], steps: [{},{ at: .25, tall: .95 },{ at: .55, tall: 1.05, turn: -5 },{ tall: 1.03, turn: -4 }] }, 1: { at: 120, ms: 420, about: [650,800], steps: [{},{ at: .3, turn: 5 },{ turn: 3, tall: .95 }] }, 2: { ms: 420, about: [650,800], steps: [{},{ turn: -3 }] } }), does([who('bosun','sparks',980,650,450,{ flip: true, angle: -3 },{ by: [3,6], ms: 4100 })],{ 2: goes(-84,-14,460,20) }), does([whole(path('M556 300Q560 246 606 252Q640 226 668 262Q706 268 700 312Q660 296 628 304Q590 296 556 300Z',coat('#e4daee','#a693c4'),line(),fine),[540,220,180,110],hung(650,540,small))],{ 0: { at: 380, ms: 430, about: [630,290], ease: 'cubic-bezier(.4,0,.8,.6)', steps: [{ seen: 1 },{ at: .2, y: -16, seen: 1 },{ at: .8, x: -90, y: 220, turn: -50, seen: 1 },{ x: -110, y: 280, turn: -60, seen: 0 }] } }),
      does([whole(shape(blob([[640,744],[690,728],[748,744],[764,800],[730,836],[660,836],[630,796]]),coat('#7a6a9c','#b9a4d8'),fine) + [[690,752],[728,768],[656,776],[700,792]].map(([x,y]) => food(x!,y!,23)).join('') + stroke('M636 776Q700 822 760 780',line(),5,.8),[610,700,180,160])],{ 1: { at: 60, ms: 420, about: [700,780], steps: [{},{ at: .35, x: -60, y: -70, turn: -10 },{ x: -240, y: -64, turn: -4, size: .92 }] } }),
      whole(stroke('M520 430q-26 -12 -24 -40M496 346q-22 -14 -18 -38',p.foam,7,.7),[450,290,90,160],pulses(.1,1900)), who('whisk','sparks',846,336,230,{ flip: true, angle: -16 },{ by: [6,7], ms: 2700 })]
  },
}
