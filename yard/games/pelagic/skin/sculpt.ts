import * as T from 'three'
import { p } from './palette.ts'

export type Knot = [x: number, y: number, z: number, radius: number, thickness?: number]
export type XY = [number, number]
export type V = [number, number, number]
const { sin, cos, PI } = Math

// Display-space pigments. The highlights have a narrow white crest, like wet nacre.
// Finish 1 is a luminous pigment, 2 the chromatophores, 3-5 the skin patterns.
export function skin(soft = false, detail = true) {
  return new T.ShaderMaterial({
    transparent: soft,
    uniforms: { time: { value: 0 }, dim: { value: 0 }, mist: { value: 0 }, water: { value: new T.Color(p.deep).convertLinearToSRGB() } },
    vertexShader:`
      attribute vec4 pigment;
      varying vec4 dye;
      varying vec3 N, pos;
      void main(){
        N=normalMatrix*normal;
        dye=pigment;
        pos=position;
        vec4 view = modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*view;
        if (projectionMatrix[3][3] == 0.) gl_Position.x = view.x;
      }`,
    fragmentShader:`
      uniform float time,dim,mist;
      uniform vec3 water;
      varying vec4 dye;
      varying vec3 N,pos;
      float spots(vec2 pt, float r){
        vec2 grid=floor(pt);
        vec2 rand=fract(sin(vec2(dot(grid,vec2(41.7,17.3)),dot(grid,vec2(31.1,59.1))))*274.4);
        float s=length(fract(pt)-.28-.43*rand);
        return 1.-smoothstep(r*.5,r,s/(.24+rand.y));
      }
      void main(){
        vec3 n=normalize(N);
        vec3 c=dye.rgb;
        float f=dye.a;
        if(f>2.5 && f<4.5){
          vec2 field=(pos.xy+pos.z*vec2(.42,-.31));
          float strength=${detail ? '1.' : '.64'};
          if(f<3.5){
            c=mix(c,vec3(.36,.19,.34),.42*strength*spots(field*.146,.28));
            c=mix(c,vec3(.85,.73,.81),.47*strength*spots(field*.28,.165));
          }else{
            c=mix(c,vec3(.17,.26,.24),.66*strength*spots(field*.134,.43));
            c=mix(c,vec3(.8,.86,.68),.32*strength*spots(field*.32,.225));
          }
        }
        if(f>4.5 && f<5.5) c+=.046*sin(pos.x*1.8+pos.y*.45);
        vec3 l=normalize(vec3(-.42,.87,.54));
        float nl=dot(n,l);
        float rim=pow(1.-abs(n.z),2.2);
        float face=clamp(.53+.53*nl,0.,1.);
        vec3 lit=c*(.54+.53*face)+vec3(.044,.018,.096)*(1.-face);
        lit+=vec3(.11,.105,.125)*smoothstep(.62,1.,nl);
        lit+=vec3(.10,.12,.06)*smoothstep(.58,1.,-n.y);
        float spec=max(0.,dot(n,normalize(l+vec3(0.,0.,1.))));
        lit+=(.095*pow(spec,12.)+.41*pow(spec,100.))*((f>2.5 && f<3.5) ? .38 : 1.);
        vec3 edge=mix(vec3(.97,.91,1.),vec3(.88,1.,.65),smoothstep(-.3,.45,n.y));
        lit=mix(lit,edge,rim*.82);
        if(f>.5 && f<1.5) lit=mix(lit,c,.89);
        if(f>1.5 && f<2.5) lit=mix(vec3(.87,.81,.85),lit,.74+.26*cos(time*5.+pos.x*.32));
        if(f>5.5) lit=c*(.83+.21*nl)+rim*vec3(.12,.08,.17);
        if(f>6.5) lit=c*(.84+.18*nl)+.04*pow(spec,9.)+rim*vec3(.1,.11,.08);
        gl_FragColor=vec4(mix(lit,water,max(dim*.73,mist)),${soft ? ".94-.86*rim" : "1."});
      }`
  })
}

