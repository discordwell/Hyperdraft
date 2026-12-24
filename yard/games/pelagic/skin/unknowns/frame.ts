/** An Unknown's picture: `w` by `h`, its story told left of `story`. The page's words stand over the rest. */
export const frame = { w: 1960, h: 1000, story: 1340 } as const
type Spot = readonly [x: number, y: number, w: number, h: number]
/** In each picture: where Maren is, and what a choice there takes from or gives to, by their middles. What happens to her and what she gets is seen there (client/homing.tsx). `left`: where one of hers stays that she leaves behind, if not there. */
export const spots: Readonly<Record<string,{ readonly her: Spot, readonly it: Spot, readonly left?: Spot }>> = {
  'a1-lanterns': { her: [790,570,300,300], it: [1140,430,200,150] },
  'a1-net': { her: [250,520,300,300], it: [900,480,420,300] },
  'a1-hatchets': { her: [900,700,300,300], it: [1220,700,260,180] },
  'a1-swarm': { her: [700,500,360,340], it: [710,850,380,140] },
  'a2-snow': { her: [500,600,280,280], it: [880,370,240,160] },
  'a2-rainbows': { her: [410,700,300,300], it: [900,340,500,260] },
  'a2-trick': { her: [250,430,280,280], it: [790,330,220,180] },
  'a2-left': { her: [330,550,320,320], it: [705,790,140,110] },
  'a3-lake': { her: [250,480,280,280], it: [835,850,160,90] },
  'a3-warm': { her: [480,560,300,300], it: [900,640,260,220] },
  'a3-walkers': { her: [950,330,280,280], it: [1350,940,170,80], left: [1010,905,170,110] },
}
