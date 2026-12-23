import { p } from '../palette.ts'
import { body, flat, glint, ridge, trim, type Treasures } from './kit.ts'

// What Gloves leaves: the end of one of his long fins, which is a glove with its three seams and a cuff of his own hide,
// torn off at the wrist; and a tooth of one of the Silkies who had it off him.

/** The edge a silky's tooth cuts with, fine as a bread knife's, from one point to another. */
function saw([x0,y0]: readonly [number,number], [x1,y1]: readonly [number,number], n: number, out: number) {
  const dx = x1-x0, dy = y1-y0, d = Math.hypot(dx,dy), r = (v: number) => Math.round(v*10)/10
  return Array.from({ length: n },(_,i) => {
    const a = (i+.5)/n, b = (i+1)/n
    return `L${r(x0+dx*a+dy/d*out)} ${r(y0+dy*a-dx/d*out)}L${r(x0+dx*b)} ${r(y0+dy*b)}`
  }).join('')
}

const tooth = body(`M-31 16${saw([-31,16],[17,-47],12,3)}Q21 -47 20 -42${saw([20,-42],[13,0],8,2.8)}L18 5${saw([18,5],[32,14],3,2.6)}L30 24H-29Z`) +
  trim('M-33 14Q0 5 34 13Q42 22 37 35Q32 47 23 45Q14 42 11 31Q1 24 -10 32Q-14 44 -23 46Q-33 46 -36 34Q-40 22 -33 14Z') +
  ridge('M-15 5Q-3 -17 10 -33',p.foam,5) + ridge('M14 -22Q11 -9 11 3',p.dusk,3) + ridge('M-27 25Q-17 19 -5 20M20 24Q27 26 29 31',p.wine,3) + glint(-25,34,3)

const glove = trim('M-19 14L22 12Q19 27 24 39Q3 49 -20 41Q-15 28 -19 14Z') + ridge('M-14 36Q2 42 18 34',p.foam,3) + flat('M-3 29a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z',p.foam,2.5) +
  // The white of him, and the small lobe at the back of every such fin, which is the thumb; the edge of it is torn.
  body('M-20 19C-29 1 -33 -22 -23 -38C-14 -51 4 -52 12 -43L7 -35L15 -36L14 -27L22 -27L20 -18Q23 -12 22 -6Q31 -15 38 -9Q43 -2 34 7Q28 14 23 17L16 24L9 16L2 24L-5 17L-12 25Z') +
  // Three seams, as on the back of any good glove.
  ridge('M-15 -28Q-17 -14 -13 0M-4 -33Q-5 -16 -3 0M7 -24Q8 -11 7 0',p.dusk,3.5) + ridge('M-25 -13Q-25 -28 -17 -37',p.foam,5) + ridge('M28 0Q33 -2 34 -5',p.dusk,3)

export const ofGloves: Treasures = {
  silkys_tooth: { tint: p.pearl, trim: p.cream, angle: 6, art: tooth },
  white_glove: { tint: p.cream, trim: '#a3917a', shade: p.opal, angle: -14, art: glove },
}
