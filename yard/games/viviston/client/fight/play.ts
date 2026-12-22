// A turn played out: each thing that happened gets its moment, and changes the numbers on the board as it happens. How
// long a turn takes is known beforehand (`lasts`), because the page waits for it.

import type { Spot } from "./arms-types.ts";
import type { Ev, Fight, Hand } from "./seam.ts";
import { foeOf, handOf, thingOf } from "./seam.ts";
import type { Stage } from "./stage.ts";

/** Milliseconds until the next thing happens. What is not here takes no time. */
const TAKES: Readonly<Record<string, number>> = { throw: 330, strike: 200, hurt: 190, break: 260, squeeze: 90, knit: 170, bleed: 230, drink: 150, grow: 130, gun: 210, land: 150, block: 300, wound: 330, lob: 230, claw: 230, slip: 170 };
const MOST = 2900;
/** What happens where nothing has to be watched: it is there at once. */
const QUIET = new Set(["grab", "put", "letgo", "draw", "gone"]);

type Beat = { readonly at: number; readonly e: Ev };
export function beats(events: readonly Ev[]): { readonly list: readonly Beat[]; readonly ms: number } {
  if (events.every((e) => QUIET.has(e.t) || TAKES[e.t] === undefined)) return { list: [], ms: 0 };
  const all = events.reduce((n, e) => n + (TAKES[e.t] ?? 0), 0), k = Math.min(1, MOST / all);
  let at = 0;
  const list = events.map((e): Beat => { const b = { at, e }; at += (TAKES[e.t] ?? 0) * k; return b; });
  return { list, ms: Math.round(at + 260) };
}
export const lasts = (events: readonly Ev[]): number => beats(events).ms;

export type Playing = { readonly ms: number; begun: boolean; to(t: number, stage: Stage, view: Fight): void; /** Whatever is left, at once. */ rest(stage: Stage, view: Fight): void };
export function play(events: readonly Ev[], _at: (id: string) => Spot): Playing {
  const { list, ms } = beats(events);
  let next = 0;
  return {
    ms, begun: false,
    to(t, stage, view) { this.begun = true; while (next < list.length && list[next]!.at <= t) happen(list[next++]!.e, stage, view, list.slice(next)); },
    rest(stage, view) { while (next < list.length) happen(list[next++]!.e, stage, view, []); },
  };
}