// Bevels share positions but have separate normals for each flat face.
// Average them for the hull alone, so a fin expands without splitting.
function bevelNormals(g: T.ExtrudeGeometry) {
  const pos = g.getAttribute('position'), normal = g.getAttribute('normal')
  const at = new Map<string, T.Vector3>()
  const joined: T.Vector3[] = []
  for (let i = 0; i < pos.count; i++) {
    const key = [pos.getX(i), pos.getY(i), pos.getZ(i)].join(',')
    const sum = at.get(key) ?? new T.Vector3()
    sum.add(new T.Vector3().fromBufferAttribute(normal, i))
    joined.push(sum)
    at.set(key, sum)
  }
  return joined
}

// Distant rocks and lights keep the segments along the silhouette, with one ring
// facing the viewer for the lit shoulder. The back tapers to a single point.
function distanceOval(sides: number) {
  const small = sides <= 6
  const points = [0, 0, 1, 0, 0, -1]
  const indices = []
  for (let i = 0; i < sides; i++) {
    const angle = 2 * PI * i / sides
    const x = cos(angle), y = sin(angle)
    const a = 2 + 2 * i, b = 2 + 2 * ((i + 1) % sides)
    if (small) {
      const j = 2+i, k = 2+(i+1)%sides
      points.push(x,y,0)
      indices.push(0,j,k,1,k,j)
    } else {
      points.push(x, y, 0, x * .76, y * .76, .65)
      indices.push(0, a+1, b+1, a+1, a, b, a+1, b, b+1, 1, b, a)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(points, 3))
  g.setIndex(indices)
  return g
}

// A joint is a single indexed mesh, including all the marks and small
// structures that travel with the joint. All lengths are in model units.
export class Joint extends T.Group {
  private xyz: number[] = []
  private normal: number[] = []
  private bevels = new Map<number, T.Vector3>()
  private pigment: number[] = []
  private triangles: number[] = []
  /** Those no outline can ever show behind: what lies in the middle of an eye, and the cups that are turned to us. */
  private inner: number[] = []
  distant = false
  /** One seen larger than any other: no corner of it shows. Its joints are so too. */
  smooth = false
  /** The other way it can lie, as `bends` laid it. */
  protected bent: Bend | null = null
  /** It is a flat drawing's (profile.ts), where no part of it can lie half over another. */
  readonly flat: boolean = false
  detail: boolean
  constructor(detail = true) { super(); this.detail = detail }
  joint(x = 0, y = 0, z = 0) {
    const j = new Joint(this.detail)
    j.smooth = this.smooth
    j.position.set(x, y, z)
    this.add(j)
    return j
  }
  build(mat: T.Material) {
    this.traverse(j => {
      if (!(j instanceof Joint) || !j.xyz.length) return
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(j.xyz, 3))
      const normal = new T.Float32BufferAttribute(j.normal, 3)
      const outward = j.bevels.size ? normal.clone() : normal
      for (const [i, v] of j.bevels) outward.setXYZ(i, v.x, v.y, v.z)
      j.bevels.clear()
      g.setAttribute('normal', normal)
      g.setAttribute('outward', outward)
      g.setAttribute('pigment', new T.Float32BufferAttribute(j.pigment, 4))
      g.setIndex(j.triangles.concat(j.inner))
      g.userData['outlined'] = j.triangles.length
      j.add(new T.Mesh(g, mat))
      j.xyz = []; j.normal = []; j.pigment = []; j.triangles = []; j.inner = []
    })
  }
  /** All of it that is there runs along one line; it can lie along another too (`lies`), and whatever hangs on it goes with it. */
  bends(from: readonly Knot[], to: readonly Knot[]) { this.bent = bend(from, to) }
  /**
   * How far it has gone over to its other line, 0 to 1; how much of it is pale, from its end inward; and how pale the rest
   * is. Costs nothing while none of them changes.
   */
  lies(over: number, tip: number, wan: number) {
    const mesh = this.children.find((c): c is T.Mesh<T.BufferGeometry> => c instanceof T.Mesh)
    if (!mesh || !this.lain && !over && !tip && !wan) return
    const g = mesh.geometry, { bent } = this, all = this.lain ??= { over: 0, tip: 0, wan: 0, of: layings(g, bent) }
    if (bent && Math.abs(all.over - over) > .001) {
      all.over = over
      for (const [name, [rest, other]] of Object.entries(all.of.lines)) {
        const at = g.getAttribute(name) as T.BufferAttribute, to = at.array
        for (let i = 0; i < to.length; i++) to[i] = rest[i]! + (other[i]! - rest[i]!) * over
        at.needsUpdate = true
      }
      for (const j of this.children) if (j instanceof Joint) {
        const rest = j.userData['rest'] as T.Vector3 | undefined ?? (j.userData['rest'] = j.position.clone())
        j.position.copy(rest).lerp(bent.at(rest).v, over)
      }
    }
    if (Math.abs(all.tip - tip) + Math.abs(all.wan - wan) > .001) {
      Object.assign(all, { tip, wan })
      const at = g.getAttribute('pigment') as T.BufferAttribute, to = at.array, { pigment: was, along } = all.of
      for (let i = 0; i < along.length; i++) {
        const k = Math.max(wan, WAN.most * paleAt(along[i]!, tip))
        for (let n = 0; n < 3; n++) to[4 * i + n] = was[4 * i + n]! + (WAN.ink[n]! - was[4 * i + n]!) * k
      }
      at.needsUpdate = true
    }
  }
  /** How much of its colour a corner of it still has, 0 to 1. */
  colourAt(corner: number): number {
    if (!this.lain) return 1
    const { tip, wan, of } = this.lain
    return 1 - Math.min(1, Math.max(wan, WAN.most * paleAt(of.along[corner] ?? 0, tip)) / WAN.most)
  }
  private lain: { over: number, tip: number, wan: number, readonly of: ReturnType<typeof layings> } | null = null
  /** `under`: how much of its underside's colour each corner has, where that is not the side that lies below. */
  paint(g: T.BufferGeometry, color: string, finish = 0, underside?: string, under?: readonly number[], to = this.triangles) {
    const v = g.getAttribute('position'), n = g.getAttribute('normal')
    const top = new T.Color(color).convertLinearToSRGB(), base = underside ? new T.Color(underside).convertLinearToSRGB() : top
    const offset = this.xyz.length / 3, ink = new T.Color()
    if (g instanceof T.ExtrudeGeometry) {
      bevelNormals(g).forEach((dir, i) => this.bevels.set(i + offset, dir))
    }
    for (let i = 0; i < v.count; i++) {
      this.xyz.push(v.getX(i), v.getY(i), v.getZ(i))
      this.normal.push(n.getX(i), n.getY(i), n.getZ(i))
      ink.copy(top).lerp(base, under?.[i] ?? T.MathUtils.smoothstep(-n.getY(i), .16, .55))
      this.pigment.push(ink.r, ink.g, ink.b, finish)
    }
    if (g.index) for (const i of g.index.array) to.push(offset + i)
    else for (let i = 0; i < v.count; i++) to.push(offset + i)
    g.dispose()
  }
  oval(color: string, x: number, y: number, z: number, a: number, b = a, c = a, roll = 0, finish = 0, belly?: string) {
    const k = Math.max(a, b, c)
    const div = this.detail ? (k < 2 ? 10 : k < 7 ? 18 : 36) : this.smooth ? (k < 2 ? 8 : k < 10 ? 16 : k < 20 ? 24 : 28) : (k < 2 ? 5 : k < 7 ? 10 : 16)
    const small = !this.detail && k < (this.smooth ? 1 : 2.6)
    // Of what shines flat in a round eye only the half before its middle is ever seen.
    const half = this.smooth && !this.detail && finish === 1
    const ball = half ? new T.SphereGeometry(1, k < 2 ? 8 : 16, k < 2 ? 2 : 4, 0, 2 * PI, 0, PI / 2).rotateX(PI / 2) : this.distant || small ? distanceOval(k < 2 ? 5 : k < 25 ? 6 : 11) :
      new T.SphereGeometry(1, div, div / 2 + (this.detail ? 1 : 0))
    this.paint(ball.scale(a, b, c).rotateZ(roll).translate(x, y, z), color, finish, belly, undefined, half ? this.inner : this.triangles)
  }
  deform(map: (x: number, y: number, z: number) => V) {
    for (let i = 0; i < this.xyz.length; i += 3) {
      const [x, y, z] = map(this.xyz[i]!, this.xyz[i + 1]!, this.xyz[i + 2]!)
      this.xyz[i] = x
      this.xyz[i + 1] = y
      this.xyz[i + 2] = z
    }
  }
  // A fin with a rounded leading edge, thin enough to read in profile.
  fin(color: string, path: XY[], z = 0, depth = 1, finish = 0) {
    const outline = new T.Shape(path.map(pt => new T.Vector2(...pt)))
    this.paint(new T.ExtrudeGeometry(outline, { depth, bevelSegments: this.detail ? 2 : 1, bevelThickness: depth * .46, bevelSize: depth * .41 })
      .translate(0, 0, z - depth / 2), color, finish)
  }
  // `cups`: the side of its line an arm's cups sit on, and its belly's colour with them, half turned to us.
  tube(color: string, path: Knot[], finish = 0, belly?: string, steps = 4, cups: 1 | -1 | 0 = 0) {
    const line = new T.CatmullRomCurve3(path.map(([x, y, z]) => new T.Vector3(x, y, z)))
    const rows = (path.length - 1) * (this.distant ? 2 : this.detail ? steps : Math.ceil(steps * .45))
    const facets = this.distant ? (path[0]![3] < 3 ? 4 : 6) : path[0]![3] < 2 ? (this.detail ? 9 : 4) : (this.detail ? 20 : this.smooth ? (path.some(k => k[3] > 24) ? 18 : 10) : 8)
    const xyz: number[] = [], idx: number[] = [], under: number[] = []
    for (let i = 0; i <= rows; i++) {
      const t = i / rows, center = line.getPoint(t), tangent = line.getTangent(t)
      const up = new T.Vector3(-tangent.y, tangent.x, 0).normalize()
      const front = new T.Vector3().crossVectors(tangent, up)
      const q = t * (path.length - 1), j = Math.min(Math.floor(q), path.length - 2)
      const a = path[j]!, b = path[j + 1]!
      const r = Math.max(.015, T.MathUtils.lerp(a[3], b[3], q - j))
      const depth = Math.max(.015, T.MathUtils.lerp(a[4] ?? a[3], b[4] ?? b[3], q - j))
      for (let k = 0; k < facets; k++) {
        const angle = k * 2 * PI / facets
        const v = center.clone().addScaledVector(up, r * cos(angle)).addScaledVector(front, depth * sin(angle))
        const m = xyz.length / 3, n = k === facets - 1 ? m + 1 - facets : m + 1
        xyz.push(v.x, v.y, v.z)
        if (cups) under.push(T.MathUtils.smoothstep(cos(angle) * -cups * CUPS.side + sin(angle) * CUPS.front, .05, .8) * T.MathUtils.smoothstep(t, .04, .3))
        if (i) idx.push(m - facets, n - facets, m, m, n - facets, n)
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3)); g.setIndex(idx); g.computeVertexNormals()
    this.paint(g, color, finish, belly, cups ? under : undefined)
    return line
  }
  /** Cups on an arm: each a ring round a dark well, open the way it faces. */
  cups(cups: readonly Cup[], ring: string, well: string) {
    const [pale, dark] = [ring, well].map(c => new T.Color(c).convertLinearToSRGB()) as [T.Color, T.Color]
    const across = new T.Vector3(), over = new T.Vector3(), at = new T.Vector3(), n = new T.Vector3()
    for (const { x, y, z, r, face, way } of cups) {
      across.copy(way).cross(face).normalize()
      over.copy(face).cross(across)
      // From where it sits on the arm up to its lip, and down into the well; the foot of one that faces us nobody sees.
      const ours = face.z > .8, to = ours ? this.inner : this.triangles
      const rings = ([[1, -.3, .2, pale], [.94, .3, .9, pale], [.34, .14, 1, dark]] as const).slice(ours || r < .9 && !this.detail ? 1 : 0)
      const sides = this.detail ? 14 : r > 1.2 ? 7 : 5, first = this.xyz.length / 3, last = first + (rings.length - 1) * sides
      for (const [wide, high, turned, color] of rings) for (let k = 0; k < sides; k++) {
        const a = 2 * PI * k / sides
        n.copy(across).multiplyScalar(cos(a)).addScaledVector(over, sin(a))
        at.set(x, y, z).addScaledVector(n, wide * r).addScaledVector(face, high * r)
        n.multiplyScalar(1 - turned).addScaledVector(face, turned).normalize()
        this.xyz.push(at.x, at.y, at.z)
        this.normal.push(n.x, n.y, n.z)
        this.pigment.push(color.r, color.g, color.b, 1)
      }
      for (let k = 0; k < sides; k++) {
        const l = (k + 1) % sides
        for (let row = first; row < last; row += sides) to.push(row + k, row + l, row + sides + k, row + sides + k, row + l, row + sides + l)
        if (k > 1) to.push(last, last + k - 1, last + k)
      }
    }
  }
  /** The upper lid of an eye of this size, down, and the lash along its edge: turned back about its own width it is up. */
  lid(color: string, r: number, finish: number, belly: string, lash: string) {
    this.paint(new T.SphereGeometry(1, 14, 6, 0, 2 * PI, 0, PI / 2).rotateX(LID).scale(r * 1.05, r, r), color, finish, belly)
    this.tube(lash, lashOf(r), 1)
  }
}

