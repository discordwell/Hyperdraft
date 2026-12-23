// The corvettes of the Melk: painted from the side, the bow a split wedge full of teeth, to the left and down. The drawing of all ships goes on keeping its books (shields, shots), but does not show these.
import type { Spot } from '../client/fight/arms-types.ts';
import type { Hull, Hulls } from '../client/fight/hulls-types.ts';
import { clamp, hash, picture, url } from './art.ts';

/** A ship as it is painted, in dots of its picture, in three pieces that lie on one another: the hull, the upper jaw, the lower one. Its middle, the tip of its bow, where the jaws turn, and where its fire comes out. */
type Ship = { readonly body: string; readonly beak: string; readonly jaw: string; readonly w: number; readonly mid: readonly [number, number]; readonly bow: readonly [number, number]; readonly hinge: readonly [number, number]; readonly fires: readonly (readonly [number, number])[] };
const SHIPS: readonly Ship[] = [
  { body: 'ship-1', beak: 'beak-1', jaw: 'jaw-1', w: 1185, mid: [594, 112], bow: [7, 121], hinge: [356, 122], fires: [[1173, 80], [1173, 125]] },
  { body: 'ship-2', beak: 'beak-2', jaw: 'jaw-2', w: 1185, mid: [594, 129], bow: [9, 134], hinge: [348, 136], fires: [[1171, 102], [1171, 154]] },
  { body: 'ship-3', beak: 'beak-3', jaw: 'jaw-3', w: 1185, mid: [594, 113], bow: [15, 119], hinge: [484, 122], fires: [[1168, 77], [1168, 135]] },
];
const KINDS: ReadonlySet<string> = new Set(['picket', 'greaser', 'bailiff', 'tagalong', 'bumboat', 'wrecker', 'limpet', 'fireship', 'clerk', 'ram', 'lighter', 'seenAndNotHeard', 'handsToYourself', 'usualChannels']);
/** The pictures of the ship that will be met as the `n`th of its fight, one over the other, for where it is shown small; null for one that is no corvette. */
export const smallCorvette = (kind: string, n: number): readonly string[] | null => { const s = SHIPS[n % SHIPS.length]!; return KINDS.has(kind) ? [s.jaw, s.beak, s.body].map(url) : null; };
/** How long the longest of them is, bow to stern, for half the room it has: far off, and in her hand, where it is as long as her arm. */
const FAR = 4.7, HELD = 6.4;
/** How the bow hangs by itself, how far the jaw opens. */
const TURN = -0.24, WIDE = 0.17;

