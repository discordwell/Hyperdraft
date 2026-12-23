// What moves of the rules of the Sparks' hunts besides the animals (the owner, 2026-12-21: "I want to make the mechanic
// something that a human will infer, without text, simply from how the visual elements work"): the teeth round each that
// strikes the Daggertooth, the ink of the Long Arms, the lights before the Loosejaw, whom the Fangtooth counts, the hook of the
// Pram Bug, the arms of the Cold Squid's kin on the food. State and motion only, as scene.ts is; what they look like is skin-sparks.ts's.

import { subjectOf } from "../../skin/cast.ts";
import { FIG } from "../shape.tsx";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Board, Fish, Hunter, Kin, Lane } from "./board.ts";
import type { Measure, Pt } from "./measure.ts";
import type { Moving, Scene } from "./scene.ts";
import { clamp, lerp } from "./measure.ts";
import { follow } from "./scene.ts";
import { strand } from "./skin-paint.ts";
import { byHunter, struckAt } from "./stand.ts";

/** The teeth round one of hers that strikes: how many, how far they stand out, and how far they have shut on it. */
export type Bite = Moving & { n: number; open: number; shut: number };
/** How bright the light of a Lightfish is, how far it is turned on the glare and not on the hunter itself, and where it shines from. */
export type Beam = Moving & { open: number; cross: number };
/** One of hers the Fangtooth counts: its shape, how far that stands in each of its strikes, and how bright the thread from it is lit as it is counted. */
export type Seen = Moving & { readonly art: string; open: number; lit: number };
/** The Pram Bug's long hook, out of the strike that reaches Maren: where it points, how far it has got there, and how far it is shut on whom it takes. */
export type Hook = Moving & { who: FigureId | null; x: number; y: number; way: number; shut: number };
/** The long arm of a Squid that is quicker at the food than hers: how far it is out, and where its end is. */
export type Grab = Moving & { way: number; pts: readonly Pt[] };
export type SparksNow = {
  readonly bites: Map<number, Bite>;
  /** Whom they have shut on, as far as the replay has told, and when. */
  readonly bitten: Map<number, number>;
  /** When the Long Arms jetted, while it is out of reach; how thick the ink it left hangs where it was, 0 to 1; and how far the rehearsal of the plan has it gone. */
  jet: Moving & { at: number | null; ink: number; soon: number };
  /** The beam of each Lightfish that shines, by its uid; and how far the glare where they cross hides the one behind it. */
  readonly beams: Map<number, Beam>;
  glare: Moving & { hides: number };
  /** Whom of hers the Fangtooth has before its eyes, by their ids, in the order they came. */
  readonly crowd: Map<number, Seen>;
  hook: Hook;
  /** By the figure of each Squid that reaches for the food. */
  readonly grabs: Map<FigureId, Grab>;
};
export const newSparks = (): SparksNow => ({ bites: new Map(), bitten: new Map(), jet: { v: {}, at: null, ink: 0, soon: 0 }, beams: new Map(), glare: { v: {}, hides: 0 }, crowd: new Map(), hook: { v: {}, who: null, x: 0, y: 0, way: 0, shut: 0 }, grabs: new Map() });

const wordOf = (h: Pick<Hunter, "own"> | null): string | undefined => h?.own?.word;
/** One that cuts whoever strikes it, by as many as strike. */
const cuts = (h: Pick<Hunter, "own"> | null): boolean => wordOf(h) === "cuts";
/** Whom of hers its teeth will shut on: each whose strike gets to it. */
export const cutBy = (b: Pick<Board, "fish" | "hunter">): readonly Fish[] => (cuts(b.hunter) ? b.fish.filter((f) => f.strike?.at === "h" && f.strike.n > 0) : []);

/** One that takes only so much in a turn, then jets out of reach; and whether it has. */
export const jets = (h: Pick<Hunter, "own"> | null): boolean => h?.own?.jet != null;
export const jetted = (s: Pick<Scene, "sparks">): boolean => s.sparks.jet.at !== null;
/** Where it is then: small, up in the corner of the water, as far off as it goes. */
export const farOff = (m: Measure): Pt & { readonly s: number } => ({ x: m.W - 84, y: 58, s: 0.4 });

