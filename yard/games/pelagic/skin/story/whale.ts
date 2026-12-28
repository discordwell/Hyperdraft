import { blob, coat, freckles, stroke, type At } from '../scenes/kit.ts'
import { p } from '../palette.ts'
import { gradient, path } from '../sea.ts'

const edge = '#2b3a4c'
const body = 'M-610 18C-602 -18 -560 -50 -500 -66C-430 -84 -400 -112 -330 -120C-300 -134 -270 -128 -230 -132C-80 -148 90 -138 220 -98C240 -106 262 -132 290 -124C286 -104 292 -84 308 -72C380 -50 440 -30 510 -16C556 -8 580 0 590 6C570 14 548 18 510 22C430 34 360 54 280 78C180 112 60 146 -80 162C-230 178 -380 164 -480 122C-562 86 -606 52 -610 18Z'
const fluke = 'M470 -20C540 -26 580 -74 600 -132C622 -160 660 -164 678 -150C668 -96 648 -44 622 -6C662 26 700 76 716 134C700 150 660 142 626 114C584 74 540 32 470 24Z'
const flipper: readonly At[] = [[-216,78],[-196,150],[-120,238],[-40,318],[26,350],[30,322],[-8,250],[-60,170],[-120,104],[-172,74]]

/** All of her in one colour, in her own frame. */
export const dimmed = (color: string, a: number) => `<g opacity="${a}" stroke="${color}" stroke-width="14">${path(fluke,color) + path(body,color) + path(blob(flipper),color)}</g>`
/** The dead whale, 1300 long at `k` 1, her head at the left and her pale throat up, as she goes down; `on` is drawn on her, in her own frame. */
export function whale(x: number, y: number, k: number, angle: number, on = '') {
  let pleats = ''
  for (let i=0; i<11; i++) pleats += `M${-600+i*9} ${32+i*9}C${-500+i*10} ${56+i*9} ${-360+i*6} ${70+i*9} ${-60-i*14} ${116+i*6}`
  return gradient('whale-flank',['#3d4c60','#5c6f80','#8a9ca3','#c3cdc3']) + gradient('whale-throat',['#aebcbb','#e4eadb',p.foam]) + gradient('whale-fin',['#46566a','#7f929c','#c9d3cb']) +
    `<clipPath id="whale-body"><path d="${body}"/></clipPath>` +
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k} ${-k})" stroke-linecap="round">` +
    `<g transform="translate(54 -34) scale(.8)">${path(blob(flipper),'#3b4a5d',edge,7)}</g>` +
    `<g stroke="${edge}" stroke-width="14">${path(fluke,edge)}${path(body,edge)}</g>` + path(fluke,'url(#whale-fin)') + path(body,'url(#whale-flank)') + '<g clip-path="url(#whale-body)">' +
    path('M-620 20C-520 46 -430 36 -350 58C-250 84 -160 116 40 118C-60 190 -300 210 -480 160Z','url(#whale-throat)') + stroke(pleats,'#8b9ea3',4,.85) +
    stroke('M-300 158C-60 170 160 120 420 40',p.foam,16,.5) + freckles([[-560,-6],[-520,-26],[-470,-34],[-410,-50],[-540,14],[-180,-90],[-120,-104],[150,-60],[200,-40],[40,-108],[360,-24]],11,'#aebcbb',.55) +
    stroke('M-60 -60L60 -20M-30 -76L92 -34M-6 -92L120 -50M300 10L380 -6','#aebcbb',5,.7) + '</g>' +
    stroke('M-608 20C-520 42 -430 32 -356 52C-322 62 -304 78 -300 98','#223042',8) +
    path(blob([[-288,20],[-262,12],[-238,24],[-240,46],[-264,56],[-286,44]]),'#4c5d70') + stroke('M-286 30Q-262 56 -238 32M-276 44l-8 12M-262 48l0 14M-248 44l8 12','#1f2a3a',6) +
    path(blob(flipper),coat('#5f7283','#b9c6c2'),edge,7) + stroke('M-186 100C-150 170 -90 240 -20 306','#dfe6da',6,.45) + on + '</g>'
}