export async function corvettesOn(over: HTMLCanvasElement, all: Hulls): Promise<Hulls> {
  const names = ['burst', 'corvette-broken', 'fire', ...SHIPS.flatMap((s) => [s.body, s.beak, s.jaw])], got = await Promise.all(names.map(picture)), art = new Map(names.map((n, i) => [n, got[i]!])), g = over.getContext('2d')!;
  const seen = new Map<string, Hull>(), which = new Map<string, number>(), near = new Map<string, number>(), jaws = new Map<string, number>(); let d = 1, shown = false, last = 0;
  const mine = (q: Hull): boolean => KINDS.has(q.kind) && q.ghost !== true;
  // No two beside one another are the same.
  const ship = (q: Hull): Ship => { let n = which.get(q.id); if (n === undefined) which.set(q.id, (n = which.size)); return SHIPS[n % SHIPS.length]!; };
  const size = (q: Hull): number => (q.r * (FAR + (HELD - FAR) * (near.get(q.id) ?? 0))) / 1185, turned = (q: Hull): number => TURN - 0.06 * (near.get(q.id) ?? 0) + q.lean * 0.6;
  const put = (q: Hull, [x, y]: readonly [number, number]): Spot => { const s = ship(q), k = size(q), a = (x - s.mid[0]) * k, b = (y - s.mid[1]) * k, c = Math.cos(turned(q)), z = Math.sin(turned(q)); return { x: q.at.x + a * c - b * z, y: q.at.y + a * z + b * c }; };
  const part = (name: string, x = 0, y = 0): void => g.drawImage(art.get(name)!, x, y);

  function draw(q: Hull, now: number, calm: boolean): void {
    const s = ship(q), k = size(q), hold = near.get(q.id) ?? 0, open = jaws.get(q.id) ?? 0, shy = calm ? 0 : hold * 1.6 * Math.sin(now * 31 + q.r), buckled = 0.09 * hold + 0.10 * clamp(q.squeezed ?? 0), thin = 1 - 0.22 * clamp(q.squeezed ?? 0);
    g.setTransform(d, 0, 0, d, (q.at.x + shy) * d, q.at.y * d); g.rotate(turned(q)); g.scale(k, k * thin); g.translate(-s.mid[0], -s.mid[1]); g.globalAlpha = q.alpha;
    // Its way is seen behind it: thin violet, and a small hard fire.
    if (hold < 0.9) for (const [x, y] of s.fires) { const long = 620, way = g.createLinearGradient(x + 60, 0, x + 60 + long, 0); way.addColorStop(0, `rgba(150,96,160,${0.55 * (1 - hold)})`); way.addColorStop(1, 'rgba(110,60,130,0)'); g.fillStyle = way; g.beginPath(); g.moveTo(x + 40, y - 7); g.lineTo(x + 60 + long, y - 1); g.lineTo(x + 60 + long, y + 1); g.lineTo(x + 40, y + 7); g.fill(); }
    s.fires.forEach(([x, y], i) => { const f = (calm ? 1 : 0.9 + 0.16 * Math.sin(now * 23 + i * 2 + s.w) + 0.10 * Math.sin(now * 41 + i)) * (hold < 0.5 ? 1 : /* in her hand it only coughs now and then */ calm ? 0 : clamp(Math.sin(now * 3.1 + i * 2.3) * Math.sin(now * 17 + i) * 2 - 0.9) * 0.6), im = art.get('fire')!; if (f > 0.03) g.drawImage(im, x - 10, y - 30, im.width * 0.95 * f, 60); });
    g.filter = q.lit > 0.02 || q.shake > 0.02 ? `brightness(${(1 + 0.18 * q.lit + 0.45 * q.shake).toFixed(2)})` : 'none';
    // In a hand it breaks its back: bow and stern hang down on both sides of it.
    const all = (): void => {
      // Dark between the jaws, and both of them open.
      if (open > 0.02) { const [x, y] = s.hinge, far = x - 60, c = Math.cos(WIDE * open), z = Math.sin(WIDE * open); g.fillStyle = '#17070f'; g.beginPath(); g.moveTo(x, y - 26); g.lineTo(x - far * 0.55 * c, y - far * 0.55 * z); g.lineTo(x - far * 0.30, y); g.lineTo(x - far * 0.55 * c, y + far * 0.55 * z); g.lineTo(x, y + 26); g.closePath(); g.fill(); }
      part(s.body); for (const [name, way] of [[s.beak, 1], [s.jaw, -1]] as const) { g.save(); g.translate(...s.hinge); g.rotate(way * WIDE * open); g.translate(-s.hinge[0], -s.hinge[1]); part(name); g.restore(); }
    };
    if (buckled < 0.01) all(); else for (const side of [-1, 1]) { g.save(); g.translate(s.mid[0], s.mid[1] + 60); g.rotate(side * buckled); g.translate(-s.mid[0], -s.mid[1] - 60); g.beginPath(); g.rect(side < 0 ? -200 : s.mid[0] - 1, -300, side < 0 ? s.mid[0] + 202 : 2000, 900); g.clip(); all(); g.restore(); }
    if (hold > 0.05) { g.globalAlpha = q.alpha * clamp(hold * 1.6); g.translate(s.mid[0], s.mid[1]); g.scale(0.72, 0.86); part('burst', -655, -112); }
    g.filter = 'none';
  }
  return {
    ...all,
    draw(hulls, now, calm) {
      // What cannot be seen at all is not reckoned with there: it stays as good as gone.
      all.draw(hulls.flatMap((q) => (mine(q) ? [{ ...q, alpha: 0.005 }] : /* nor is it said beforehand where one of these will stand */ KINDS.has(q.kind) ? [] : [q])), now, calm); seen.clear(); const dt = clamp(now - last, 0, 0.1); last = now;
      for (const q of hulls) if (mine(q)) {
        seen.set(q.id, q); if (q.wreck) continue; const ease = calm ? 1 : 1 - Math.exp(-dt * 6), was = near.get(q.id); near.set(q.id, was === undefined ? q.gripped : was + (clamp(q.gripped) - was) * ease);
        // Before it bites it opens, and it shuts on her.
        const tip = put(q, ship(q).bow), far = q.aims === null ? Infinity : Math.hypot(q.aims.x - tip.x, q.aims.y - tip.y) / Math.max(1, q.r), want = q.aims === null ? 0 : far < 0.5 ? 0.05 : 0.35 + 0.65 * clamp((3.4 - far) / 2), jaw = jaws.get(q.id) ?? want;
        jaws.set(q.id, calm ? want : jaw + (want - jaw) * (1 - Math.exp(-dt * (want < jaw ? 26 : 8))));
      }
      if (seen.size === 0 && !shown) return; shown = seen.size > 0; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, over.width, over.height); g.imageSmoothingQuality = 'high';
      for (const q of seen.values()) {
        if (!q.wreck) { draw(q, now, calm); continue; }
        const im = art.get('corvette-broken')!, k = (q.r * 3.0) / im.width; g.setTransform(d, 0, 0, d, q.at.x * d, q.at.y * d); g.rotate(TURN + q.lean + 0.5 * (hash(q.id) - 0.5)); g.scale(k, k); g.globalAlpha = q.alpha; g.drawImage(im, -im.width / 2, -im.height / 2);
      }
      g.globalAlpha = 1; g.filter = 'none';
    },
    gun(id) { const q = seen.get(id); return q === undefined || q.wreck ? all.gun(id) : put(q, ship(q).bow); },
    there: (kind) => KINDS.has(kind) || (all.there?.(kind) ?? true),
    size(W, H, dpr) { d = Math.min(2, Math.max(1, dpr)); over.width = Math.round(W * d); over.height = Math.round(H * d); all.size(W, H, dpr); },
  };
}
