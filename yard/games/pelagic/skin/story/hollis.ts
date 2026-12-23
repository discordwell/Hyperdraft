import { blob, coat, freckles, stroke, type At } from '../scenes/kit.ts'
import { p } from '../palette.ts'
import { gradient, oval, path } from '../sea.ts'
import { moves, put, still, type Piece, type Way } from '../alive.ts'

const edge = p.ink
const body = 'M-574 22C-584 -24 -566 -74 -506 -106C-410 -152 -250 -176 -90 -170C60 -166 180 -146 290 -112C360 -90 420 -62 474 -40L486 22C420 34 340 66 250 96C120 138 -60 166 -230 158C-360 152 -470 134 -532 98C-560 80 -570 54 -574 22Z'
const tail = 'M440 -44C500 -56 540 -96 574 -150C592 -186 622 -206 652 -208C664 -196 660 -176 652 -156C640 -110 616 -66 590 -34C604 4 616 40 612 78C604 92 588 90 574 78C540 50 500 30 440 28Z'
const fins: readonly (readonly At[])[] = [
  [[28,-150],[60,-196],[104,-222],[140,-214],[138,-186],[128,-168],[142,-138],[90,-128]],
  [[262,-106],[292,-142],[328,-156],[350,-144],[346,-120],[356,-88],[310,-84]],
  [[208,96],[262,130],[310,142],[326,122],[318,92],[310,70],[250,72]],
]
const paddle: readonly At[] = [[-262,92],[-250,140],[-190,196],[-110,236],[-60,238],[-56,212],[-90,166],[-130,120],[-170,92]]

const lid = path('M-470 -30C-468 -66 -404 -66 -402 -30C-404 6 -468 6 -470 -30Z','#7d8987',edge,4) + stroke('M-466 -22Q-436 -4 -406 -22',edge,5)

/**
 * Old Hollis, 1240 long at `k` 1, his blunt nose at the left, in parts: his tail and the paddle at his side, which go slowly,
 * and the lid that comes down over his eye. The line round tail and body lies under both, so none runs between them.
 */
export function hollis(x: number, y: number, k: number, angle: number): readonly Piece[] {
  const his = put(x,y,k,angle), box = his.box(-660,-290,1370,560)
  const sweeps: Way = { ms: 3900, back: true, ease: 'ease-in-out', about: his.to(452,-10), steps: [{ size: .955, tall: 1.047, turn: -1.2 },{ size: 1.03, tall: .97, turn: 1.2 }] }
  const rows: Way = { ms: 3900, from: 900, back: true, ease: 'ease-in-out', about: his.to(-220,86), steps: [{ turn: -4 },{ turn: 5 }] }
  const lined = (art: string) => his.art(`<g stroke="${edge}" stroke-width="15">${art}</g>`)
  const coats = gradient('hollis-skin',['#a9b4ae','#7d8987','#66726f','#8c9792','#dfdfd3']) + gradient('hollis-fin',['#8b9793','#5d6a68'])
  const back = fins.map(f => path(blob(f),'url(#hollis-fin)')).join('')
  return [
    moves(coats + lined(path(tail,'url(#hollis-fin)')),box,sweeps), still(coats + lined(back + path(body,edge)),box),
    moves(coats + his.art(path(tail,'url(#hollis-fin)')),box,sweeps),
    still(coats + `<clipPath id="hollis-body"><path d="${body}"/></clipPath>` + his.art(back + path(body,'url(#hollis-skin)') + '<g clip-path="url(#hollis-body)">' +
      oval(-120,190,470,110,p.belly,.8) + freckles([[-480,-70],[-420,-96],[-350,-60],[-270,-120],[-180,-60],[-60,-126],[20,-40],[70,-100],[160,-80],[240,-60],[330,-50],[-20,40],[110,30],[-120,60],[220,20],[400,-20]],15,'#56625f',.4) +
      stroke('M-540 -76C-420 -146 -240 -166 -90 -160C60 -156 180 -136 300 -100','#e9efe2',12,.5) + stroke('M452 -40Q470 -6 456 24','#56625f',6,.5) + '</g>' +
      ['M-318 -44Q-292 10 -314 66','M-290 -48Q-262 12 -286 74','M-262 -50Q-232 14 -258 80','M-234 -50Q-204 14 -230 82','M-206 -46Q-178 14 -202 78'].map(d => stroke(d,'#43504e',8)).join('') +
      stroke('M-20 -120L64 24M28 -126L112 4M80 -112L142 -10','#d9ddd0',9) + stroke('M-20 -120L64 24M28 -126L112 4M80 -112L142 -10','#8a9591',3,.7) +
      stroke('M-552 66C-500 92 -440 96 -384 74C-374 68 -368 58 -368 48','#2a2338',9) + stroke('M-396 84Q-380 92 -366 82','#56625f',5,.7) + stroke('M-540 6h14M-520 -8h12M-526 24h12','#43504e',7,.7) +
      oval(-436,-30,33,30,edge) + oval(-436,-30,27,25,'#c8d4cc') + oval(-438,-28,16,15,'#93a39d') + oval(-438,-28,9,9,'#6d7d78') + oval(-446,-38,8,6,p.foam) + stroke('M-474 -52Q-440 -78 -402 -52','#5d6a68',10)),box),
    moves(his.art(path(blob(paddle),coat('#7d8987','#c5cbc1'),edge,7) + stroke('M-236 110C-200 160 -150 200 -90 222','#dfe6da',5,.5)),box,rows),
    // He blinks as slowly as he does everything.
    { ...moves(his.art(lid),his.box(-490,-80,110,110),{ ms: 7400, from: 5600, steps: [{ seen: 0 },{ at: .93, seen: 0 },{ at: .945, seen: 1 },{ at: .97, seen: 1 },{ at: .985, seen: 0 },{ seen: 0 }] }), only: true },
  ]
}