/** What is left of the colour of an arm of Maren's without strength, and how far it has gone there. */
export const WAN = { color: '#edf3f2', ink: new T.Color('#edf3f2').convertLinearToSRGB().toArray(), most: .95 } as const
/** Whether what lies `along` of the way from an arm's root to its end is pale, where `tip` of it is, from its end inward. */
const paleAt = (along: number, tip: number) => T.MathUtils.smoothstep(along, 1 - 1.14 * tip, 1.14 - 1.14 * tip)

/** From one line to another with as many knots: where a point beside the first lies beside the second, and how what points somewhere there is turned. */
export type Bend = { at(v: T.Vector3): { readonly v: T.Vector3, readonly turn: T.Quaternion, /** How much thinner it is there. */ readonly k: number, /** How far along what is seen of it. */ readonly along: number } }
const FINE = 72
function bend(from: readonly Knot[], to: readonly Knot[]): Bend {
  const line = (knots: readonly Knot[]) => {
    const curve = new T.CatmullRomCurve3(knots.map(([x, y, z]) => new T.Vector3(x, y, z))), n = knots.length - 1
    return Array.from({ length: FINE + 1 }, (_, i) => {
      const u = i / FINE, k = Math.min(n - 1, Math.floor(u * n)), way = curve.getTangent(u)
      const up = new T.Vector3(-way.y, way.x, 0).normalize(), front = new T.Vector3().crossVectors(way, up).normalize()
      return { at: curve.getPoint(u), r: Math.max(.05, T.MathUtils.lerp(knots[k]![3], knots[k + 1]![3], u * n - k)), turn: new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(way, up, front)) }
    })
  }
  const [a, b] = [line(from), line(to)], far = [0]
  for (let i = 1; i < a.length; i++) far.push(far[i - 1]! + a[i]!.at.distanceTo(a[i - 1]!.at))
  return {
    at(v) {
      let i = 0, near = Infinity
      // Beside a line that rolls up, the turn it lies on is the one it is as far from as that is thick.
      a.forEach((q, n) => { const d = q.at.distanceTo(v) / (q.r + 1); if (d < near) [near, i] = [d, n] })
      const [p, q] = [a[i]!, b[i]!], k = q.r / p.r, turn = q.turn.clone().multiply(p.turn.clone().invert())
      // Its first sixth is under her skin.
      return { v: v.clone().sub(p.at).multiplyScalar(k).applyQuaternion(turn).add(q.at), turn, k, along: Math.max(0, (far[i]! / far.at(-1)! - .16) / .84) }
    },
  }
}
/** Each corner of a drawing as it lies and as it would lie bent, how far along it is, and its own colours. */
function layings(g: T.BufferGeometry, by: Bend | null) {
  const pigment = Float32Array.from(g.getAttribute('pigment').array), points = g.getAttribute('position'), at = new T.Vector3()
  const to = Array.from({ length: points.count }, (_, i) => by?.at(at.fromBufferAttribute(points, i).clone()))
  const lines = !by ? {} : Object.fromEntries(['position', 'normal', 'outward'].map(name => {
    const all = g.getAttribute(name), rest = Float32Array.from(all.array), other = new Float32Array(rest.length)
    to.forEach((q, i) => (name === 'position' ? q!.v : at.fromBufferAttribute(all, i).applyQuaternion(q!.turn)).toArray(other, 3 * i))
    return [name, [rest, other] as const]
  }))
  return { lines, pigment, along: to.map(q => q?.along ?? 0) }
}

