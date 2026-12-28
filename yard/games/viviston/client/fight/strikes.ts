// The blows that are on their way, land, and go home: where each ship is meanwhile, and its weapon in the picture. How a weapon moves and what it looks like is in blows.ts.
import type { Weapon } from "../weapons.ts";
import type { Spot } from "./arms-types.ts";
import type { Pose, Way } from "./blows.ts";
import { BLOWS, GOES, sleeve, struts } from "./blows.ts";
import type { Metal } from "./metal.ts";

/** A ship with its weapon, and what it strikes. */
export type Aim = {
  readonly id: string; readonly weapon: Weapon; readonly to: Spot;
  /** From its middle to its bow, as it hangs in its place. */ readonly bow: Spot;
  /** How large its weapon is, 1 an ordinary one's. */ readonly size: number;
  /** It stays where it is, and only the weapon goes: a shutter, the great ones. */ readonly fixed: boolean;
  /** It is the missile itself. */ readonly self?: boolean;
  /** The hand of hers it means, which may move before it is there. */ readonly hand?: string;
  /** It is painted striking, and moves so: no weapon is drawn for it here. */ readonly way?: Way | undefined;
};
/** A blow of one just now: seconds since it touched, less than 0 before that, how things stand with it, and where it strikes. */
export type Doing = { readonly t: number; readonly p: Pose; readonly to: Spot; /** Every bay this one blow goes for, in the order in which it lands there, and the seconds since it did: less than 0 before that. */ readonly rows: readonly Landing[] };
export type Landing = { readonly to: Spot; readonly t: number };
type Strike = Omit<Aim, "to"> & { to: Spot; /** When it falls, and how long before that it was known. */ readonly at: number; readonly lead: number; /** What it struck first has given way, or it strikes in more than one place: it goes on to here, one after the other. */ on: readonly { readonly to: Spot; readonly at: number; /** It is dragged there along her, in one swing. */ readonly sweeps?: boolean }[]; /** When the same ship strikes again. */ next: number; /** For whoever is spared the movement: it is there, stands in her as it does at the end of the blow, and is home again. */ readonly still: boolean; /** So many seconds it stays where it fell, where another one waits for its turn. */ rests: number };
/** A weapon that is held ready: how far it is seen, and how far its ship hangs back with it. */
type Held = { aim: Aim; how: number; back: number };
/** How far a ship is out of its place, how it leans there, and how far on it is with that, 0 to 1. */
export type Away = Spot & { readonly lean: number; readonly how: number };
type Home = (id: string) => Spot;

const clamp = (x: number): number => Math.max(0, Math.min(1, x));
const up = (a: number, b: number, t: number): number => { const k = clamp((t - a) / Math.max(1e-6, b - a)); return k * k * (3 - 2 * k); };
export const turn = (p: Spot, a: number): Spot => { const c = Math.cos(a), s = Math.sin(a); return { x: c * p.x - s * p.y, y: s * p.x + c * p.y }; };
/** So much of its way a ship goes back between two of its blows, where they are strewn along her. */
const HOPS = 0.12;
/** Nearer to one another than this two places are one bay: what stood before it, and it. */
const ONE = 30;
const rowsOf = (legs: readonly { readonly to: Spot; readonly at: number }[], now: number): readonly Landing[] => {
  const out: { to: Spot; t: number }[] = [];
  legs.forEach(({ to, at }, i) => { const had = out.at(-1), was = legs[i - 1]; if (had === undefined || was === undefined || Math.abs(to.x - was.to.x) > ONE) out.push({ to, t: now - at }); else { const on = up(was.at, at, now); had.to = { x: had.to.x + (to.x - had.to.x) * on, y: had.to.y + (to.y - had.to.y) * on }; } });
  return out;
};
/** When the last of a blow falls. */
const ends = (q: Strike): number => q.on.at(-1)?.at ?? q.at;
const blowOf = (a: Aim): Way => (a.hand === undefined ? a.way : (a.way?.cuts ?? a.way)) ?? (a.self === true ? GOES : BLOWS[a.weapon]);
/** How far a ship at `home` goes to strike there, and how it leans then. `side`, `down`: which way round its weapon is held: -1 for a bow that points right, and for a ship that is below. */
export function stand(aim: Omit<Aim, "id">, home: Spot, z: number): Spot & { readonly lean: number; readonly side: 1 | -1; readonly down: 1 | -1 } {
  const { to, size, fixed } = aim, bow = aim.self === true ? { x: 0, y: 0 } : aim.bow, { stand: [x, y], along, turns, by, lies } = blowOf({ ...aim, id: "" }), side = aim.bow.x <= 0 ? 1 : -1, down = to.y >= home.y ? 1 : -1; if (fixed || by === "flies") return { x: 0, y: 0, lean: 0, side, down };
  const off = Math.atan2(to.y - home.y, to.x - home.x) - Math.atan2(aim.bow.y, aim.bow.x), lean = lies ?? Math.max(-turns, Math.min(turns, Math.atan2(Math.sin(off), Math.cos(off)))), b = turn(bow, lean), out = ((along ?? 0) * z * size) / Math.max(1, Math.hypot(b.x, b.y));
  if (along !== undefined) return { x: to.x - home.x - b.x * (1 + out), y: to.y - home.y - b.y * (1 + out), lean, side, down };
  return { x: to.x + side * x * z * size - home.x - b.x, y: to.y + down * y * z * size - home.y - b.y, lean, side, down };
}
/** Seconds after it fell at which a blow is as one remembers it, and how long it is seen so, at least, where nothing moves. */
const LANDED = 0.08, SEEN = 0.4;
/** A ship that strikes with itself hangs back this share of its way from the turn before, its bow on what it means to strike. */
const BACK = 0.07;
/** How large what is folded is, against what it is as it strikes: at its full size it hid its ship, that ship's name and her through a whole turn. And how much of it looks out past the bow, for all to see. */
const FOLDED = 0.42, OUT = 0.6;

