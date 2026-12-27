// One person on the stage: what he does next, and when a new drawing is due.
// Twelve moments a second at most, and a new drawing only if some joint has gone most of a pixel: he is still, or he moves.
import { Raster } from './raster.js'; import { Figure } from './body.js'; import { blank, POSES, ACTS, stand, walk } from './pose.js'
import { clamp, smooth, rng, len, sub, mix } from './math.js'
export const FPS = 12, W = 128, H = 156, GROUND = 147
// when each of the old ways goes and each of the new ones comes, as shares of the way
const GOES = { sniff: 0.42, belly: 0.5, phone: 0.58, slump: 0.5, hitch: 0.62, nose: 0.68, sigh: 0.75, yawn: 0.82, neck: 0.9 }
const COMES = { nod: 0.06, shoulder: 0.14, knuckles: 0.2, collar: 0.3, fold: 0.34, leanBack: 0.44, coin: 0.5, look: 0.58 }
export const weight = (name, t) => (name in GOES ? 1.15 * (1 - smooth(t / GOES[name])) : name in COMES ? 1.3 * smooth((t - COMES[name]) / (1.02 - COMES[name])) : 0.4 - 0.1 * t)
const share = new Raster(W, H, GROUND), pen = new Figure(share)
export class Actor {
  // make: t => person. t: 0 to 1
  constructor(make, t = 0, seed = 1) { Object.assign(this, { make, t, want: t, time: 0, rnd: rng(seed), seed: seed * 1.37, pose: null, at: 0, rest: 1.2, last: [], go: null, gear: {}, buf: new Uint8ClampedArray(W * H * 4), pts: null, face: '', drawn: 0, moved: 0, white: 0, yaw: 0, still: false }); this.dirty = true }
  play(name) { this.pose = name; this.at = 0; this.last = [name, ...this.last].slice(0, 3) }
  pick() {
    const list = Object.keys(POSES).filter((n) => POSES[n].kind !== 'end' && !this.last.includes(n)), w = list.map((n) => weight(n, this.t)); let k = this.rnd() * w.reduce((a, b) => a + b, 0)
    return list[w.findIndex((x) => (k -= x) <= 0)] || list[0]
  }
  // walk on for a while, and on the way become who one is at `to`
  walkTo(to, sec = 1.7) { this.go = { from: this.t, to, sec, at: 0 }; this.pose = null }
  // look back the way he came, and turn round again
  turnTo(to, sec = 2.2) { this.go = { from: this.t, to, sec, at: 0, turn: true }; this.pose = null }
  tick() {
    const dt = 1 / FPS; this.time += dt
    const ch = blank(); let style = smooth(this.t); this.moved = 0
    if (this.go) {
      const g = this.go; g.at += dt
      if (g.turn) {
        const a = smooth(g.at / 0.6), b = smooth((g.at - g.sec + 0.7) / 0.6), k = a - b, step = Math.max(Math.sin(Math.PI * Math.min(1, g.at / 0.6)), Math.sin(Math.PI * clamp((g.at - g.sec + 0.7) / 0.6)))
        this.t = mix(g.from, g.to, smooth((g.at - 0.3) / (g.sec - 0.6))); stand(ch, this.time, smooth(this.t), this.seed); ch.yaw -= 178 * k; ch.headYaw -= 24 * (a * (1 - a) * 4 + b * (1 - b) * 4); const f = Math.floor(g.at * 5) % 2; ch.foot[f].lift += 2.2 * step; ch.foot[f].pitch += 8 * step; ch.dip -= 0.7 * step
        if (g.at >= g.sec) { this.t = g.to; this.go = null; this.rest = 0.6 + this.rnd() }
        ch.yaw += this.yaw; return this.show(ch)
      }
      const w = smooth(g.at / 0.3) * smooth((g.sec - g.at) / 0.3)
      this.t = mix(g.from, g.to, smooth((g.at - 0.3) / (g.sec - 0.7))); style = smooth(this.t)
      g.p = (g.p || 0) + dt / mix(0.95, 0.78, style); const round = walk(ch, g.p % 1, style, w); this.moved = round * dt / mix(0.95, 0.78, style) * w * Math.sin(70 * Math.PI / 180)
      if (g.at >= g.sec) { this.t = g.to; this.go = null; this.rest = 0.8 + this.rnd(); this.time = Math.ceil(this.time) }
    } else {
      stand(ch, this.time, style, this.seed)
      if (this.pose) { const p = POSES[this.pose] || ACTS[this.pose]; this.at += dt; p.run(ch, this.at, p.T, this.t); if (this.at >= p.T) { this.pose = null; this.rest = mix(0.8, 1.6, this.t) + this.rnd() * mix(2.2, 2.6, this.t) } }
      else if (!this.still && (this.rest -= dt) <= 0) this.play(this.pick())
    }
    ch.yaw += this.yaw
    return this.show(ch)
  }
  show(ch) {
    const person = this.make(this.t, this.gear), pts = pen.plan(person, ch), e = ch.face, q = (x) => Math.round(x * 3)
    const lid = clamp(e.lid * person.N.lid, 0, 1.3), face = [lid < 0.22 ? 0 : lid < 0.68 ? 1 : lid < 1.12 ? 2 : 3, e.gx, q(e.brow), q(e.browA), q(e.mouth.l || 0), q(e.mouth.r || 0), q(e.mouth.open || 0), ch.coin ? ch.coin.y + '/' + ch.coin.spin : '', ch.arm.map((a) => !!(a && a.w > 0.35)), Math.round(ch.lie), !!ch.chair, !!ch.hold, !!ch.noSign].join()
    const far = !this.pts || this.dirty || Math.max(...pts.map((p, i) => len(sub(p, this.pts[i])))) > 0.8
    if (!far && face === this.face && !this.whiteWas && !this.white) return false
    if (far) { this.pts = pts; this.held = ch } else this.held = { ...this.held, face: ch.face, coin: ch.coin }
    this.face = face; this.dirty = false; this.drawn++
    const t0 = performance.now(), ramps = pen.draw(person, this.held); share.paint(this.buf, ramps)
    this.whiteWas = this.white
    if (this.white) { this.white--; for (let i = 0; i < this.buf.length; i += 4) if (this.buf[i + 3]) { const l = this.buf[i] + this.buf[i + 1] + this.buf[i + 2] < 190 ? 0 : 1; this.buf[i] = l ? 240 : 40; this.buf[i + 1] = l ? 232 : 34; this.buf[i + 2] = l ? 214 : 40 } }
    this.ms = performance.now() - t0
    return true
  }
}
// One still picture, for the lab and for counting.
export function still(person, ch = null) { const c = ch || (() => { const c = blank(); stand(c, 0.5, 0.5); return c })(), out = new Uint8ClampedArray(W * H * 4); share.paint(out, pen.draw(person, c)); return out }
// Only what is made of stuffs that `bare` does not have: a piece of gear by itself.
export function only(person, bare) { still(bare); const had = [...pen.mats], out = still(person), mats = pen.mats; for (let i = 0; i < share.idx.length; i++) if (share.idx[i] && had.includes(mats[(share.idx[i] - 1) >> 3])) out[i * 4 + 3] = 0; return out }