/** How far a lid that is down has come past the middle of the eye, as an angle on it. */
const LID = .5
export const lashOf = (r: number) => [0, .25, .5, .75, 1].map((v): Knot => {
  const a = PI * v
  return [r * 1.07 * Math.cos(a), -r * 1.02 * Math.sin(LID) * Math.sin(a), r * 1.02 * Math.cos(LID) * Math.sin(a), r * (.036 + .064 * Math.sin(a))]
})
/** How far the side of an arm that has its cups is turned to its line's side, and to us. */
export const CUPS = { side: .74, front: .67 }
/** A cup: its middle and half its width, where it opens to, and the way the arm runs there. */
export type Cup = { readonly x: number, readonly y: number, readonly z: number, readonly r: number, readonly face: T.Vector3, readonly way: T.Vector3 }

export function eye(j: Joint, x: number, y: number, z: number, r: number, iris: string, bar = false) {
  j.oval(p.pupil, x, y, z, r * 1.12, r * 1.06, r * .64)
  j.oval(iris, x + .04 * r, y, z + .23 * r, r * .94, r * .93, r * .58, 0, 1)
  j.oval(p.pupil, x + .14 * r, y, z + .55 * r, r * .755, r * (bar ? .28 : .79), r * .39, 0, 1)
  j.oval(p.foam, x - .22 * r, y + .21 * r, z + .92 * r, r * .16, r * .12, r * .06, .28, 1)
  if (j.detail) j.oval(p.foam, x + .57 * r, y - .08 * r, z + .89 * r, r * .055, r * .055, r * .03, 0, 1)
}