export class Strikes {
  private all: Strike[] = []; private readonly held = new Map<string, Held>();
  /** It falls in `lead` seconds. */
  add(aim: Aim, now: number, lead: number, still = false, rests = Infinity): void {
    const last = this.all.findLast((s) => s.id === aim.id); if (last !== undefined) last.next = now + lead;
    if (!this.held.has(aim.id)) this.held.set(aim.id, { aim, how: 0, back: 0 });
    this.all.push({ ...aim, ...(last === undefined || aim.way?.again === undefined ? {} : { way: aim.way.again }), bow: last?.bow ?? aim.bow, at: now + lead, lead: Math.max(0.05, lead), on: [], next: Infinity, still, rests });
  }
  /** A hand that is meant is struck where it is then: what it holds may strike before that, and takes it along. */
  follows(wrist: (hand: string) => Spot | null, now: number): void { for (const s of this.all) if (s.hand !== undefined && now <= s.at) s.to = wrist(s.hand) ?? s.to; }
  /** What stood in its way was not enough: the same blow goes on, to there in `lead` seconds. */
  goesOn(id: string, to: Spot, now: number, lead: number, rests = Infinity, sweeps = false): void { const s = this.all.findLast((q) => q.id === id); if (s !== undefined) { s.rests = Math.min(s.rests, rests); } if (s !== undefined) s.on = [...s.on, { to, at: Math.max(s.at + 0.05, now + lead), sweeps }].sort((a, b) => a.at - b.at); }
  /** Who will strike this turn or the next holds the weapon drawn back, and turns to where it means to strike. The others put theirs away. */
  ready(aims: readonly Aim[], dt: number): void {
    const armed = new Set(aims.map((a) => a.id)), to = (from: number, goal: number, fast: number): number => from + (goal - from) * (1 - Math.exp(-dt * fast));
    for (const aim of aims) { const h = this.held.get(aim.id); if (h === undefined) this.held.set(aim.id, { aim, how: 0, back: 0 }); else h.aim = { ...aim, to: { x: to(h.aim.to.x, aim.to.x, 6), y: to(h.aim.to.y, aim.to.y, 6) }, ...(this.strikes(aim.id) ? { bow: h.aim.bow } : {}) }; }
    for (const [id, h] of this.held) { const strikes = this.strikes(id); h.how = to(h.how, armed.has(id) || strikes ? 1 : 0, 5); h.back = to(h.back, armed.has(id) && !strikes ? 1 : 0, strikes ? 9 : 2.5); if (h.how < 0.01 && !armed.has(id)) this.held.delete(id); }
  }
  /** Whether this one is on its way, or on its way back. */
  strikes(id: string): boolean { return this.all.some((s) => s.id === id); }
  bow(id: string): Spot | null { return this.all.find((s) => s.id === id)?.bow ?? null; }
  /** Of one: its pose, where it strikes now, and how much of the ship it has: the blow before lets go of it as the one after takes it. */
  private state(s: Strike, now: number): Doing & { readonly b: Way; readonly has: number } {
    const b = blowOf(s), had = this.all.slice(0, this.all.indexOf(s)).findLast((q) => q.id === s.id), legs = [s, ...s.on], leg = Math.max(0, legs.findLastIndex((q) => q.at <= now)), last = ends(s), there = now >= s.at && now < s.next, free = (q: Strike, next: number): number => ends(q) + Math.min(0.12, (next - ends(q)) * 0.3);
    const xs = legs.map((q) => q.to.x), middle = b.wide !== undefined ? { x: b.wide === 'first' ? s.to.x : (Math.min(...xs) + Math.max(...xs)) / 2, y: legs.reduce((sum, q) => sum + q.to.y, 0) / legs.length } : null;
    if (s.still) return { b, t: there ? LANDED : -99, p: b.pose(there ? LANDED : -99, 1), to: middle ?? legs[leg]!.to, has: Number(there), rows: rowsOf(legs.map((q) => ({ to: q.to, at: there ? now - LANDED : now + 99 })), now) };
    const t = now < s.at ? ((now - s.at) * b.sets) / Math.min(b.sets, s.lead) : now < last ? 0 : now - last < s.rests && s.rests < b.stays ? ((now - last) * b.stays) / s.rests : now - last + Math.max(0, b.stays - s.rests), from = legs[leg]!, goal = legs[leg + 1] ?? from, sweeps = "sweeps" in goal && goal.sweeps === true, on = goal === from ? 0 : sweeps ? clamp((now - from.at) / Math.max(1e-6, goal.at - from.at)) : up(from.at, goal.at, now), to = { x: from.to.x + (goal.to.x - from.to.x) * on, y: from.to.y + (goal.to.y - from.to.y) * on }, /* between two of many blows it lifts off her */ p = b.pose(t, now < s.at ? 0 : last > s.at ? clamp((now - s.at) / (last - s.at)) : up(0, 0.1, now - s.at)), lifts = middle === null && s.on.length > 1 && now >= s.at && !sweeps ? HOPS * Math.sin(Math.PI * on) : 0;
    return { b, t, p: lifts === 0 ? p : { ...p, near: p.near * (1 - lifts) }, to: middle ?? to, rows: rowsOf(legs, now), has: (had === undefined ? 1 : up(free(had, s.at), s.at - 0.03, now)) * (s.next === Infinity ? 1 : 1 - up(free(s, s.next), s.next - 0.03, now)) };
  }
  /** Where the ships are that are out of their places; `home`: where one belongs. */
  away(now: number, home: Home, z: number): ReadonlyMap<string, Away> {
    this.all = this.all.filter((s) => { const b = blowOf(s), on = now < Math.min(ends(s) + (s.still ? Math.max(b.stays, SEEN) : b.stays + b.home), s.next + (s.still ? 0 : 0.1)); if (!on && b.by === "flies") { const h = this.held.get(s.id); if (h !== undefined) h.how = 0; } return on; });
    const out = new Map<string, Away>(), add = (id: string, a: Away): void => { const had = out.get(id); out.set(id, had === undefined ? a : { x: had.x + a.x, y: had.y + a.y, lean: had.lean + a.lean, how: Math.min(1, had.how + a.how) }); };
    for (const { aim, back } of this.held.values()) if (blowOf(aim).by === "ship" && !aim.fixed && back > 0.01 && /* one of the Court stands where it stands until it strikes (asked for so, 2026-12-24) */ !(blowOf(aim).still === true && blowOf(aim).lies !== undefined)) { const d = stand(aim, home(aim.id), z); add(aim.id, { x: -d.x * BACK * back, y: -d.y * BACK * back, lean: blowOf(aim).lies === undefined ? d.lean * (blowOf(aim).still === true ? 0.1 : 0.7) * back : 0, how: 0 }); }
    for (const s of this.all) {
      const { b, p, to, has } = this.state(s, now), d = stand({ ...s, to }, home(s.id), z), near = p.near * has, aside = s.fixed ? 0 : (p.aside ?? 0) * d.side * z * s.size * clamp(near);
      add(s.id, { x: d.x * near + aside, y: d.y * near * (s.fixed ? 1 : (b.dips ?? 1)) - (s.fixed ? 0 : (p.up ?? 0) * z * s.size * has), lean: d.lean * (p.leans === undefined ? Math.max(0, near) : p.leans * has) + (s.fixed ? 0 : (p.tilt ?? 0) * has), how: clamp(Math.max(near, p.dark ?? 0)) });
    }
    return out;
  }
  /** The blow that has the most of this ship now; null: it strikes nobody. */
  private most(id: string, now: number): (Doing & { readonly s: Strike; readonly has: number }) | null {
    return this.all.filter((s) => s.id === id).map((s) => ({ s, ...this.state(s, now) })).reduce<(Doing & { readonly s: Strike; readonly has: number }) | null>((a, b) => (a === null || b.has > a.has ? b : a), null);
  }
  /** What a ship is doing, for a picture that shows it itself. */
  doing(id: string, now: number): Doing | null { return this.most(id, now); }
  /** The weapons, over her and under the ships. `at`: where a ship is now, with `away` in it; `seen`: how plainly it is seen; `runs`: the clock its wheels go by. */
  draw(g: CanvasRenderingContext2D, now: number, runs: number, at: Home, away: ReadonlyMap<string, Away>, z: number, seen: (id: string) => number, metal: (id: string) => Metal): void {
    for (const [id, h] of this.held) {
      const mine = this.most(id, now), aim: Aim = mine?.s ?? h.aim, b = BLOWS[aim.weapon]; if (aim.way !== undefined || aim.self === true || (b.by === "ship" && !aim.fixed) || h.how < 0.02) continue;
      const m = metal(id), p = mine?.p ?? b.pose(-99), q = at(id), bow = turn(aim.bow, away.get(id)?.lean ?? 0), one = z * aim.size, side = aim.bow.x <= 0 ? 1 : -1, tip = { x: q.x + bow.x, y: q.y + bow.y }, to = mine?.to ?? aim.to, down = to.y >= q.y ? 1 : -1;
      const held = (at: Spot, lies: number): void => { g.save(); g.translate(at.x, at.y); g.rotate(lies - Math.PI / 2); g.scale(one, one); sleeve(g, m); g.restore(); };
      g.save(); g.globalAlpha *= h.how * seen(id);
      if (b.by === "flies") {
        // It hangs under the hull, its nose where the bow points, and turns to its way once it is let go.
        const lies = Math.atan2(bow.y, bow.x), out = p.out ?? 0, from = { x: q.x + 0.62 * bow.x + side * Math.sin(lies) * 48 * one, y: q.y + 0.62 * bow.y - side * Math.cos(lies) * 48 * one }, off = Math.atan2(to.y - from.y, to.x - from.x) - lies;
        g.save(); g.translate(from.x, from.y); g.rotate(lies - Math.PI / 2); g.scale(one, one); struts(g, m, side); g.restore();
        g.translate(from.x + (to.x - from.x) * out, from.y + (to.y - from.y) * out); g.rotate(lies + Math.atan2(Math.sin(off), Math.cos(off)) * up(0, 0.35, out) - Math.PI / 2); g.scale(one, one); b.draw(g, p, runs, m);
      } else if (aim.fixed && (b.by === "ship" || b.along !== undefined)) {
        // It lies along its way, and is pushed out as far as it goes.
        const way = Math.atan2(to.y - tip.y, to.x - tip.x), out = mine === null ? 0 : Math.max(0, p.near), go = Math.hypot(to.x - tip.x, to.y - tip.y) * out + 22 * one * (1 - out);
        g.translate(tip.x + Math.cos(way) * go, tip.y + Math.sin(way) * go); g.rotate(way - Math.PI / 2); g.scale(one, one); b.draw(g, { ...p, long: go / one }, runs, m);
      } else if (b.along !== undefined) { const lies = Math.atan2(bow.y, bow.x), far = b.along * one; held(tip, lies); g.translate(tip.x + Math.cos(lies) * far, tip.y + Math.sin(lies) * far); g.rotate(lies - Math.PI / 2); g.scale(side * one, one); b.draw(g, p, runs, m); }
      else {
        // What strikes from where it hangs, because a hand has it, is hinged at the bow and reaches as far as that hand.
        const [x, y] = b.stand, long = Math.hypot(x, y), there = Math.hypot(to.x - tip.x, to.y - tip.y), open = aim.fixed && mine === null ? 0 : b.folds === undefined ? 1 : up(0, 0.75, p.near), size = one * FOLDED * (1 - open) + (aim.fixed ? Math.min(one, there / long) : one) * open;
        const looks = b.folds === undefined ? 0 : Math.max(0, -y * Math.cos(b.folds)) * FOLDED * one, on = 1 - (1 - open) * Math.min(1, ((1 - OUT) * looks) / Math.max(1, Math.hypot(bow.x, bow.y)));
        const lies = Math.atan2(down * bow.y, side * bow.x) - Math.PI / 2 + (b.folds ?? 0), goes = aim.fixed ? Math.atan2(down * (to.y - tip.y), side * (to.x - tip.x)) - Math.atan2(-y, -x) : 0;
        held({ x: q.x + bow.x * on, y: q.y + bow.y * on }, Math.atan2(bow.y, bow.x)); g.translate(q.x + bow.x * on, q.y + bow.y * on); g.scale(side * size, down * size); g.rotate(goes + Math.atan2(Math.sin(lies - goes), Math.cos(lies - goes)) * (1 - open)); g.translate(-x, -y); b.draw(g, p, runs, m);
      }
      g.restore();
    }
  }
}
