// What the proofs of the wiki's answers (wiki/questions.ts) are written with: a question's proof, what is asked of a
// board (test/board.ts), and a run of the game's own rules (content/index.ts) with the keys it is pressed by.
//
// A proof shows what makes its answer true and what would be so otherwise: that a hand which slips sets off no Parting
// Blow is that hand beside one that is opened and does. One that would pass were the answer wrong proves nothing.

import { book, run } from "../../content/index.ts";
import { GROUPS } from "../../content/groups.ts";
import { NUMBERS } from "../../content/numbers.ts";
import type { Door } from "../../fight/door.ts";
import { start } from "../../fight/engine.ts";
import type { Act, Arm, State } from "../../fight/types.ts";
import { meetingOf } from "../../rules/reckon.ts";
import type { CardInDeck, Rank, RunState, StopKind } from "../../rules/types.ts";
import { ask, K } from "../board.ts";
import { begin } from "../quick.ts";

/** `says`: the way the answer goes, held against its first word, so that an answer turned round fails until its proof is looked at again. `shows`: what is played, in a line. */
export type Proof = { readonly says: "yes" | "no" | "fact"; readonly shows: string; readonly run: () => void };
export type Proofs = Readonly<Record<string, Proof>>;

// ---- a board -----------------------------------------------------------------------------------------------------------

export const palms = (n: number, grip?: number): string[] => Array.from({ length: n }, () => (grip === undefined ? "palm" : `palm:${grip}`));
export const shot = (rib: number, n: number, blunt = false): Act => ({ t: "shot", rib, n, ...(blunt ? { blunt } : {}) });

/** What a ship has left; 0 when it is gone. */
export const hull = (s: State, id = "f1"): number => s.foes.find((f) => f.id === id)?.hull ?? 0;
export const arm = (s: State, id: string): Arm => { const a = s.arms.find((x) => x.id === id); if (a === undefined) throw new Error(`no hand ${id}`); return a; };
export const caught = (s: State, id = "f1"): boolean => { const f = s.foes.find((x) => x.id === id); return f !== undefined && ask(s).caught(f); };
export const wound = (s: State, rib: number): number => s.wounds[rib]!.n;

/** A group of the pack as it begins, against twelve Palms. */
export const meet = (group: string, more: Partial<Parameters<typeof start>[1]> = {}): State => {
  const g = GROUPS[group]!;
  return start(K, {
    seed: 5, group, act: g.act, rank: g.rank, foes: g.foes, ...(g.arrives === undefined ? {} : { arrives: g.arrives }), ...(g.back === undefined ? {} : { back: g.back.map((kind) => ({ kind, blood: 10 })) }),
    deck: palms(12).map((id, i) => ({ uid: `c${i}`, id, way: null })), people: [], places: Array.from({ length: NUMBERS.start.arms }, () => "plain"), blood: 900, max: 900, containers: 3, lights: 40, city: 0, hits: 1, begins: [], carry: {}, ...more,
  });
};

// ---- a run -------------------------------------------------------------------------------------------------------------

export const begun = (more: Partial<RunState> = {}): RunState => ({ ...begin(3), ...more });
export const keysOf = (s: RunState): string[] => run.legal(s).map((a) => a.key);
export const go = (s: RunState, ...pressed: readonly string[]): RunState => pressed.reduce((at, key) => { const r = run.step(at, key); if (!r.ok) throw new Error(`${r.why}; there is ${keysOf(at).join(" ")}`); return r.state; }, s);
export const GROUP = "lanesTurnAbout";
/** A run in the middle of this fight. */
export const fighting = (fight: State, s = begun(), rank: Rank = "fight", group = GROUP): RunState => ({ ...s, blood: fight.blood, asks: [], place: { at: "fight", rank, group, then: [], fight } });
export const inFight = (s: RunState): State => { if (s.place.at !== "fight") throw new Error(`it is at ${s.place.at}`); return s.place.fight as State; };
export const quiet = (s: RunState): RunState => ({ ...s, place: { at: "quiet", done: 0 } });
/** It lies before the first stop of this kind, with every other stop but the way out made. */
export const before = (kind: StopKind, s = begun()): { readonly s: RunState; readonly id: string } => { const { id } = s.chart.stops.find((x) => x.kind === kind)!; return { id, s: { ...s, been: s.chart.stops.filter((x) => x.id !== id && x.kind !== "boss").map((x) => x.id) } }; };
/** And goes there. */
export const to = (s: RunState, kind: StopKind): RunState => { const near = before(kind, s); return go(near.s, `go:${near.id}`); };
/** The next fight of this run, as it begins. */
export const nextFight = (s: RunState, seed = 1): State => (book.door as Door).start({ ...meetingOf(book, s, "fight", GROUP), seed });
/** Parts that joined on the way. */
export const joined = (n: number): CardInDeck[] => Array.from({ length: n }, (_, i) => ({ uid: `x${i}`, id: JOINS, level: 0, way: null, from: "port" }));
/** A plain part off a ship. */
export const JOINS = Object.keys(book.cards).find((id) => book.cards[id]!.family === "taken" && book.cards[id]!.rarity === "common")!;
