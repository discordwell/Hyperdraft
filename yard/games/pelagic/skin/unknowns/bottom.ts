import { eyeOf } from '../profile.ts'
import { actor, at, band, blob, bubbles, coat, cos, define, faint, fine, food, glow, gradient, lamp, ledge, lit, octopus, oval, p, path, PI, ring, round, sequence, shade, shape, sin, stroke, swim, trail, use, water, type Picture } from './kit.ts'

/** What falls here, small and slow, over everything. */
function snow(n: number, seed: number) {
  const r = sequence(seed)
  return Array.from({ length: n },() => { const k = 2+5*r()*r(); return oval(r()*1960,r()*980,k*1.2,k,p.pearl,.3+.5*r()) }).join('')
}
const mussel = define('mussel',shape('M0 -34C22 -20 24 14 8 34Q-6 40 -14 24C-24 0 -18 -24 0 -34Z',coat('#3d3f5b','#8f93b8'),4) + stroke('M-6 -16C-12 0 -10 14 -4 24','#b8bfe0',3,.7))

const gradientLake = gradient('lake-water',['#dff0b8','#7fb8ae','#3c6f86','#33456e'])

export const bottom: Readonly<Record<string,Picture>> = {
  // A lake with a shore, and the shore has some who did not listen. Something shines in it.
  'a3-lake': () => {
    const [X,Y,A,B] = [760,740,650,176]
    const crew = actor('whisk','bottom',760,500,250,{ angle: 34 }) + actor('bosun','bottom',560,400,360,{ angle: 24 })
    const maren = octopus('bottom',250,520,400,{ arms: { 5: { to: [[380,560],[500,540],[600,600],[640,690],[648,734]] } } })
    let rim = ''
    const r = sequence(5)
    for (let i=0; i<64; i++) {
      const a = i*2*PI/64+.03*r(), near = sin(a) > 0 ? 1 : .72
      rim += use('mussel',X+(A+14+20*r())*cos(a),Y+(B+10+12*r())*sin(a)+(near-1)*10,near*(.8+.35*r()),r()*120-60)
    }
    const salt = Array.from({ length: 40 },(_,i) => { const a = i*2*PI/40; return oval(X+(A+6)*cos(a),Y+(B+4)*sin(a),34+18*r(),15+8*r(),p.pearl) }).join('')
    return lit(water('bottom',{ pool: [760,640,860,300], far: ['fight',.55], foot: .35, top: .95, shine: .45 }) + snow(60,3) + ledge('bottom',[[-20,560],[420,540],[900,548],[1400,530],[1990,560]]) + mussel +
      salt + gradientLake + `<clipPath id="lake"><path d="${ring(X,Y,A,B)}"/></clipPath>` + path(ring(X,Y,A,B),'url(#lake-water)','#4d4a6a',8) +
      `<g clip-path="url(#lake)">${faint(`<g transform="translate(0 1290) scale(1 -1)">${crew}${maren}</g>`,.36)}${glow(820,800,210,90,'#ffd86a',.95)}${path('M820 752L834 790L880 800L834 810L820 848L806 810L760 800L806 790Z','#fff3b8')}` +
      stroke(`M250 700Q500 650 700 690M930 660Q1120 660 1280 720M420 860Q560 900 700 890`,p.foam,7,.55) + `</g>` + rim +
      stroke('M604 740a44 12 0 1 0 88 0a44 12 0 1 0 -88 0M570 742a78 22 0 1 0 156 0a78 22 0 1 0 -156 0',p.foam,5,.8) + actor('isopod','bottom',1210,560,260,{ angle: 180 }) + actor('kit_first','bottom',1330,840,170) + crew + maren)
  },
  // Bosun is not coming out.
  'a3-warm': () => {
    return lit(water('bottom',{ pool: [820,700,860,340], far: ['fight',.8], foot: .3, top: .9, shine: .5 }) + snow(40,8) + ledge('bottom',[[-20,800],[420,820],[900,800],[1400,820],[1990,800]]) +
      glow(860,420,460,460,'#ffd23a',.8) + shape('M660 860C700 740 720 620 740 470Q750 400 800 396H930Q980 400 990 470C1006 620 1030 740 1080 860Z',coat('#6d6478','#3f374c'),8) +
      actor('bosun','bottom',860,250,420,{ angle: 180, flip: true }) + octopus('bottom',560,600,420) + actor('whisk','bottom',1200,420,230,{ flip: true }))
  },
  // Whisk has gone underneath to make sure.
  'a3-walkers': () => {
    return lit(water('bottom',{ pool: [820,700,860,340], far: ['fight',.8], foot: .3, top: .9, shine: .5 }) + snow(40,8) + ledge('bottom',[[-20,800],[420,820],[900,800],[1400,820],[1990,800]]) +
      actor('sea_pigs','bottom',760,600,1100) + octopus('bottom',980,250,360))
  },
}
