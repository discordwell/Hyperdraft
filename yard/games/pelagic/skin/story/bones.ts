import { along, band, blob, coat, line, shape, stroke, type At } from '../scenes/kit.ts'
import { gradient, oval, path } from '../sea.ts'

const { round } = Math
/** Half of the whale's jaw as she lies on her back over it: the bone from the silt up to her chin, at the left; the other half is its mirror. */
export const jaw: readonly At[] = [[352,900],[338,660],[430,400],[640,210],[880,132],[968,128]]
const mirror = (points: readonly At[]) => points.map(([x,y]): At => [1960-x,y])

/** Both halves of the jaw, meeting over the middle of the picture. */
export function gate() {
  const half = (points: readonly At[]) => path(band(points,62,34),'url(#bone)',line(),8) + stroke(along(points,6).slice(2,-3).map((s,i) => `${i ? 'L' : 'M'}${round(s.x+Math.sign(980-s.x)*-14)} ${round(s.y-16)}`).join(''),'#fffdf0',13,.75) +
    along(points,3).slice(2,-2).map((s,i) => stroke(`M${round(s.x-10)} ${round(s.y+14)}q${8+i} 10 ${20+i} 4`,'#a48f86',5,.6)).join('')
  return gradient('bone',['#fff6da','#eaddc4','#bda9a8']) + half(jaw) + half(mirror(jaw)) + shape(blob([[916,112],[980,88],[1044,112],[1050,150],[980,172],[910,150]]),coat('#eaddc4','#fff6da'),8)
}
/** Where a string can hang from the jaw's underside, `t` of the way round it from the left foot to the right one. */
export function under(t: number): At {
  const all = along([...jaw,...mirror(jaw).reverse().slice(1)],12), s = all[round(t*(all.length-1))]!
  return [round(s.x),round(s.y+38)]
}

/** The ribs behind the jaw, one hoop within another, lighter as they go. */
export function hoops(n: number, x: number, y: number) {
  let all = ''
  for (let i=n; i>0; i--) {
    const k = .8**i, w = 520*k, h = 520*k, foot = y+130*k
    all += `<g opacity="${round(100*(.95-.14*i))/100}">` + [-1,1].map(s => path(band([[x+s*w*.86,foot],[x+s*w,foot-h*.42],[x+s*w*.74,foot-h*.86],[x+s*w*.1,foot-h*1.06]],26*k,15*k),i%2 ? '#e8d8c4' : '#f3e6cf','#7a6582',5*k)).join('') + '</g>'
  }
  return all
}

/** The rest of her, years on: the long skull at the left, the back going off to the right, and the ribs down into the silt. */
export function bare() {
  const back: readonly At[] = [[700,560],[900,478],[1130,452],[1360,490],[1580,580],[1780,700],[1900,790]]
  const row = along(back,5), inked = (d: string, w = 7) => shape(d,'url(#old-bone)',w)
  const rib = (i: number, s: 1 | -1) => {
    const { x,y } = row[2+i*2]!, h = [250,300,322,322,304,270,220,160][i]!
    return path(band([[x,y+10],[x+s*(74-4*i)+16,y+h*.3],[x+s*(66-3*i)+34,y+h*.72],[x+30+s*20,Math.min(818,y+h)]],21-i,12),s > 0 ? 'url(#old-bone)' : '#8d819a',line(),s > 0 ? 6 : 5)
  }
  const each = Array.from({ length: 8 },(_,i) => i)
  return gradient('old-bone',['#f1e9e0','#cfc2cc','#9d8fa8']) + each.map(i => rib(i,-1)).join('') +
    row.slice(1).map(({ x,y,u,v,t }) => { const k = 1.1-.62*t, a = round(Math.atan2(-u,v)*180/Math.PI); return `<g transform="translate(${round(x)} ${round(y)}) rotate(${a}) scale(${round(k*100)/100})">${inked('M-16 -18C-14 -50 -2 -84 14 -92C24 -84 22 -46 20 -18C30 -8 30 14 18 24C4 32 -14 30 -22 20C-28 6 -26 -10 -16 -18Z',6)}</g>` }).join('') + each.map(i => rib(i,1)).join('') +
    inked(band([[700,640],[590,742],[400,790],[210,764],[120,716]],25,15)) + inked('M724 520C700 474 620 462 560 492C420 520 250 590 118 700C270 668 420 650 540 662C600 690 690 690 730 640C752 600 748 556 724 520Z',8) +
    path(blob([[566,574],[612,556],[650,578],[644,618],[600,634],[562,612]]),'#4a3f66',line(),6) + stroke('M150 688C290 606 420 560 540 534','#fffaf0',10,.6) + stroke('M190 690C320 640 430 614 530 612M300 660C380 636 450 630 520 634','#8d7f98',5,.7)
}
