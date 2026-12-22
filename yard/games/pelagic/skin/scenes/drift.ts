import { along, animal, arm, at, band, beams, blob, bubbles, coat, cord, edge, eye, falling, food, glow, ground, inked, line, oval, p, path, ring, scene,
  shape, stroke, type Scenes } from './kit.ts'

/** The tricks of Drift. */
export const drift: Scenes = {
  // A fish with a stone tied to its tail.
  sinking: () => scene(['#75639b','#4d3f70','#251d3d'],inked('sparks',() => beams(1100,700,6,200) +
    cord('M520 500Q600 480 726 440',p.cream,20) +
    shape(blob([[190,420],[290,290],[450,280],[570,360],[610,520],[540,680],[380,730],[220,670],[160,540]]),coat('#8a8399','#4b4360')) +
    path(ring(330,560,34,24)+ring(470,620,22,16)+ring(440,430,18,12),line()+'66') +
    cord('M200 470Q360 560 600 440M330 300Q400 500 390 716',p.cream,20) + shape(blob([[540,430],[610,420],[640,470],[600,510],[540,490]]),p.cream,10) +
    animal('orange_roughy','sparks',960,350,640,-24) + cord('M716 480Q700 440 728 398',p.cream,20) + bubbles([1330,170,44],[1420,70,30],[1270,60,22],[1390,280,20])),'#b59cf0')
}
