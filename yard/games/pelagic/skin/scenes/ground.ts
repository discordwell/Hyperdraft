import { animal, at, band, beams, blob, coat, freckles, glow, ground, line, oval, p, path, ring, scene, sequence,
  shape, stroke, type Scenes } from './kit.ts'

/** The sources: a piece of the sea floor each. windows.ts lays the marks of their colours in the lower right corner. */
export const places: Scenes = {
  // Black stones as big as heads, all over a pale plain, and somebody white who minds two of them.
  nodule_field: () => scene(['#33506b','#6f8fa0','#a9bdb8'],(() => {
    const r = sequence(40)
    let far = ''
    for (let i=0; i<34; i++) {
      const y = Math.round(292+(i/34)**1.6*230), k = (y-250)/270, x = Math.round(r()*1640-20)
      far += `<use href="#stone" transform="translate(${x} ${y}) scale(${(k*.42+.04).toFixed(2)} ${(k*.36+.03).toFixed(2)})"/>`
    }
    const lump = blob([[-190,40],[-180,-80],[-80,-150],[40,-140],[150,-110],[200,0],[170,100],[60,140],[-90,136]])
    return beams(700,1100,5) + ground(262,'#d8cfb4','#efe4c4') + '<defs><g id="stone">' + oval(20,120,230,50,'#a89c86',.6) + shape(lump,coat('#3a3442','#6d6478')) +
      path(ring(-70,20,26,20)+ring(60,60,30,20)+ring(90,-40,20,16)+ring(-20,-60,18,12),'#1f1b28','none').replace('/>',' opacity=".7"/>') + '</g></defs>' + far +
      '<use href="#stone" transform="translate(340 480) scale(1.42 1.24)"/><use href="#stone" transform="translate(850 490) scale(1.2 1.06)"/>' + animal('vent_octopus','blue',846,250,350,6)
  })(),'#dff2f0'),
  // Mothers on their eggs, planted in rows like cabbages.
  octopus_garden: () => scene(['#4f9a72','#2f7357','#1f5243'],(() => {
    const curl = (a: number, k: number, back: string) => at(0,40,shape(band([[0,0],[0,-120],[10,-210],[70,-250],[120,-200],[100,-150],[66,-160]],50,14),coat(back,'#f2dbe8'),12) +
      path([[-26,-60,13],[-24,-105,12],[-20,-150,11],[-8,-194,10]].map(([x,y,r]) => ring(x!,y!,r!)).join(''),p.foam),a,k)
    const head = shape('M-128 60C-190 -80 -100 -190 0 -190S190 -80 128 60Q0 130 -128 60Z',coat('#c59ad0','#f0d6ea')) +
      freckles([[-60,-110],[10,-140],[70,-100],[-90,-50],[96,-40]],20,'#7a4a8c',.5) + stroke('M-84 6Q-56 34 -24 8M30 8Q58 34 88 6',line(),14)
    const half = curl(-104,.96,'#c79cd2') + curl(-66,1,'#b98cc6') + curl(-30,1,'#c79cd2')
    const plant = `<g id="half">${half}</g><use href="#half" transform="scale(-1 1)"/>` + head
    const row = (y: number, k: number, xs: readonly number[]) => xs.map(x => `<use href="#mother" transform="translate(${x} ${y}) scale(${k})"/>`).join('')
    return beams(800,1200,7) + glow(800,330,900,380,'#cfef8c') + ground(330,'#4a7a52','#1d4a3a') + `<defs><g id="mother">${plant}</g></defs>` +
      row(290,.5,[170,430,690,950,1210,1470]) + ground(420,'#54845a','#1d4a3a','bank') + row(500,1.02,[330,800,1270])
  })()),
}
