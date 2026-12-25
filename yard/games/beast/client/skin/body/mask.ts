// SCP-035's mask (figures/foes/a3_scp_035.glb): a bone of its own, `face-mask`, a finger's breadth before the bare pane of the
// man it wears, on five strands of slime (`face-cord0` at the pane to `face-cord5` in the mask). The builder (big/scp_035.ts)
// says what it does, 0 to 1 each; here it is put there. own-bones.ts has it asked once a frame, before what hangs on it is swung.
import * as THREE from "three";
import type { Stands } from "../../../../../packages/shell/src/cinema/figure/limbs.ts";
import type { OwnBones, Wearing } from "./own-bones.ts";

const V = THREE.Vector3, Q = THREE.Quaternion, X = new V(1, 0, 0), UP = new V(0, 1, 0), Z = new V(0, 0, 1);
const { sin, max, min, abs, PI } = Math;
/** `out`: at you, as far as its strands go; `loud`: before his face and larger; `soft`: on one side with his head; `offers`: between his two hands; `jolts`: struck; `off`: fallen off him, on its back on the floor; `peeks`: at a gap between the bars, talking, while he sits; `sleeps`; `runs`; `flings`: the slime of his sleeve on its way to you, `grows`: how much of it hangs there again since. */
export type Own = { time: number; out: number; loud: number; soft: number; offers: number; jolts: number; off: number; peeks: number; sleeps: number; runs: number; flings: number; grows: number; /** How far to his right the one it goes for is, and how high up him it lands, in hundredths of his height. */ far: number; high: number };
const SAYS = new WeakMap<object, Own>();
export const MASK = (him: object): Own => { const own: Own = { time: 0, out: 0, loud: 0, soft: 0, offers: 0, jolts: 0, off: 0, peeks: 0, sleeps: 0, runs: 0, flings: 0, grows: 1, far: 182, high: 66 }; SAYS.set(him, own); return own; };
/** What of it grows as it comes nearer, for the stage has no vanishing point: these bones, this much. */
const LARGE = (him: object): number => { const o = SAYS.get(him); return o === undefined ? 1 : 1 + 1.32 * max(0, o.out) + .14 * o.loud + .22 * o.peeks + .42 * o.offers + 1.5 * o.off; };
/** How far its mouth is stretched open: at you, and up from the floor. */
const GAPES = (him: object): number => { const o = SAYS.get(him); return o === undefined ? 1 : 1 + .20 * max(0, o.out) ** 3; };
/** Those who wear his body and no mask: the Hammer Down before it has him (2026-12-25; units3.ts). */
const BARES = new WeakSet<object>();
export const barefaced = (him: object): void => { BARES.add(him); };
const ITS = ["face-mask", "hang-chin", "face-cord0", "face-cord1", "face-cord2", "face-cord3", "face-cord4", "face-cord5", "hang-slime-1", "hang-slimeb-1", "hang-slime1", "hang-slimeb1"] as const;
const GROWS = ["face-mask", "hang-chin", "face-cord1", "face-cord2", "face-cord3", "face-cord4", "hang-slime-1", "hang-slimeb-1"] as const;
/** How large each of these is now: the mask, and its strands, which run together as they are drawn out. */
const grown = (him: object, name: string): readonly [number, number, number] => { const k = LARGE(him), thin = 1 - .36 * (THIN.get(him) ?? 0); if (name.startsWith("hang-slime")) { const o = SAYS.get(him), w = o === undefined ? 1 : o.flings > 0 ? 1 + .7 * o.flings : max(.04, o.grows); return [w, w, w]; } return name.startsWith("face-cord") ? [thin, thin, 1] : name === "face-mask" ? [k, k * GAPES(him), k] : [k, k, k]; };
const THIN = new WeakMap<object, number>();
const CORDS = ["face-cord0", "face-cord1", "face-cord2", "face-cord3", "face-cord4", "face-cord5"] as const, LAST = "face-cord5";
/** Where each of them lies along the strands, as the corners of a smooth line. */
const SHARE = [0, .125, .375, .625, .875, 1] as const;
const soft = (k: number): number => { const t = min(1, max(0, k)); return t * t * (3 - 2 * t); };
const turnOf = (x: number, y: number, z: number): THREE.Quaternion => new Q().setFromEuler(new THREE.Euler(x, y, z, "YXZ"));

