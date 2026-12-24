// What an animal strikes with when it stays where it is and an arm, a thread or a ray of it goes: its own, in its own colours
// and under its own light and ink. Its figure says where that one hangs at rest (`reaches`); while it is out this one is
// drawn in its place, along whatever line the fight gives it, thick at the root and thin at the tip, as one unbroken skin.
import * as T from 'three'
import { Joint, outlineHull, type Cup, type Knot, type V } from './sculpt.ts'

const { lerp } = T.MathUtils

export type Reach = {
  /** The one it is at rest: not seen while this one is out. */
  readonly rest: Joint
  /** Its line there, from its root to its end, in that one's own frame, as it hangs now. */
  readonly line: () => readonly V[]
  /** How long it is drawn: it runs from its root at x = 0 back to x = -long. What is added to `beads` keeps its shape however far the skin is drawn out. */
  readonly long: number
  readonly draw: (skin: Joint, beads: Joint) => void
  /** Where on it each bead sits. */
  readonly beads?: readonly number[]
  /** How much of it at its root and at its end is not drawn out as it goes further than it is long. */
  readonly root: number
  readonly end: number
  /** How much broader it is out there than at rest. */
  readonly broad: number
  /** Which side of the way it keeps to, where several go together: -1, 0 or 1. */
  readonly side?: number
}
/** Says of a figure what it strikes with. */
export const strikesWith = (body: Joint, ...all: readonly Reach[]): void => { ((body.userData['reaches'] ??= []) as Reach[]).push(...all) }
export const reachesOf = (body: Joint): readonly Reach[] => (body.userData['reaches'] as readonly Reach[] | undefined) ?? []

/** A row of knots from the root at x = 0 to the end at x = -long, `girth` at each part of it. */
export const straight = (long: number, girth: (u: number) => number, n = 30, deep: (u: number) => number = girth): Knot[] =>
  Array.from({ length: n + 1 }, (_, i): Knot => [-(i / n) * long, 0, 0, Math.max(.05, girth(i / n)), Math.max(.05, deep(i / n))])

/** What is left of its girth at a part of it, so that both its ends are round: the last `end` of it, and the very root. */
export const blunt = (u: number, end = .06): number => Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 1 + end) / end) ** 2) * Math.max(0, 1 - Math.max(0, 1 - u / .03) ** 2))

const HEAD = new T.Vector3(1, 0, 0)
/** Two rows of suckers down it, each a pale ring round a dark well that looks at us, `at` those places on it, on a skin of that girth. */
export function studs(beads: Joint, at: readonly number[], girth: (s: number) => number, ring: string, well: string, most = 1.7): void {
  beads.cups(at.flatMap(s => [-1, 1].map((row): Cup => {
    const g = girth(s)
    return { x: -s + row * .8, y: row * g * .4, z: g * .74, r: Math.min(most, g * .36), face: new T.Vector3(0, row * .4, .92).normalize(), way: HEAD }
  })), ring, well)
}

type Drawn = Pick<Reach, 'long' | 'root' | 'end' | 'beads'>
type Corner = { readonly j: Joint; readonly at: Float32Array; readonly facing: Float32Array; readonly outward: Float32Array | null; readonly mid: Float32Array; readonly g: T.BufferGeometry }

