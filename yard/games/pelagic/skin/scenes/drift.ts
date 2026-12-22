import { animal, arm, at, band, beams, blob, bubbles, coat, cord, falling, glow, ground, inked, line, oval, p, path,
  ring, scene, shape, stroke, type At, type Scenes } from './kit.ts'

/** The tricks of Drift. */
export const drift: Scenes = {
  // A fish with a stone tied to its tail.
  sinking: () => scene(['#75639b','#4d3f70','#251d3d'],inked('sparks',() => beams(1100,700,6,200) +
    cord('M520 500Q600 480 726 440',p.cream,20) +
    shape(blob([[190,420],[290,290],[450,280],[570,360],[610,520],[540,680],[380,730],[220,670],[160,540]]),coat('#8a8399','#4b4360')) +
    path(ring(330,560,34,24)+ring(470,620,22,16)+ring(440,430,18,12),line()+'66') +
    cord('M200 470Q360 560 600 440M330 300Q400 500 390 716',p.cream,20) + shape(blob([[540,430],[610,420],[640,470],[600,510],[540,490]]),p.cream,10) +
    animal('orange_roughy','sparks',960,350,640,-24) + cord('M716 480Q700 440 728 398',p.cream,20) + bubbles([1330,170,44],[1420,70,30],[1270,60,22],[1390,280,20])),'#b59cf0'),
  // The water has it by the tail.
  undertow: () => {
    const turns = (from: number, k: number): At[] => Array.from({ length: 9 },(_,i) => { const a = from+i*.62, r = 40+i*k; return [590+r*1.5*Math.cos(a),410+r*.92*Math.sin(a)] })
    const arms = () => [0,1,2,3].map(i => shape(band(turns(i*1.57+.5,54),6,84),['#c9b3ee','#7a5fae','#e6dbfa','#5c4590'][i]!,8)).join('')
    return scene(['#6f5aa0','#4a3a78','#2a1f49'],inked('sparks',() => arms() + oval(590,410,64,42,'#1c1234') + animal('whisk','sparks',1000,330,720,16) +
      stroke('M1330 560Q1200 640 1040 650M1500 470Q1400 620 1230 700M1420 130Q1500 190 1540 280',p.foam,16,.7) + bubbles([1420,250,30],[1480,330,18])))
  },
  // Three crumbs come to rest, each in the hollow it makes.
  settle: () => scene(['#b7a6dc','#d5c8ea','#e9dff2'],inked('sparks',() => {
    const down = (x: number, y: number, r: number, c: string) => path(blob([[x-r*2.1,y+r*.8],[x-r*1.9,y-r*.1],[x-r*1.2,y+r*.2],[x+r*1.2,y+r*.2],[x+r*1.9,y-r*.1],[x+r*2.1,y+r*.8],[x,y+r*1.6]]),'#8b75b4') +
      falling(x,y,r,r*2.9,c) + shape(`M${x-r*2.3} ${y+r*1.1}Q${x-r*1.5} ${y-r*.1} ${x-r*.95} ${y+r*.42}Q${x} ${y+r*1.05} ${x+r*.95} ${y+r*.42}Q${x+r*1.5} ${y-r*.1} ${x+r*2.3} ${y+r*1.1}Q${x} ${y+r*2.2} ${x-r*2.3} ${y+r*1.1}Z`,coat('#7a639f','#54427a'),0)
    return ground(470,'#7a639f','#3f3060') + down(330,400,104,p.cream) + down(1290,380,116,p.pink) + down(800,430,150,p.cream) +
      path(ring(560,600,40,12)+ring(1060,640,52,14)+ring(180,690,40,12)+ring(1440,640,36,10),'#54427a')
  }),p.foam),
  // An arm feels about in the mud and comes up with somebody's head.
  old_bones: () => scene(['#2f2a58','#53468a','#8a76b8'],inked('sparks',() => beams(1100,700,5) + glow(860,430,640,430,'#b9a4ee') + ground(640,'#5d4a80','#2f2350') +
    arm([[60,-60],[230,260],[560,470],[900,560],[1150,430],[1090,250]],104,60,-1) +
    at(850,360,shape('M-230 -40C-240 -230 -110 -290 10 -290C150 -290 260 -210 240 -30C236 60 180 80 170 130L160 220H-150L-166 130C-176 70 -226 60 -230 -40Z',coat(p.cream,'#c9ab9c')) +
      oval(-96,-40,82,88,line()) + oval(110,-40,82,88,line()) + oval(-80,-26,18,18,'#e9d77e') + oval(126,-26,18,18,'#e9d77e') + shape('M10 40L-18 100H38Z',line(),0) +
      path('M-150 160L-116 250L-82 160ZM-76 160L-42 262L-8 160ZM0 160L34 262L68 160ZM76 160L110 250L144 160Z',p.foam,line(),10) + stroke('M-60 -270L-20 -200L-50 -160L-10 -110',line(),12),8) +
    arm([[1150,440],[1130,240],[960,110],[730,120],[650,250],[730,330]],74,16,1) +
    shape(blob([[600,740],[690,640],[820,620],[960,640],[1080,650],[1160,760]]),'#5d4a80') + path(ring(560,560,20)+ring(1240,600,26)+ring(1190,520,14)+ring(500,650,14),'#5d4a80',line(),8)),'#b59cf0'),
}
