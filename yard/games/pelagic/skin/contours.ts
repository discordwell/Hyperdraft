import type { Vector3 } from 'three'
import type { XY } from './sculpt.ts'

const { round, hypot, atan2, cos, sin, PI } = Math

// The two projected radii need not be perpendicular. Find the long diameter of the
// ellipse and write two arcs through its endpoints, even on a tilted joint.
function ellipse(points: XY[]) {
  const [x,y] = points[0]!, [a,b] = points[points.length/4]!
  const [oppositeX,oppositeY] = points[points.length/2]!
  const cx = (x+oppositeX)/2, cy = (y+oppositeY)/2
  const u = x-cx, v = y-cy, s = a-cx, t = b-cy
  const angle = atan2(2*(u*v+s*t), u*u+s*s-v*v-t*t)/2
  const radius = hypot(u*cos(angle)+v*sin(angle), s*cos(angle)+t*sin(angle))
  const dx = round(radius*cos(angle)), dy = round(radius*sin(angle))
  const length = hypot(dx,dy)
  if (!length) return ''
  // SVG stretches undersized radii to span the chord. Keep the two halves tangent.
  const major = Math.floor(length)
  const minor = Math.max(1,round(Math.abs(u*t-v*s)/radius * major/length))
  const arc = `${major} ${minor} ${round(atan2(dy,dx)*180/PI)} 00`
  return `M${round(cx)-dx} ${round(cy)-dy}a${arc}${2*dx} ${2*dy} ${arc}${-2*dx} ${-2*dy}Z`
}

// Ramer–Douglas–Peucker on the projected line, before snapping it to the pixel grid.
function simplify(points: XY[]) {
  const out: XY[] = []
  function segment(start: number, end: number) {
    const [x,y] = points[start]!, [u,v] = points[end]!
    const dx = u-x, dy = v-y, d2 = dx*dx+dy*dy || 1
    let worst = .65**2, split = start
    for (let i = start+1; i < end; i++) {
      const pt = points[i]!, a = pt[0]-x, b = pt[1]-y
      const k = Math.max(0,Math.min(1,(dx*a+dy*b)/d2))
      const error = (a-k*dx)**2 + (b-k*dy)**2
      if (error > worst) { split = i; worst = error }
    }
    if (split === start) out.push([round(x),round(y)])
    else { segment(start,split); segment(split,end) }
  }
  points.push(points[0]!)
  segment(0,points.length-1)
  return out
}

function polygon(points: XY[]) {
  if (points.length < 2) return ''
  let [x,y] = points[0]!, d = `M${x} ${y}`, line = false
  for (const [u,v] of points.slice(1)) {
    if (x === u && y === v) continue
    if (x === u) d += 'v' + (v-y)
    else if (y === v) d += 'h' + (u-x)
    else d += (line ? ' ' : 'l') + (u-x) + ' ' + (v-y)
    line = x !== u && y !== v
    x = u
    y = v
  }
  return d+'Z'
}

type Shape = { path: Vector3[], oval?: boolean }
export function contour(part: Shape, scale = 1, cx = 0, cy = 0) {
  const pts = part.path.map(({x,y}): XY => [(x-cx)*scale,(cy-y)*scale])
  const d = part.oval ? ellipse(pts) : polygon(simplify(pts))
  return d.replaceAll(' -','-')
}