export function mask({ him, rest, now, tall }: Wearing): OwnBones | null {
  if (BARES.has(him)) return { sizes: () => ITS.filter((n) => rest.has(n)).map((n) => [n, .0001] as const) };
  const own = SAYS.get(him);
  if (own === undefined || !["face-mask", ...CORDS].every((n) => rest.has(n))) return null;
  const R = (n: string): Stands => rest.get(n)!, N = (n: string): Stands => now.get(n)!, u = tall / 100;
  const since = (n: string): THREE.Quaternion => N(n).turn.clone().multiply(R(n).turn.clone().invert());
  /** A place that is stiff on a bone. */
  const on = (n: string, p: THREE.Vector3): THREE.Vector3 => p.clone().sub(R(n).at).applyQuaternion(since(n)).add(N(n).at);
  const ahead = R(LAST).at.clone().sub(R("face-cord0").at).normalize();
  /** Corrode: the two threads under his sleeve let go of it and fly at you, their drops first. */
  const flies = (): void => {
    const k = own.flings;
    if (k <= 0) return;
    (["hang-slime-1", "hang-slimeb-1"] as const).forEach((n, i) => {
      const s = N(n), from = s.at.clone(), to = new V((6 - own.far + 14 * i) * u, (own.high - 2 - 13 * i) * u, 24 * u), g = max(0, min(1, (k - .10 * i) / (1 - .10 * i))), at = (g_: number): THREE.Vector3 => from.clone().lerp(to, g_).addScaledVector(UP, (13 - 5 * i) * u * sin(PI * g_));
      if (g <= 0) return;
      const way = at(min(1, g + .02)).sub(at(max(0, g - .02))).normalize();
      s.at.copy(at(g)); s.turn.copy(R(n).turn).premultiply(new Q().slerpQuaternions(new Q(), new Q().setFromUnitVectors(new V(0, -1, 0), way), min(1, g * 5)));
    });
  };
  const moves = (): void => {
    const t = own.time, m = N("face-mask"), out = max(-.1, own.out), off = soft(own.off), peeks = soft(own.peeks), offers = soft(own.offers), calm = (1 - out) * (1 - off) * (1 - peeks) * (1 - offers);
    /** Goes to a place on his floor, in hundredths of his height, and looks that way. */
    const goes = (k: number, at: THREE.Vector3, turn: THREE.Quaternion, over = 0): void => { if (k <= 0) return; m.at.lerp(at, k).addScaledVector(UP, over * u * sin(PI * k)); m.turn.slerp(turn.multiply(FRONT), k); };
    const FRONT = R("face-mask").turn;
    // On him it is never quite still: it floats a little, and turns before his head does.
    const talks = max(0, sin(t * .9)) * (.5 + .5 * sin(t * 7.3));
    m.at.addScaledVector(UP, calm * u * (.35 * sin(t * 1.1) - 1.6 * own.sleeps)).addScaledVector(Z, calm * u * (.5 + .5 * sin(t * .7) + 1.0 * own.soft + 3.4 * own.loud * (1 + .25 * sin(t * 21))));
    if (t !== 0) m.turn.premultiply(turnOf(calm * (.035 * talks - .10 * own.loud + .22 * own.sleeps), calm * -.10 * sin(t * .41 + .7), calm * (.05 * sin(t * .53 + .6) + .10 * own.soft + .30 * own.sleeps)));
    // Struck it jumps on its strands and sits crooked for a moment.
    if (own.jolts > 0) { const j = own.jolts; m.at.addScaledVector(X, 2.6 * u * j).addScaledVector(UP, 1.8 * u * j).addScaledVector(Z, 2.2 * u * j); m.turn.premultiply(turnOf(-.12 * j, .34 * j, -.52 * j)); }
    if (offers > 0) goes(offers, N("fist-1").at.clone().add(N("fist1").at).multiplyScalar(.5).add(new V(-1.5 * u, (6.4 + .5 * sin(t * 1.3)) * u, 5.5 * u)), turnOf(-.10 + .05 * talks, .16, .10 + .05 * sin(t * .8)));
    // At him: first drawn back a little into the hood, then as far as his face, its own mouth open; its strands pay out behind it.
    if (out < 0) m.at.addScaledVector(Z, 30 * out * u).addScaledVector(X, -34 * out * u);
    if (out > 0) goes(out, new V(-own.far * u, own.high * u, 24 * u), turnOf(-.10, .10, .16 - .3 * sin(PI * out)), 9);
    if (peeks > 0) goes(peeks, new V((-13 + 1.6 * sin(t * .5)) * u, (45 + 1.4 * sin(t * 1.15)) * u, 27 * u), turnOf(-.04 + .11 * talks, -.24 + .16 * sin(t * .5), .14 * sin(t * .83)));
    // Off him it drops, and leans on his boot, its face to us; there it rocks until it is still.
    if (off > 0) { const k = own.off, rocks = .20 * sin(k * 9) * (1 - k); const y = m.at.y + (10.5 * u - m.at.y) * k * k; m.at.lerp(new V(-20 * u, 0, 26 * u), k).setY(y); m.turn.slerp(turnOf(-.12 + rocks, .06, .30).multiply(FRONT), min(1, k * 1.15)); }

    // ---- the strands: from the pane to the mask, sagging the more the further it is; and once it is off too: they run down from the pane to where it lies
    const a = on("crown", R("face-cord0").at), b = on("face-mask", R(LAST).at), carry = since("crown"), far = a.distanceTo(b), near = R("face-cord0").at.distanceTo(R(LAST).at);
    const line = b.clone().sub(a), over = max(0, far - near), sag = new V(-.06 * over * off, (-.10 * max(0, out) - .10 * offers + .16 * peeks) * over + (.012 * sin(t * 9) * max(0, out)) * over, (.10 * peeks + .14 * off) * over);
    const place = (k: number): THREE.Vector3 => a.clone().addScaledVector(line, k).addScaledVector(sag, 4 * k * (1 - k));
    THIN.set(him, min(1, max(0, over) / (26 * u)));
    const way0 = ahead.clone().applyQuaternion(carry);
    CORDS.forEach((n, i) => {
      const k = SHARE[i]!, s = N(n), way = place(min(1, k + .08)).sub(place(max(0, k - .08))).normalize(), bent = new Q().setFromUnitVectors(way0, way).multiply(carry);
      const stiff = i === 0 ? carry : i === 5 ? since("face-mask") : bent, much = i === 0 ? min(1, abs(over) / (8 * u)) * .7 : i === 5 ? 0 : 1;
      s.at.copy(place(k)); s.turn.copy(stiff).slerp(bent, much).multiply(R(n).turn);
    });
  };
  return { moves, follows: flies, sizes: () => GROWS.filter((n) => rest.has(n)).map((n) => [n, grown(him, n)] as const) };
}
