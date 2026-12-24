(globalThis as any).OffscreenCanvas = class { constructor(public width: number, public height: number) {} getContext() { return { createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), putImageData(i: any) { (globalThis as any).got = i } } } }
import { carve } from '~/wt/hearthstone/frontend/src/table/games/hearthstone/paint/room'
import { writeFileSync } from 'node:fs'
const o: any = [[434, 206, 392, 584, 'arch', 164.6, 1], [902, 206, 392, 584, 'arch', 164.6, 1], [619, 22, 490, 132, 'arch', 17, .8], [48, 206, 318, 584, 'rect', 0, .55], [1362, 206, 318, 584, 'rect', 0, .55]].map(([x, y, w, h, frame, rise, lip]: any) => ({ x, y, w, h, frame, rise, lip }))
for (let i = 0; i < 4; i++) { const t = process.cpuUsage(); carve(1728, 934, o, 836, 1); const c = process.cpuUsage(t); console.log('carve cpu ms', Math.round((c.user + c.system) / 1000)) }
writeFileSync(process.argv[2], Buffer.from((globalThis as any).got.data))