/** One whose strikes are as much stronger as she has followers. */
export const crowds = (h: Pick<Hunter, "own"> | null): boolean => wordOf(h) === "crowds";
/** Whom it will count as its turn begins: hers that will not have sunk by then, and who comes with the card in the hand. */
export function crowdOf(b: Pick<Board, "fish" | "ghosts" | "hunter">): readonly { readonly id: number; readonly art: string }[] {
  if (!crowds(b.hunter)) return [];
  const all = [...b.fish.filter((f) => f.dies !== "now" && f.dies !== "end" && !f.leaves), ...b.ghosts.filter((x) => !x.goes)];
  return all.map(({ id, art }) => ({ id, art })).slice(0, b.hunter!.own!.will);
}

/** One that makes a Pram of her smallest for the first strike of its that gets to her; and how many Prams it pushes at once (content/foes.ts `most`). */
export const takesPrams = (h: Pick<Hunter, "own"> | null): boolean => wordOf(h) === "barrels";
export const PRAMS = 2;
/** The strike of its that takes somebody by the plan: the first that gets to Maren. */
export const taker = (b: Pick<Board, "lanes">): Lane | undefined => b.lanes.find((l) => byHunter(l.ref) && l.comes && l.reaches > 0);

/** One whose kin eat before hers do, and are not tapped by it. */
export const races = (h: Pick<Hunter, "own"> | null): boolean => wordOf(h) === "races";
/** Who of them has an arm on the food: each that gets some and holds nobody with its arms. */
const grabbers = (b: Pick<Board, "kin" | "hunter">): readonly Kin[] => (races(b.hunter) ? b.kin.filter((k) => k.does === "eat" && k.ate > 0 && k.holds === null) : []);

/** One that tires, on the turn before it is fresh again: it gets its breath back. */
export const rests = (h: Pick<Hunter, "own"> | null): boolean => wordOf(h) === "tires" && h!.own!.will < h!.own!.wears - 0.4;

/** One that nobody finds while so many of its kin shine before it; whether that is so now; and whether that kin shines. */
export const behindLights = (h: Pick<Hunter, "own"> | null): boolean => wordOf(h) === "lights";
const shines = (k: Pick<Kin, "art" | "dazzled">): boolean => subjectOf(k.art)?.id === "lightfish" && !k.dazzled;
/** Where their beams cross, before its jaws, and a strike that does not find it ends. */
export function glareAt(s: Pick<Scene, "board" | "m">, w: number): Pt {
  const at = struckAt(s.board, s.m, w * 0.38);
  return { x: at.x - 34, y: at.y - 6 };
}

/** How long a set of teeth stays shut before it lets go, in seconds. */
const HOLDS = 0.32;