const setHand = (v: Fight, id: string | undefined, to: Partial<Hand>): void => { v.arms = v.arms.map((a) => (a.id === id ? { ...a, ...to } : a)); };
function happen(e: Ev, s: Stage, v: Fight, later: readonly Beat[]): void {
  s.voice(e);
  const now = s.now, z = s.unit, at = s.at(), id = e.id ?? "", n = e.n ?? 0, foe = foeOf(v, id), thing = thingOf(v, id);
  const say = (p: Spot, text: string, color: string, up = 52): void => s.add({ k: "say", x: p.x, y: p.y - up * z, text, color, from: now, life: 1 });
  const bits = (p: Spot, color: string, many: number): void => s.add({ k: "bits", x: p.x, y: p.y, n: many, color, from: now, life: 0.75, seed: now * 7 + p.x });
  const rib = e.rib === undefined ? null : s.rib(e.rib);
  switch (e.t) {
    case "throw": { const a = at(id), b = at(e.to ?? ""), q = s.pos.get(id); if (q !== undefined) { q.vx = (b.x - a.x) * 9; q.vy = (b.y - a.y) * 9; } s.add({ k: "beam", a, b, n: 4, color: "#f0ddd2", from: now, life: 0.34 }); s.add({ k: "bits", x: b.x, y: b.y, n: 18, color: "#f8f4ec", from: now + 0.24, life: 0.7, seed: b.x }); break; }
    case "strike": { const q = s.pos.get(e.arm ?? ""), b = at(e.to ?? ""); if (q !== undefined) { q.vx = (b.x - q.x) * 14; q.vy = (b.y - q.y) * 14; } break; }
    case "squeeze": { const p = at(id); s.add({ k: "ring", x: p.x, y: p.y, r: s.radius(id) + 16 * z, color: "#e8cbbf", from: now, life: 0.4 }); break; }
    case "hurt": if (foe !== undefined) { foe.hull = e.left ?? foe.hull - n; s.shake(id, 1); say(at(id), `−${n}`, "#fff6ea"); bits(at(id), "#8da0b3", 7); } break;
    case "break": {
      const p = at(id); bits(p, "#aebccb", 30); s.jolt(0.7);
      v.foes = v.foes.filter((f) => f.id !== id);
      if (e.wreck !== undefined && e.wreck !== null) {
        s.pos.set(e.wreck, { x: p.x, y: p.y, vx: 0, vy: 60, shake: 1, seen: now });
        const hold = v.arms.filter((a) => a.on === id);
        v.things.push({ id: e.wreck, kind: "wreck", n: n || 0, of: foe?.kind ?? null, rib: foe?.rib ?? null, home: null, left: hold.length > 0 ? null : 2, land: null });
        hold.forEach((a, i) => setHand(v, a.id, { on: i === 0 ? (e.wreck as string) : null }));
      }
      break;
    }
    case "drink": case "heal": v.blood = Math.min(v.max, v.blood + n); break;
    case "grow": if (thing !== undefined) thing.n += n; else if (foe !== undefined) foe.hull += n; say(at(id), `+${n}`, "#a9ecc6"); break;
    case "knit": if (rib !== null) { const w = v.wounds[e.rib as number]!; w.n = e.left ?? 0; say(rib, `−${n}`, "#f0ddd2", 40); s.her.wound(e.rib as number, gape(w.n)); } break;
    case "bleed": if (rib !== null) { v.blood = Math.max(0, v.blood - n); s.add({ k: "drops", x: rib.x, y: rib.y + 14 * z, n: Math.min(16, 3 + n), from: now, life: 1 }); say({ x: rib.x + 58 * z, y: rib.y + 60 * z }, `−${n}`, "#ff7a68", 0); } break;
    case "gun": s.add({ k: "beam", a: at(id), b: at(e.to ?? ""), n, color: "#ffe6a3", from: now, life: 0.36 }); break;
    case "block": case "wound": {
      if (rib === null) break;
      const through = e.t === "wound", stopped = later.length === 0 ? false : e.t === "block", to = through ? rib : s.front(e.rib as number), from = at(e.by ?? "");
      const early = through && blocked.get(v) === `${e.by}.${e.rib}`;
      s.add({ k: "beam", a: early ? s.front(e.rib as number) : from, b: to, n, color: "#ffb3a5", from: now, life: 0.36 });
      if (stopped) blocked.set(v, `${e.by}.${e.rib}`); else blocked.delete(v);
      const by = s.pos.get(e.by ?? ""); if (by !== undefined) by.vy -= 260 * z;
      if (through) { const w = v.wounds[e.rib as number]!; w.n = e.now ?? w.n + n; bits(rib, "#d2374a", 16); say(rib, `+${n}`, "#ff7a68", 58); s.jolt(Math.min(1, 0.3 + n / 18)); s.her.hit(rib, Math.min(1.4, 0.3 + n / 12)); s.her.wound(e.rib as number, gape(w.n)); }
      else { if (thing !== undefined) thing.n = Math.max(0, thing.n - n); s.shake(id, 1); bits(to, "#e8dccb", 9); if (thing !== undefined) say(to, `−${n}`, "#ebe4d8", 44); }
      break;
    }
    case "lob": { const from = at(e.by ?? ""); s.pos.set(id, { x: from.x, y: from.y, vx: 0, vy: 0, shake: 0, seen: now }); v.things.push({ id, kind: "shell", n, of: null, rib: null, home: null, left: null, land: e.rib ?? null }); break; }
    case "land": { if (rib !== null) { const q = s.pos.get(id); if (q !== undefined) q.vy = 900 * z; } break; }
    case "claw": s.jolt(0.8); break;
    case "slip": { setHand(v, e.arm, { on: null, limp: true }); break; }
    case "letgo": setHand(v, e.arm, { on: null, limp: true }); break;
    case "gone": { if (thing !== undefined) { bits(at(id), "#b99b7c", 12); v.things = v.things.filter((q) => q.id !== id); for (const a of v.arms) if (a.on === id) setHand(v, a.id, { on: null }); } break; }
    default: break;
  }
  void handOf;
}
/** The shot that was just stopped in part: what goes on into her starts from there. */
const blocked = new WeakMap<Fight, string>();
/** How wide a wound stands open on her. */
export const gape = (n: number): number => (n <= 0 ? 0 : Math.min(1, 0.28 + n / 22));
