import { eyeOf } from '../profile.ts'
import { actor, at, band, blob, coat, cos, define, faint, fine, food, glow, lamp, ledge, line, lit, octopus, oval, p, path, PI, round, sequence, shade, shape, sin, stroke, trail, use, water, type Picture } from './kit.ts'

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
    const falling = (points: readonly (readonly [number, number])[], n: number, wide: number, narrow: number, k: number) => trail(points,n).map((s,i) =>
      use(flake[i%3]!,s.x+(r()+r()-1)*(wide+(narrow-wide)*s.t),s.y+(r()-.5)*40,k*(.45+.8*r()),r()*360)).join('')
    let loose = '', red = ''
    for (let i=0; i<110; i++) loose += use(flake[i%3]!,r()*1960,r()*960,.25+.5*r(),r()*360,false,.75)
    // They look like more snow, and nobody remarks on them.
    for (let i=0; i<11; i++) red += oval(880+(r()-.5)*190,40+i*31,5,5,'#d6455a')
    return lit(water('sparks',{ pool: [760,420,820,520], far: ['passage',.8], foot: .8, top: .3, shine: .6, light: '#cbb9ee' }) + flakes +
      shade('loosejaw','sparks',1290,880,400,'#140c26',{ flip: true, angle: 8 }) + glow(1190,872,130,90,'#ff4a5c',.95) + oval(1190,872,15,11,'#ffd0c8') + faint(falling([[1560,-60],[1400,180],[1290,420],[1240,640],[1210,820]],110,120,46,.9),.7) +
      loose + falling([[850,-60],[900,140],[876,330]],110,130,88,1.25) + ledge('sparks',[[-20,770],[300,800],[640,860],[960,930],[1180,1010]]) +
      heap('M676 420Q690 336 770 330Q810 260 880 274Q950 262 984 326Q1066 330 1076 420Q880 500 676 420Z') + actor('agnes','sparks',872,560,500,{ angle: -94, coil: .8 }) +
      falling([[870,300],[880,380],[870,420]],26,170,190,1.1) + falling([[1062,430],[1108,520],[1130,700],[1160,900]],20,20,60,1) + red +
      heap('M-30 850Q-10 762 90 780Q150 742 240 786Q330 764 390 822Q480 808 540 872Q640 868 690 930Q300 1000 -30 940Z') +
      octopus('sparks',500,640,390,{ arms: { 4: { to: [[570,590],[624,520],[640,440],[610,410]] }, 5: { to: [[570,650],[640,620],[690,560],[684,500],[660,490]] } } }) + heap('M560 440Q556 380 610 372Q640 336 690 362Q738 372 728 430Q700 476 640 474Q580 480 560 440Z') +
      actor('bosun','sparks',200,680,360) + heap('M96 612Q104 566 160 566Q196 530 250 556Q310 566 316 626Q250 600 200 602Q140 598 96 612Z') + actor('whisk','sparks',360,300,230,{ recoil: 1 }) + falling([[430,120],[440,170],[436,214]],7,20,14,1.2))
  },
  // A lamp of every colour as big as a house. Whoever comes near it is striped too.
  'a2-rainbows': () => {
    const A = 440, B = 300
    let combs = '', light = ''
    for (let row=0; row<7; row++) {
      const bend = sin((row-3)/3.35*PI/2)
      const spine = trail(Array.from({ length: 9 },(_,i) => { const v = PI*(i/8-.5)*.94; return [A*sin(v),bend*B*cos(v)] as const }),30)
      for (const [i,s] of spine.entries()) {
        const fat = cos(PI*(s.t-.5)*.9), hue = rainbow[Math.floor((i*.62+row*2.3)%7)]!
        combs += `<path d="M${round(s.x)} ${round(s.y-(26*fat+5)*(1-.6*Math.abs(bend)))}q${round(5+8*fat)} ${round((26*fat+5)*(1-.6*Math.abs(bend)))} 0 ${round((52*fat+10)*(1-.6*Math.abs(bend)))}" stroke="${hue}" stroke-width="${round(6+8*fat)}"/>`
        if (i%4 === 2) light += glow(s.x,s.y,96*fat+30,70*fat+24,hue,.55)
      }
    }
    const thread = (d: string) => stroke(d,line(),8) + stroke(d,'#f3d6ff',4)
    const jelly = thread(`M${-A*.7} ${B*.5}C-520 260 -470 420 -620 470S-700 560 -640 600`) + thread(`M${-A*.62} ${B*.62}C-380 360 -330 460 -430 540S-420 640 -350 650`) +
      '<radialGradient id="jelly" cx=".42" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".5" stop-color="#c9f2ee" stop-opacity=".22"/><stop offset="1" stop-color="#e6c9ff" stop-opacity=".6"/></radialGradient>' +
      path(`M${-A-8} -40C${-A} ${-B*1.25} ${A*.7} ${-B*1.32} ${A} -34Q${A+30} 0 ${A} 34C${A*.7} ${B*1.32} ${-A} ${B*1.25} ${-A-8} 40Q${-A+60} 0 ${-A-8} -40Z`,'url(#jelly)',p.foam,5) +
      stroke(`M${-A+50} 0Q-120 34 140 0T${A-30} 0`,'#fff',26,.2) + light + `<g fill="none" stroke-linecap="round">${combs}</g>` + stroke('M-300 -176Q-140 -272 60 -272',p.foam,15,.85)
    const striped = (id: string, x: number, y: number, w: number, art: string, a: number) => `<linearGradient id="${id}-hue" x1="${x}" y1="${y}" x2="${x+w}" y2="${y+w*.5}" gradientUnits="userSpaceOnUse" spreadMethod="repeat">${[...rainbow,rainbow[0]!].map((c,i) => `<stop offset="${(i/7).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>` +
      `<mask id="${id}-in" maskUnits="userSpaceOnUse" x="0" y="0" width="1960" height="1000">${art}</mask><path d="M0 0H1960V1000H0Z" fill="url(#${id}-hue)" mask="url(#${id}-in)" opacity="${a}"/>`
    const arms = { 4: { to: [[520,660],[570,590],[640,570],[700,600],[716,640]] } } as const
    const whisk = [1230,690,280,{ flip: true, recoil: .5 }] as const
    return lit(water('sparks',{ pool: [820,440,900,480], far: ['passage',.7], foot: .9, top: .55, shine: .3, light: '#cbb9ee' }) +
      rainbow.map((c,i) => glow(840+470*cos(i*2*PI/7),390+360*sin(i*2*PI/7),430,350,c,.42)).join('') + at(850,380,jelly,-13) +
      actor('flashlight_fish','sparks',900,830,150,{ flip: true }) + actor('fry','sparks',1040,900,120) + actor('barreleye','sparks',770,910,130,{ angle: -12 }) +
      actor('bosun','sparks',190,430,350,{ recoil: .3 }) + actor('whisk','sparks',...whisk) + striped('whisk',1090,600,150,shade('whisk','sparks',whisk[0],whisk[1],whisk[2],'#fff',whisk[3]),.5) +
      octopus('sparks',410,740,430,{ arms }) + striped('maren',220,540,190,octopus('sparks',410,740,430,{ arms, ink: '#fff' }),.34) +
      stroke('M716 636L742 566M704 606L716 548M660 574L668 520M690 590L700 530','#f3d6ff',5,.9))
  },
  // The light goes one way and Agnes goes the other.
  'a2-trick': () => {
    const r = sequence(77), see = eyeOf('agnes')!
    let burst = ''
    for (let i=0; i<230; i++) {
      const a = r()*2*PI, d = Math.sqrt(r()), k = 3+9*r()*r()
      burst += oval(930+400*d*cos(a),390+310*d*sin(a),k,k,i%3 ? p.glow : p.foam,.95)
    }
    const wake = trail([[650,650],[720,600],[770,520],[800,440]],34).map(s => { const k = 3+6*r(); return oval(s.x+(r()-.5)*70,s.y+(r()-.5)*70,k,k,i(r()),.95) }).join('')
    function i(n: number) { return n > .4 ? p.glow : p.foam }
    const puff = Array.from({ length: 9 },(_,n) => { const k = 4+4*r(); return oval(430+34*cos(n*2.4)*r(),262+30*sin(n*2.4)*r(),k,k,n%2 ? p.glow : p.foam) }).join('')
    const W = 560, ghost = at(930,400,oval(-see.x*W,see.y*W*.79,64,64,'#a8f0dc') + oval(-see.x*W,see.y*W*.79,50,50,'#6fd0b8') + oval(-see.x*W-14,see.y*W*.79+14,12,12,p.foam),8)
    return lit(water('sparks',{ pool: [930,400,900,520], far: ['passage',.9], foot: .9, top: .45, shine: .4, light: '#a8f0dc' }) + glow(930,390,600,480,'#a8f0dc',.95) + glow(930,390,400,320,p.core,.9) +
      faint(shade('agnes','sparks',930,400,W,p.foam,{ flip: true, angle: 8 }),.9) + ghost + burst + wake +
      actor('viperfish','sparks',1330,300,700,{ flip: true, strike: 1, angle: 4 }) + stroke('M1196 210L1170 150M1236 196L1240 134M1156 246L1104 214',p.foam,9,.9) +
      actor('bosun','sparks',170,800,340,{ recoil: .3 }) + glow(430,262,110,100,'#a8f0dc',.9) + octopus('sparks',250,470,400,{ arms: { 4: { to: [[330,440],[400,400],[436,340],[430,290]] } } }) + puff +
      actor('agnes','sparks',540,700,360,{ angle: 14, strike: .4 }) + actor('whisk','sparks',600,190,210,{ recoil: 1 }))
  },
  // The pack's lights are going away down the canyon, and here is the one they did not wait for.
  'a2-left': () => {
    const r = sequence(12)
    const pack = trail([[1000,250],[1130,350],[1290,520],[1480,690],[1760,860]],70).map((s,i) => {
      const x = s.x+(r()-.5)*150*(1-.4*s.t), y = s.y+(r()-.5)*150*(1-.4*s.t), k = .3*(1-s.t)**1.5+.04
      return i%3 ? use('far',x,y,k,40+20*r(),false,.95-.4*s.t) : glow(x,y,70*k+8,70*k+8,p.red,.95) + use('flashing',x,y,k,40+20*r(),false,.95-.3*s.t)
    }).join('')
    const pearls = [[690,752],[724,770],[660,778],[700,790]].map(([x,y]) => food(x!,y!,21)).join('')
    return lit(water('sparks',{ pool: [600,600,640,420], far: ['passage',.9], foot: 1, top: .75, shine: .62, light: '#ffdcae' }) + define('far',actor('pack_squid','sparks',0,0,300)) + define('flashing',shade('pack_squid','sparks',0,0,300,p.red)) + pack +
      ledge('sparks',[[-20,810],[300,790],[700,800],[1060,850],[1210,1010]]) + oval(620,846,540,34,'#1d1536',.5) +
      octopus('sparks',330,590,480,{ arms: { 5: { to: [[430,640],[500,720],[570,730],[600,690]] } } }) + food(604,664,26) + actor('bosun','sparks',960,640,450,{ flip: true, angle: -3 }) +
      actor('kit_deserter','sparks',650,540,560,{ angle: 80 }) + path('M556 300Q560 246 606 252Q640 226 668 262Q706 268 700 312Q660 296 628 304Q590 296 556 300Z',coat('#e4daee','#a693c4'),line(),fine) +
      shape(blob([[640,744],[690,728],[748,744],[764,800],[730,836],[660,836],[630,796]]),coat('#7a6a9c','#b9a4d8'),fine) + pearls + stroke('M636 772Q700 812 760 776',line(),5,.8) +
      stroke('M770 400q24 -14 20 -40M790 440q34 -16 34 -50M520 430q-26 -12 -24 -40',p.foam,7,.7) + actor('whisk','sparks',1080,360,200,{ angle: 24 }))
  },
}