export function stepSparks(s: Scene, dt: number): void {
  const { board: b, sparks: now } = s;
  const H = b.hunter === null ? undefined : s.actor(b.hunter.fig);
  // Full, it goes; and comes back for the hunt's turn.
  const away = jets(b.hunter) && H !== undefined && !H.gone && !s.past.dead.has(H.id) && !s.past.hunt && (b.playing ? s.past.jetted : s.had() >= 1);
  if (away && now.jet.at === null) {
    now.jet.at = s.clock;
    s.puffs(H!.x, H!.y);
  } else if (!away) now.jet.at = null;
  follow(now.jet, "ink", away ? 1 : 0, away ? 16 : 3.4, dt);
  const soon = !away && jets(b.hunter) && b.planning && b.hunter!.own!.jet!.will >= 1 && s.spent();
  follow(now.jet, "soon", soon ? 1 : 0, soon ? 13 : 8, dt);
  if (!b.playing && !s.telling()) now.bitten.clear();
  const lit = !behindLights(b.hunter) ? [] : b.kin.filter((k) => shines(k) && !s.past.dead.has(k.fig) && s.actor(k.fig)?.gone === false && s.actor(k.fig)?.out === false);
  // One that sinks takes its light with it: once all have that will, it is as the plan has it.
  const sinks = b.kin.filter((k) => k.dies !== null);
  const own = behindLights(b.hunter) ? b.hunter!.own! : null;
  const hidden = own !== null && H !== undefined && !H.gone && (b.playing && sinks.length > 0 && sinks.every((k) => s.past.dead.has(k.fig)) ? own.will : own.wears) >= 1;
  follow(now.glare, "hides", hidden ? 1 : 0, hidden ? 9 : 5, dt);
  for (const k of lit) if (!now.beams.has(k.uid)) now.beams.set(k.uid, { v: {}, open: 0, cross: hidden ? 1 : 0 });
  for (const [uid, q] of now.beams) {
    const on = lit.some((k) => k.uid === uid);
    follow(q, "open", on ? 1 : 0, on ? 7 : 12, dt);
    follow(q, "cross", hidden ? 1 : 0, 6, dt);
    if (!on && q.open < 0.03) now.beams.delete(uid);
  }
  // It has hold of that one till it has come over: then the hook goes back for another.
  const goes = takesPrams(b.hunter) ? b.fish.find((f) => f.goes === "over" && s.actor(f.fig)?.gone === false) : undefined;
  const prey = goes === undefined ? undefined : s.actor(goes.fig);
  if (prey !== undefined) {
    if (now.hook.who === null) Object.assign(now.hook, { x: prey.x, y: prey.y });
    now.hook.who = prey.id;
    follow(now.hook, "x", prey.x, 13, dt);
    follow(now.hook, "y", prey.y, 13, dt);
  }
  const taken = prey !== undefined && s.past.dead.has(prey.id);
  follow(now.hook, "way", prey === undefined ? 0 : taken || s.calm ? 1 : 0.94 + 0.04 * Math.sin(s.clock * 2.2), prey === undefined ? 9 : 7, dt);
  follow(now.hook, "shut", taken ? 1 : 0, taken ? 30 : 8, dt);
  if (prey === undefined && now.hook.way < 0.04) now.hook.who = null;
  // Out along the seabed over whoever of hers waits there, onto the heap; with what it has it comes back faster than it went.
  const on = grabbers(b);
  on.forEach((k, i) => {
    const a = s.actor(k.fig);
    if (a === undefined || a.gone) return;
    let q = now.grabs.get(k.fig);
    if (q === undefined) now.grabs.set(k.fig, (q = { v: {}, way: s.calm ? 1 : 0, pts: [] }));
    const fed = s.past.fed.has(k.fig);
    follow(q, "way", fed ? 0 : 1, fed ? 21 : 9 - i, dt, fed ? 1 : 0.8);
  });
  for (const [fig, q] of now.grabs) {
    const a = s.actor(fig);
    const i = on.findIndex((k) => k.fig === fig);
    if (i < 0) follow(q, "way", 0, 16, dt);
    if (a === undefined || a.gone || (q.way < 0.03 && (i < 0 || s.past.fed.has(fig)))) {
      now.grabs.delete(fig);
      continue;
    }
    const A = { x: a.x + a.f * a.w * 0.34 * Math.cos(a.rot), y: a.y + a.f * a.w * 0.34 * Math.sin(a.rot) };
    const nth = Math.max(0, i);
    const T = { x: s.m.food.x + 24 + 34 * (nth - (Math.max(1, on.length) - 1) / 2), y: s.m.food.y - 4 };
    const way = Math.max(0, q.way);
    const B = { x: lerp(A.x, T.x, way), y: lerp(A.y, T.y, way) };
    q.pts = strand(A, B, { sag: -(84 + 20 * nth) * way, wave: s.calm ? 0 : 5 + 10 * (1 - clamp(way)), phase: s.clock * 2.6 + nth, loops: 1.3 });
  }
  const seen = crowdOf(b);
  for (const f of seen) if (!now.crowd.has(f.id)) now.crowd.set(f.id, { v: {}, art: f.art, open: 0, lit: 0 });
  for (const [id, q] of now.crowd) {
    const on = seen.some((f) => f.id === id);
    follow(q, "open", on ? 1 : 0, on ? 12 : 9, dt, on ? 0.6 : 1);
    follow(q, "lit", 0, 4, dt);
    if (!on && (q.open < 0.03 || s.calm)) now.crowd.delete(id);
  }
  const due = new Set(cutBy(b).filter((f) => !now.bitten.has(f.id) && !s.past.dead.has(f.fig) && !(b.playing && s.past.hunt)).map((f) => f.id));
  for (const id of due) if (!now.bites.has(id)) now.bites.set(id, { v: {}, n: 0, open: 0, shut: 0 });
  for (const [id, q] of now.bites) {
    const has = due.has(id);
    const at = now.bitten.get(id);
    const a = s.actor(FIG.follower(id));
    if (has) follow(q, "n", b.hunter?.own?.will ?? 0, 13, dt);
    // They shut on it, hold it a moment, and are gone.
    if (at !== undefined) follow(q, "shut", 1, 34, dt);
    follow(q, "open", has || (at !== undefined && s.clock < at + HOLDS) ? 1 : 0, has ? 10 : 16, dt);
    if (!has && (q.open < 0.03 || a === undefined || a.gone || s.calm)) now.bites.delete(id);
  }
}
