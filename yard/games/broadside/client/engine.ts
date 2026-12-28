// The run as the shell holds it. THE SHELL'S SESSION IS THE ONE MASTER OF THE RUN: the page (play/) asks it for every
// step and draws what comes back, and writes no run down itself. The rules are play/run/road.mjs and nothing is worked
// out here a second time. Needs no page, so a recorded run is played again through it in Node.

import { fight, run } from "../content/run.ts";
import { WORDS } from "../play/grid/shadow/words.mjs";
import { DOORS } from "../play/run/doors.mjs";
import type { Run, Ship, Stands } from "../play/run/road.mjs";
import { VERSION } from "../play/run/road.mjs";
import { backs, undone, undoNames } from "../play/run/undo.mjs";
import type { RunMark } from "../../../packages/protocol/src/runlog/marks.ts";
import type { ActionKey, Engine, Legal, Log } from "../../../packages/shell/src/engine.ts";
import type { ShellState } from "../../../packages/shell/src/game.ts";

/** What the shell keeps of a step: a fight begun, a fight ended, the run ended, and whether the step can be taken back. */
export type Said =
  | { readonly e: "begun"; readonly id: string }
  | { readonly e: "played"; readonly card: string; readonly name: string }
  | { readonly e: "fought"; readonly id: string; readonly won: boolean; readonly away: boolean; readonly left: number; readonly turns: number; readonly act: boolean }
  | { readonly e: "end"; readonly won: boolean }
  | { readonly e: "now"; readonly back: boolean };

export type Act = { readonly key: string; readonly kind: string };
export type Model = { readonly run: Run | null; readonly shell: ShellState };
/** What a run leaves to the next one: the ship that was lost last, which The Other One may have (../play/run/road.mjs `start`). */
/** beaten: every captain that was ever beaten, at the end of an act or on the way, by the id of his fight. In the ship of some of them one can set out. */
export type Profile = { readonly lost: Ship | null; readonly beaten: readonly string[] };
export type Shape = {
  readonly state: Run;
  readonly obs: Run;
  readonly action: Act;
  readonly event: Said;
  readonly view: null;
  readonly profile: Profile;
  readonly model: Model;
  readonly local: null;
  readonly msg: never;
  readonly place: string;
};

/** What a thing is made of, without what stands in it: a saved run of another shape is another build's. */
function shape(x: unknown): unknown {
  if (Array.isArray(x)) return x.length === 0 ? [] : [shape(x[0])];
  if (typeof x !== "object" || x === null) return typeof x;
  return Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, shape(v)]);
}
function print(x: unknown): string {
  let h = 0x811c9dc5;
  for (const c of JSON.stringify(x)) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  return h.toString(16).padStart(8, "0");
}
/** Every id a saved run can hold, and the shape of a run, of a fight and of a match. A number that changes keeps the runs that are saved. */
const { cards, drilled, parts, ways, lineups } = fight.ROAD;
const CONTENT = print([VERSION, Object.keys(fight.NAMES), Object.keys(cards), drilled, Object.keys(parts), ways, [...fight.LINEUPS, ...lineups].map((l) => l.id), shape(run.start(1, "hard")), shape(fight.start(1, fight.LINEUPS[0]!.id, "hard")), shape(fight.start(1, fight.MATCHES[0]!.id, "hard"))]);

const ids = (x: unknown): x is readonly string[] => Array.isArray(x) && x.every((id) => typeof id === "string");
/** A ship out of the store, which may hold anything. What this build has not of it drops out as the run begins. */
const ship = (x: unknown): Ship | null => { const { deck, parts } = (x ?? {}) as Partial<Ship>; return ids(deck) && ids(parts) ? { deck, parts } : null; };

const said = (log: Log<Said>): readonly Said[] => log.filter((x): x is Said => "e" in x);
const named = undoNames(run, WORDS, fight.ROAD.bays);
const fightName = (id: string): string => run.lineup(id)?.name ?? id;

/** Every ship of a captain that one can set out in, open to whoever has the address, `?trial&start=ships`, on Regular `?trial&start=ships-regular`; the saved run is left alone. In the game a captain has to be beaten first (`profiles.afterRun`). */
const SETS_OUT = { ships: "hard", "ships-regular": "regular" } as const;

