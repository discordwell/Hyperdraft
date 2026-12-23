// The run as the shell holds it. THE SHELL'S SESSION IS THE ONE MASTER OF THE RUN: the page (play/) asks it for every
// step and draws what comes back, and writes no run down itself. The rules are play/run/road.mjs and nothing is worked
// out here a second time. Needs no page, so a recorded run is played again through it in Node.

import { fight, run } from "../content/index.ts";
import type { Past, Run } from "../play/run/road.mjs";
import { VERSION, leaves } from "../play/run/road.mjs";
import type { RunMark } from "../../../packages/protocol/src/runlog/marks.ts";
import type { ActionKey, Engine, Legal, Log } from "../../../packages/shell/src/engine.ts";
import type { ShellState } from "../../../packages/shell/src/game.ts";

/** What the shell keeps of a step: a fight begun, a fight ended, the run ended, and whether the step can be taken back. */
export type Said =
  | { readonly e: "begun"; readonly id: string }
  | { readonly e: "fought"; readonly id: string; readonly won: boolean; readonly left: number; readonly turns: number }
  | { readonly e: "end"; readonly won: boolean }
  | { readonly e: "now"; readonly back: boolean };

export type Act = { readonly key: string; readonly kind: string };
export type Model = { readonly run: Run | null; readonly shell: ShellState; readonly past: Past };
export type Shape = {
  readonly state: Run;
  readonly obs: Run;
  readonly action: Act;
  readonly event: Said;
  readonly view: null;
  readonly profile: Past;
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
/** Every id a saved run can hold, and the shape of a run and of a fight. A number that changes keeps the runs that are saved. */
const { cards, drilled, parts, ways, lineups } = fight.ROAD;
const CONTENT = print([VERSION, Object.keys(fight.NAMES), Object.keys(cards), drilled, Object.keys(parts), ways, [...fight.LINEUPS, ...lineups].map((l) => l.id), shape(run.start(1, "hard")), shape(fight.start(1, fight.LINEUPS[0]!.id, "hard"))]);

const said = (log: Log<Said>): readonly Said[] => log.filter((x): x is Said => "e" in x);
const fightName = (id: string): string => run.lineup(id)?.name ?? id;

export const engine: Engine<Shape> = {
  schema: 1,
  contentHash: (variant) => (variant === null ? CONTENT : null),
  migrateSave(saved) {
    const s = saved as Run;
    return run.opens(s) === null && run.legal(s).length > 0 ? s : null;
  },
  variants: [],
  variantOf: () => null,
  newRun: ({ seed, difficulty }, past) => run.start(seed, difficulty, past),
  observe: (s) => s,
  legal: (s) => run.legal(s).map(({ key, kind }): Legal<Shape> => ({ key: key as ActionKey, action: { key, kind } })),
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
    if (state.log.length > s.log.length && s.fight !== null) {
      const { id, left } = state.log.at(-1)!;
      log.push({ e: "fought", id, won: left > 0 && state.end !== "lost", left, turns: fight.see(s.fight).turn });
    }
    if (state.place === "fight" && s.place !== "fight") log.push({ e: "begun", id: state.fighting ?? "" });
    if (state.end !== null) log.push({ e: "end", won: state.end === "won" });
    // The page's own rule for Undo (table.js `press`): an order can be taken back until the turn ends or a card is drawn.
    log.push({ e: "now", back: s.place === "fight" && state.place === "fight" && key !== "end" && !events.some((e) => e.t === "draw") });
    return { ok: true, state, action: { key, kind: key.split(":")[0]! }, log };
  },
  present: () => null,
  fold: () => null,
  differ: () => null,
  shown: () => [],
  name: (s, key) => run.legal(s).find((k) => k.key === key)?.text ?? key,
  narrate: () => [],
  own: () => true,
  undoable: (_a, log) => said(log).some((e) => e.e === "now" && e.back),
  ended(log) {
    const end = said(log).find((e) => e.e === "end");
    return end?.e === "end" ? (end.won ? "won" : "lost") : null;
  },
  closesChunk: (log) => said(log).some((e) => e.e === "fought" || e.e === "end"),
  marks: (log, _before, after) =>
    said(log).flatMap((e): RunMark[] => {
      if (e.e === "begun") return [{ t: "fight", id: e.id, name: fightName(e.id), hp: after.districts }];
      return e.e === "fought" ? [{ t: "fought", result: e.won ? "won" : "lost", hp: e.left, turns: e.turns }] : [];
    }),
  seedIfOver: (s) => (s.end === null ? null : s.seed),
  profiles: {
    fresh: { people: 0, drawer: null, captains: 0, stoves: 0 },
    parse(raw) {
      const p = (typeof raw === "object" && raw !== null ? raw : {}) as { readonly [k in keyof Past]?: unknown };
      const n = (x: unknown): number => (typeof x === "number" && x > 0 ? Math.floor(x) : 0);
      return { people: n(p.people), drawer: typeof p.drawer === "string" && p.drawer in fight.NAMES ? p.drawer : null, captains: n(p.captains), stoves: n(p.stoves), ...(p.before === undefined ? {} : { before: n(p.before) }) };
    },
    started: (p) => p,
    afterRun: (p, s) => leaves(p, s),
  },
};
