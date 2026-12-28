// The Temp (id `covers`), who does what whoever sits after them does. Somebody else's jacket, three sizes too large, and somebody else's badge, which is held up before the face for as long as anybody looks.
import { M, H, T, L, S, at, bv, part, rod, tip, fwd, up, glad, mk } from './strivers.js'
import { slab } from './things.js'; import { add, mix, norm, sub, mixV } from './math.js'; import { lanyard } from './people.js'
const X1 = [1, 0, 0], ease = (x) => x * x * (3 - 2 * x), own = lanyard()
// how far the badge is up: most of the time, and every four seconds he forgets it for a moment
const shows = (t) => { const u = t % 4.2; return u < 2.6 ? 1 : u < 2.8 ? 1 - ease((u - 2.6) / 0.2) : u < 3.9 ? 0 : ease((u - 3.9) / 0.3) }
export const TEMP = {
  covers: { name: 'Temp', make: () => mk(M({ shW: 10.2, chestW: 9, chestD: 0.7, armR: 3, foreR: 2.4, neckR: 3.2, neckF: 13, jawW: 0.1, chinW: 0.2, thigh: 22.6, shin: 21.8, bendUp: 6, lid: 1.2, browY: 1.2, smile: 1.2, headPitch: 1 }), { ...H.crop(), top: 2.4, strand: 0.22 },
    { top: [T.tee('a', { hem: 1.4 }), T.jacket('b', { off: 2.6, loose: 1.5, hang: 1.2, bag: 0.5, hem: 11, cuff: 1.4, gapLow: 20, gapMid: 14, name: 'borrowed' })], pants: L.chinos('p', { long: -3 }), shoes: S.run() },
    { skin: '#e8bc98', hair: '#d0a05a', brow: '#a87a44', a: '#d9a23c', b: '#7a6484', p: '#54687a', shoe: '#e9e4da', strap: '#3f7f8a', back: '#a9c4cc', mane: '#a8402c', face: '#f2cfb4', card: '#f1ece0', head: '#3f7f8a', dots: '#33241f', lips: '#b04a44' },
    [{ after(f, N, B, ch, person) { if (!ch.hold) own.after(f, N, B, ch, person) } }]),
  doing(c, t) {
    const k = shows(t), nod = Math.floor(t * 3) % 2 ? 0.7 : 0
    // The badge looks straight at us, and stands where the face is seen: in front of it, on our side.
    const place = (B) => mixV(add(B.sh[0], bv(B, 8, -9, 15)), add(B.head.at([0.6, 7.4, 3]), [0, nod, 14]), k)
    c.arm[0] = { w: 1, at: (B) => ({ p: add(place(B), [-8, -9.6, -2]), d: norm([0.5, 1, 0.3]), n: norm([0.6, 0, -1]), pole: bv(B, -1, -1, 0), curl: 70, thumb: 0.8 }) }
    // The other hand says: me.
    c.arm[1] = at(1, [-4.5, -7 + nod, 12.5], [-1, 0.25, -0.35], [0, 0.3, -1], { curl: 118, thumb: 2.4 })
    c.headYaw += mix(10, 0, k); c.bend += mix(3, -2, k); c.hipX += nod * 0.8; c.dip -= nod * 0.6; glad(c, mix(1.4, 0.8, k)); c.face.lid += mix(0.2, 0, k)
    c.hold = (f, N, B) => {
      const q = place(B), on = (name, m, x, y, w, h, z, o) => slab(f, part(f, name, m, { noShadow: true, tones: [-9, -8, 2], noLine: true, ...o }), add(q, [x, y, z]), X1, up, fwd, w, h, 0.8)
      on('pass', 'card', 0, 0, 18, 23, 0, { noLine: false }); on('pass head', 'head', 0, 9.2, 17, 3.6, 0.9); on('photo', 'back', 0, -1.8, 15, 16, 0.9)
      on('mane', 'mane', 0, -3, 12, 12.6, 1.8); on('mane top', 'mane', 0, 4, 9, 4, 1.8); on('her face', 'face', 0.4, -0.4, 6.6, 8, 2.7)
      // Two eyes, a dot each however small it is drawn, and a mouth where there is room.
      f.after.push(() => { const r = f.r, x = Math.round(r.sx(q)), y = Math.round(r.sy(add(q, [0, 0.8, 0]))), z = r.sz(q) + 5, w = Math.max(1, Math.round(r.sx(add(q, [1.6, 0, 0])) - r.sx(q))), low = Math.round(r.sy(add(q, [0, -2.6, 0]))); for (const e of [-w, w]) r.stamp(x + e, y, z, f.code('dots', 2)); if (w > 1) for (let m = 1 - w; m < w; m++) r.stamp(x + m, low, z, f.code('lips', 2)) })
      for (const s of [-1, 1]) rod(f, 'band' + s, 'strap', add(q, [s * 2, 11.4, 0]), B.head.at([s * 5, -2 + 0.1 * s, -1]), 0.5)
    }
  } },
}
