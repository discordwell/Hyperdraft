// Somebody comes in out of the dark, from far off and small, and lies beside her.

import { picture } from "../../fight/foes.ts";
import type { Metal } from "../../fight/metal.ts";
import { metalOf } from "../../fight/metal.ts";
import { BLOWS } from "../../fight/blows.ts";
import { painting } from "../draw.ts";
import { AT } from "../moments.ts";
import type { G, Palm, Place, Shows, Spot } from "../scene.ts";
import { between, clamp, comes, falls, hangs, mix, nearest, nears, passes, rings, soft } from "../scene.ts";
import type { Happens } from "../table.ts";
import { ships } from "./ships.ts";

/** A steel line: `slack` is how far it hangs out of the straight. */
function line(g: G, a: Spot, b: Spot, slack: number, k: number): void {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
  for (const [w, c, off] of [[4.6, "#14181c", 0.6], [2.4, "#7d878d", 0], [1, "#d5dcde", -0.7]] as const) {
    g.lineWidth = Math.max(0.6, w * k); g.strokeStyle = c; g.beginPath(); g.moveTo(a.x + off * k, a.y + off * k);
    g.bezierCurveTo(a.x + dx * 0.3 + nx * slack, a.y + dy * 0.3 + ny * slack, a.x + dx * 0.68 - nx * slack * 0.7, a.y + dy * 0.68 - ny * slack * 0.7, b.x + off * k, b.y + off * k); g.stroke();
  }
}

/** The hammer of a Melk ship, torn off with its foot: its face up, where it strikes at 0, 0. */
export function towed(g: G, turn: number, now: number, m: Metal): void {
  g.save(); g.scale(1.16, -1.16); g.translate(96, -50); g.rotate(turn); g.translate(-96, 50); BLOWS.hammer.draw(g, { near: 1, turn: 0 }, now, m); g.restore();
}
/** The corner of its torn foot that his line is made fast to, from its pivot, y down. */
const FOOT = { x: 35, y: 98 } as const;
/** He stops; what he tows does not, goes past him as far as its line, and knocks on her side. */
function tows(at: Place, t: number, behind: G, him: Spot & { readonly size: number }, u: number): readonly Palm[] {
  const arm = nearest(at, at.room.left), root = at.roots[arm] ?? null;
  if (root === null) return [];
  const hits = { x: root.x - 46 * at.k, y: root.y + 7 * at.k }, far = { x: him.x - 190 * u * him.size, y: him.y + 26 * u * him.size }, rests = { x: hits.x - 10 * u, y: hits.y + 30 * u };
  // Behind him until he slows; from then on it has only its own weight.
  const on = soft(AT.there * 0.4, AT.taut, t) * 0.55 + 0.45 * falls(AT.taut - 120, AT.strikes, t, 1.5), off = comes(AT.strikes, AT.strikes + 520, t);
  const p = t < AT.strikes ? between(far, hits, clamp(on)) : between(hits, rests, off), size = u * mix(him.size * 0.8, 1, clamp(on)), turn = t < AT.strikes ? mix(0.95, 0, clamp(on)) : 0.16 * off + 0.05 * rings(AT.strikes, 600, t, 1.5);
  const c = Math.cos(turn), s = Math.sin(turn), eye = { x: p.x + (111 + 1.16 * (FOOT.x * c + FOOT.y * s)) * size, y: p.y + (58 + 1.16 * (FOOT.y * c - FOOT.x * s)) * size };
  line(behind, { x: him.x - 6 * u * him.size, y: him.y + 18 * u * him.size }, eye, (1 - soft(AT.taut - 160, AT.taut, t)) * 34 * u + 7 * u * rings(AT.taut, 340, t, 4) + 9 * u * off, u);
  behind.save(); behind.translate(p.x, p.y); behind.scale(size, size); behind.globalAlpha = soft(0, 180, t); towed(behind, turn, at.now, metalOf("picket")); behind.restore();
  // The hand that hangs beside it is pushed off, and swings.
  const hang = hangs(at, arm);
  if (hang === null) return [];
  const push = comes(AT.strikes - 60, AT.strikes + 90, t) * (0.55 + 0.45 * (1 - soft(AT.strikes + 60, AT.strikes + 700, t)));
  // The next one takes his line where the hammer hangs on it, and holds it (asked for by the lead, 2026-12-23): the iron itself nobody has taken yet.
  const other = nearest(at, hits.x + 160 * u, [arm]), idle = hangs(at, other), d = Math.hypot(him.x - eye.x, him.y - eye.y) || 1, grip = { x: eye.x + ((him.x - eye.x) / d) * 26 * u, y: eye.y + ((him.y - eye.y) / d) * 26 * u };
  const holds: Palm[] = idle === null ? [] : [passes(idle, { arm: other, x: grip.x - 3 * u, y: grip.y - 5 * u, size: 15 * clamp(u / at.k, 0.6), shut: mix(0.1, 0.95, soft(AT.strikes + 20, AT.strikes + 150, t)), on: { ...grip, r: 6 * u } }, soft(AT.taut + 40, AT.strikes + 60, t))];
  return [{ ...hang, x: hang.x + 58 * at.k * push, y: hang.y - 10 * at.k * push, shut: hang.shut + 0.4 * push }, ...holds];
}

type Somebody = Extract<Happens, { readonly is: "alongside"; readonly who: "person" }>;
const person = (what: Somebody): Shows => (at, t, behind) => {
  const { room, k } = at, wide = room.right - room.left, tall = room.bottom - room.top, u = Math.min(k, tall / 400), high = 318 * u;
  const to = { x: room.left + wide * (what.tows === undefined ? 0.5 : 0.62), y: room.bottom - high * 0.5 - 6 * u }, him = nears({ x: room.left + wide * 0.16, y: room.bottom - 150 * u }, to, t, AT.there);
  const calm = t > AT.there ? soft(AT.there, AT.there + 1500, t) : 0, y = him.y + 4 * u * Math.sin(at.now * 0.5) * calm;
  // When the line behind him goes taut he feels it.
  const pull = rings(AT.taut, 420, t, 1), x = him.x - 9 * u * pull;
  const works = what.tows === undefined ? [] : tows(at, t, behind, { x, y, size: him.size }, u);
  behind.save(); behind.globalAlpha = soft(0, 120, t);
  painting(behind, picture(`whole/${what.id}`), x, y, high * him.size, high, mix(-0.3, 0.05, comes(0, AT.there + 200, t)) - 0.05 * pull, him.dark);
  behind.restore();
  return works;
};
export const alongside = (what: Extract<Happens, { readonly is: "alongside" }>): Shows => (what.who === "person" ? person(what) : ships(what));