// Draw only the back faces of a slightly wider silhouette. Keep them behind
// all the joints so there are no seams between an arm and its suckers.
export function outlineHull(root: Joint, ink: string) {
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: { ink: { value: new T.Color(ink).convertLinearToSRGB() } },
    vertexShader: `
      attribute vec3 outward;
      void main() {
        vec3 n = normalize(normalMatrix * outward);
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        // The still camera measures in design pixels, the shell in a five-unit high view.
        float height = 2. / projectionMatrix[1][1];
        float width = height < 10. ? .019 : 1.6;
        p.xy += n.xy * vec2(projectionMatrix[0][0], projectionMatrix[1][1]) * width;
        p.z = height < 10. ? .999 * p.w : (projectionMatrix * vec4(0.,0.,-4260.,1.)).z;
        gl_Position = p;
      }`,
    fragmentShader: `
      uniform vec3 ink;
      void main() { gl_FragColor = vec4(ink, 1.); }`
  })
  const parts: T.Mesh[] = []
  root.traverse(node => { if (node instanceof T.Mesh) parts.push(node) })
  for (const part of parts) {
    const { attributes, index, userData } = part.geometry, line = new T.BufferGeometry()
    if (userData['outlined'] === 0) continue
    Object.assign(line.attributes, attributes)
    line.setIndex(index)
    line.setDrawRange(0, userData['outlined'] ?? Infinity)
    part.add(new T.Mesh(line, material))
  }
}