export const engine: Engine<Shape> = {
  schema: 1,
  contentHash: (variant) => (variant === null ? CONTENT : null),
  migrateSave(saved) {
    const s = run.migrate(saved as Run);
    // One that has ended has nothing to choose any more, and its last page is where it is kept.
    return s !== null && (s.end !== null || run.legal(s).length > 0) ? s : null;
  },
  variants: [],
  variantOf: () => null,
  newRun: ({ seed, difficulty }, { lost, beaten }) => run.start(seed, difficulty, lost, Object.keys(run.starters).filter((id) => beaten.includes(run.starters[id]!.beaten))),
  // Each who ends an act, opened directly by the page's address, for the owner and for test players: `?trial&start=carrier`. On Hard, with
  // what a real run had when it came to him, another one each time.
  starts: Object.fromEntries(DOORS.flatMap((doors, act) => run.act(act).end.map((id) => [id.replace("match.", ""), (seed: number) => run.meets(seed, id, doors[seed % doors.length]!, doors[(seed + 1) % doors.length]!)] as const)).concat(Object.entries(SETS_OUT).map(([name, hard]) => [name, (seed: number) => run.start(seed, hard, null, Object.keys(run.starters))] as const))),
  observe: (s) => s,
  // Without what is chosen already: the page goes on at a press on it and gives no order (road.js `act`), and whoever plays by this list pressed the same card six times.
  legal: (s) => run.legal(s, false).map(({ key, kind }): Legal<Shape> => ({ key: key as ActionKey, action: { key, kind } })),
  step(s, key) {
    // The rules say what can be done, by refusing: the page makes some keys of what it sees (a ship sent to a place).
    let done: ReturnType<typeof run.step>;
    try {
      done = run.step(s, key);
    } catch (e) {
      if (e instanceof Error && e.message.startsWith("cannot ")) return { ok: false, reason: e.message };
      throw e;
    }
    const { state, events } = done;
    const log: Said[] = [];
    const [what, uid] = key.split(":"), card = what === "card" ? (s.fight as Stands | null)?.hand.find((c) => c.uid === uid) : undefined;
    if (card !== undefined) log.push({ e: "played", card: card.id, name: fight.NAMES[card.id] ?? card.id });
    // A swing is no card, but the page of a kept run tells it among what she did in a turn (packages/shell, docs kept-runs.md).
    if (s.place === "fight" && /^(wheel|tugs)$/.test(what!)) log.push({ e: "played", card: "swing", name: named(s, key) });
    if (state.log.length > s.log.length && s.fight !== null) {
      const { id, left, away } = state.log.at(-1)!;
      log.push({ e: "fought", id, won: left > 0 && away === undefined, away: away !== undefined, left, turns: fight.see(s.fight).turn, act: state.act > s.act || state.end === "won" });
    }
    if (state.place === "fight" && s.place !== "fight") log.push({ e: "begun", id: state.fighting ?? "" });
    if (state.end !== null) log.push({ e: "end", won: state.end === "won" });
    // The page's own rule for Undo (table.js `press`): an order can be taken back until the turn ends or a card is drawn.
    // What a captain has ordered comes as a key too, `his:...`, and is not the player's to take back. At a stop every choice
    // can be, until she sails: "It should also let you undo shopping decisions and choices when you haven't moved on yet"
    // (the owner, 2026-12-24; the whole of it is in ../play/run/undo.mjs). How far back it goes on Regular is the shell's.
    log.push({ e: "now", back: s.place === "stop" ? backs(key) : s.place === "fight" && state.place === "fight" && !/^(end|his)\b/.test(key) && !events.some((e) => e.t === "draw") });
    return { ok: true, state, action: { key, kind: key.split(":")[0]! }, log };
  },
  present: () => null,
  fold: () => null,
  differ: () => null,
  shown: () => [],
  name: named,
  narrate: () => [],
  own: () => true,
  undoable: (_a, log) => said(log).some((e) => e.e === "now" && e.back),
  undoSpan: undone,
  ended(log) {
    const end = said(log).find((e) => e.e === "end");
    return end?.e === "end" ? (end.won ? "won" : "lost") : null;
  },
  closesChunk: (log) => said(log).some((e) => e.e === "fought" || e.e === "end"),
  marks: (log, _before, after) =>
    said(log).flatMap((e): RunMark[] => {
      if (e.e === "begun") return [{ t: "fight", id: e.id, name: fightName(e.id), hp: after.hull }];
      if (e.e === "played") return [{ t: "play", card: e.card, name: e.name }];
      return e.e === "fought" ? [{ t: "fought", result: e.away ? "away" : e.won ? "won" : "lost", hp: e.left, turns: e.turns, ...(e.act ? { act: true as const } : {}) }] : [];
    }),
  seedIfOver: (s) => (s.end === null ? null : s.seed),
  profiles: {
    fresh: { lost: null, beaten: [] },
    // For a day a profile kept the ships themselves, and not whom they are from.
    parse: (raw) => {
      const { lost, beaten, ships } = (raw ?? {}) as { lost?: unknown; beaten?: unknown; ships?: unknown }, ids = (q: unknown): string[] => (Array.isArray(q) ? q.filter((id) => typeof id === "string") : []);
      return { lost: ship(lost as Parameters<typeof ship>[0]), beaten: [...new Set([...ids(beaten), ...ids(ships).flatMap((id) => run.starters[id]?.beaten ?? [])])] };
    },
    started: (p) => p,
    // Whoever is beaten at the end of an act leaves his ship: from the next run on one can set out in it, as small as it was before him.
    afterRun: (p, { deck, parts, log }, result) => ({ lost: result === "lost" ? { deck, parts } : p.lost, beaten: [...new Set([...p.beaten, ...log.flatMap((q) => (q.id !== undefined && /^(end|captain)$/.test(q.kind) && q.left > 0 && !q.away ? [q.id] : []))])] }),
  },
};