/** Lays a skin that is drawn straight, and what sits on it, along any line, and draws it out to that line's length. */
export function drawnOut(skin: Joint, beads: Joint | null, { long, root, end, beads: middles = [] }: Drawn) {
  let frames = new Float64Array(0), corners: readonly Corner[] = [], laid = false
  const midOf = (on: Joint, s: number) => on === skin || !middles.length ? s : middles.reduce((a, b) => Math.abs(b - s) < Math.abs(a - s) ? b : a)
  /** `line`: evenly spaced, root first, in the frame the skin's joint stands in; `k` of that frame to one unit of the drawing; `swell` its girth. */
  return (line: readonly T.Vector3[], k: number, swell: number): void => {
    // Nine numbers a step: which way is back to its root, up and near.
    const n = line.length - 1
    if (frames.length !== 9 * (n + 1)) frames = new Float64Array(9 * (n + 1))
    let all = 0, ux = 0, uy = 1
    for (let i = 0; i <= n; i++) {
      const a = line[Math.max(0, i - 1)]!, b = line[Math.min(n, i + 1)]!, d = a.distanceTo(b) || 1
      const [hx, hy, hz] = [(a.x - b.x) / d, (a.y - b.y) / d, (a.z - b.z) / d], flat = Math.hypot(hx, hy)
      // Where it comes straight at us its back stays where it was.
      if (flat > .05) [ux, uy] = [-hy / flat, hx / flat]
      frames.set([hx, hy, hz, ux, uy, 0, -hz * uy, hz * ux, hx * uy - hy * ux], 9 * i)
      if (i) all += line[i]!.distanceTo(line[i - 1]!)
    }
    const far = all / k
    // It is what lies between its root and its end that gives; those two only where there is no room for them.
    const near = Math.min(root, .2 * far), tip = Math.min(end, .55 * far), [a0, a1, a2] = [near / root, (far - near - tip) / (long - root - end), tip / end]
    const place = (s: number) => s <= root ? s * a0 : s >= long - end ? far - (long - s) * a2 : near + (s - root) * a1
    /** Where a corner drawn at x, y, z goes, and which way is back, up and near there. */
    const at = new Float64Array(12)
    const put = (on: Joint, x: number, y: number, z: number, mid: number) => {
      const s = place(mid) + (-x - mid) * swell * Math.min(1, Math.max(.75, mid <= root ? a0 : mid >= long - end ? a2 : a1)), q = Math.min(1, Math.max(0, s / far)) * n, a = Math.min(n - 1, Math.floor(q)), v = q - a
      const over = (Math.min(far, Math.max(0, s)) - s) * k, p = line[a]!, r = line[a + 1]!
      for (let c = 0; c < 9; c++) at[3 + c] = lerp(frames[9 * a + c]!, frames[9 * a + 9 + c]!, v)
      const up = y * k * swell, out = z * k * swell
      at[0] = lerp(p.x, r.x, v) + at[3]! * over + at[6]! * up + at[9]! * out
      at[1] = lerp(p.y, r.y, v) + at[4]! * over + at[7]! * up + at[10]! * out
      at[2] = lerp(p.z, r.z, v) + at[5]! * over + at[8]! * up + at[11]! * out
    }
    const parts = beads ? [skin, beads] : [skin]
    if (skin.flat) {
      // The flat drawing has no mesh. It is laid once, at rest.
      if (!laid) for (const j of parts) j.deform((x, y, z) => { put(j, x, y, z, midOf(j, -x)); return [at[0]!, at[1]!, at[2]!] })
      laid = true
      return
    }
    if (!corners.length) corners = parts.flatMap((j): Corner[] => {
      const mesh = j.children.find((c): c is T.Mesh<T.BufferGeometry> => c instanceof T.Mesh)
      if (!mesh) return []
      mesh.traverse(node => { node.frustumCulled = false })
      const g = mesh.geometry, from = g.getAttribute('position').array.slice() as Float32Array, N = g.getAttribute('normal'), O = g.getAttribute('outward')
      return [{ j, g, at: from, mid: Float32Array.from({ length: from.length / 3 }, (_, i) => midOf(j, -from[3 * i]!)), facing: N.array.slice() as Float32Array, outward: O === N ? null : O.array.slice() as Float32Array }]
    })
    for (const { j: on, g, at: from, mid, facing, outward } of corners) {
      const P = g.getAttribute('position'), N = g.getAttribute('normal'), O = g.getAttribute('outward')
      const to = P.array, turned = N.array, out = O.array
      for (let i = 0; i < mid.length; i++) {
        const j = 3 * i
        put(on, from[j]!, from[j + 1]!, from[j + 2]!, mid[i]!)
        for (let c = 0; c < 3; c++) {
          to[j + c] = at[c]!
          turned[j + c] = at[3 + c]! * facing[j]! + at[6 + c]! * facing[j + 1]! + at[9 + c]! * facing[j + 2]!
          if (outward !== null) out[j + c] = at[3 + c]! * outward[j]! + at[6 + c]! * outward[j + 1]! + at[9 + c]! * outward[j + 2]!
        }
      }
      P.needsUpdate = N.needsUpdate = O.needsUpdate = true
    }
  }
}

/** The one that goes out, made in the figure's own skin and ink, and hung on nothing yet. */
export function reaching(of: Reach, skin: T.Material, ink: string) {
  const root = new Joint(false), beads = root.joint()
  root.smooth = beads.smooth = true
  of.draw(root, beads)
  root.build(skin)
  outlineHull(root, ink)
  return { of, root, lay: drawnOut(root, beads, of) }
}
