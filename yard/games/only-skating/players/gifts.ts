// What reaches a run and how: whole runs taken at random through every page of the game, and each thing that came to be
// hers, or stopped being hers, with the act that brought it and whether leaving it was one of the answers.
//
//   node games/only-skating/players/gifts.ts [--runs 200] [--from 0] [--difficulty hard]
//
// The owner, 2026-12-22: whatever carries a drawback can be refused, wherever it comes from. So a row whose `free` is not
// its `n` is something a run was made to take. Her fights are won for her (every foe stands at 1 health and
// nothing hurts her), since this asks what a run is given and not whether it lives; the acts in a fight are drawn at random too, so
// whatever a fight puts in her deck for good is met as well.

import type { Action, Game, GameState, LegalAction, RunState } from "../../../packages/core/src/index.ts";
import { cloneState, legalActions, newRun, seed, step } from "../../../packages/core/src/index.ts";
import { game as pack } from "../content/index.ts";
import type { PartKey } from "../content/keys.ts";
import { part } from "../content/keys.ts";
import { debtRunOf } from "../mechanics/state.ts";
import { WALK_ON } from "../mechanics/debt/hub.ts";

/** One thing that came or went: what kind of thing, which one, the act that did it, where, and the answers she had. */
export type Came = {
  readonly what: "part" | "part gone" | "card" | "card gone" | "card fixed" | "blessing" | "most health" | "coin";
  readonly which: string;
  readonly by: Action["t"];
  /** The page it came on: a choice's kind, a study's work, or the screen's own name; `opening` for the run's first parts. */
  readonly on: string;
  readonly act: number;
  /** What else she could have answered, so that it did not come. */
  readonly leaves: readonly string[];
};

/** The answers that turn a page's offer down. */
const LEAVES: ReadonlySet<Action["t"]> = new Set<Action["t"]>(["skipCard", "leaveRelic", "leaveFence", "finishStudy"]);
const isLeave = ({ action }: LegalAction): boolean => LEAVES.has(action.t) || (action.t === "mech" && action.payload === WALK_ON);

/** Parts whose own words have a fight change the deck for good: she took the part knowing it. What a place takes is asked of the turn's other ends (`endsWithout`). */
const EATS: readonly PartKey[] = ["wood_chipper", "can_of_worms", "stamp_of_approval"];

const pageOf = (s: GameState): string => {
  const at = s.screen;
  if (at.screen === "reward") {
    const head = at.queue[0];
    return head === undefined ? "reward" : `${head.choice}${"opening" in head && head.opening === true ? " (opening)" : ""}`;
  }
  return at.screen === "study" ? `study: ${at.does ?? "upgrade"}` : at.screen;
};

const kept = (run: RunState) => Object.values(run.deck).filter((c) => c.lifetime === "run");

/** What the run has now and had not, or had and has not. */
function changes(a: RunState, b: RunState): Pick<Came, "what" | "which">[] {
  const out: Pick<Came, "what" | "which">[] = [];
  for (const r of b.relics) if (!a.relics.includes(r)) out.push({ what: "part", which: r });
  for (const r of a.relics) if (!b.relics.includes(r)) out.push({ what: "part gone", which: r });
  const [was, is] = [new Map(kept(a).map((c) => [c.uid, c])), new Map(kept(b).map((c) => [c.uid, c]))];
  for (const [uid, c] of is) {
    const old = was.get(uid);
    if (old === undefined) out.push({ what: "card", which: c.card });
    else if (old.tier !== c.tier || old.card !== c.card) out.push({ what: "card fixed", which: c.card });
  }
  for (const [uid, c] of was) if (!is.has(uid)) out.push({ what: "card gone", which: c.card });
  const held = new Set(debtRunOf(a)?.blessings.map((x) => x.id));
  for (const g of debtRunOf(b)?.blessings ?? []) if (!held.has(g.id)) out.push({ what: "blessing", which: g.id });
  if (b.maxHp < a.maxHp) out.push({ what: "most health", which: String(b.maxHp - a.maxHp) });
  if (b.gold < a.gold) out.push({ what: "coin", which: a.relics.includes(part("sponsors_sticker")) ? "her sticker's" : "less" });
  return out;
}

/** The other ends of her turn that it would not have come of: a place may ask for a card at one of them (More Attendants, for the last trick of a landing that clears the room), and she picks which she takes. */
const endsWithout = (game: Game, s: GameState, legal: readonly LegalAction[], c: Pick<Came, "what" | "which">): string[] =>
  legal
    .filter(({ action }) => action.t === "endTurn")
    .filter(({ action }) => {
      const r = step(game, s, action);
      return r.ok && !changes(s.run, r.state.run).some((x) => x.what === c.what && x.which === c.which);
    })
    .map((l) => l.key as string);

/** Health no fight can take, for as long as one lasts. */
const UNHURT = 99_999;
/** Every foe at 1 health and she past all harm: the next landing wins. */
function eased(s: GameState): GameState {
  if (s.screen.screen !== "encounter") return s;
  const out = cloneState(s);
  out.run.hp = UNHURT;
  if (out.screen.screen === "encounter") for (const e of out.screen.enc.enemies) if (e.hp > 1) e.hp = 1;
  return out;
}

/** A run's own dice (mulberry32). */
function dice(n: number): (below: number) => number {
  let a = n >>> 0;
  return (below) => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % below;
  };
}

/** One run walked at random to its end: all that came and went. */
export function walk(n: number, difficulty: "regular" | "hard" = "hard", game: Game = pack, most = 6000): { readonly came: readonly Came[]; readonly ended: string; readonly act: number } {
  const roll = dice(n);
  const came: Came[] = [];
  let s = newRun(game, { seed: seed(n), difficulty });
  for (let i = 0; i < most && s.screen.screen !== "over"; i++) {
    s = eased(s);
    const legal = legalActions(game, s);
    // Every other run goes down the hole and on to its end, where few would come by chance.
    const below = n % 2 === 0 ? [] : legal.filter(({ action }) => action.t === "travel" && s.run.map?.stops.find((x) => x.id === action.stop)?.detour === true);
    const open = below.length > 0 ? below : legal;
    // In a fight a landing soon enough: of several acts drawn, the first that ends the turn.
    const at = [0, ...(s.screen.screen === "encounter" ? [1] : [])].map(() => open[roll(open.length)]!);
    const { action } = at.find((l) => l.action.t === "endTurn") ?? at[0]!;
    const r = step(game, s, action);
    if (!r.ok) throw new Error(`run ${n}: ${JSON.stringify(action)} was listed and refused`);
    const fight = s.screen.screen === "encounter";
    const eats = EATS.filter((k) => s.run.relics.includes(part(k)));
    const leaves = fight ? eats : legal.filter(isLeave).map((l) => l.key as string);
    for (const c of changes(s.run, r.state.run)) came.push({ ...c, by: action.t, on: pageOf(s), act: Number(s.run.act), leaves: fight && action.t === "endTurn" ? [...leaves, ...endsWithout(game, s, legal, c)] : leaves });
    s = r.state;
    if (s.screen.screen !== "encounter" && s.run.hp > s.run.maxHp) s = { ...s, run: { ...s.run, hp: s.run.maxHp } };
  }
  return { came, ended: s.screen.screen === "over" ? s.screen.result : "never ended", act: Number(s.run.act) };
}

if (process.argv[1] !== undefined && import.meta.url.endsWith(process.argv[1].split("/").at(-1)!)) {
  const flag = (name: string, or: string): string => (process.argv.includes(`--${name}`) ? process.argv[process.argv.indexOf(`--${name}`) + 1]! : or);
  const [runs, from] = [Number(flag("runs", "200")), Number(flag("from", "0"))];
  const rows = new Map<string, { n: number; free: number; which: Map<string, number> }>();
  const ends = new Map<string, number>();
  for (let i = from; i < from + runs; i++) {
    const w = walk(i, flag("difficulty", "hard") as "regular" | "hard");
    ends.set(`${w.ended} in act ${w.act}`, (ends.get(`${w.ended} in act ${w.act}`) ?? 0) + 1);
    for (const c of w.came) {
      const key = `${c.what.padEnd(12)} on ${c.on.padEnd(22)} by ${c.by}`;
      const row = rows.get(key) ?? { n: 0, free: 0, which: new Map<string, number>() };
      row.n++;
      if (c.leaves.length > 0) row.free++;
      row.which.set(c.which, (row.which.get(c.which) ?? 0) + 1);
      rows.set(key, row);
    }
  }
  console.log(`${runs} runs: ${[...ends].map(([k, v]) => `${v} ${k}`).join(", ")}`);
  for (const [key, r] of [...rows].sort(([a], [b]) => a.localeCompare(b))) {
    const which = [...r.which].sort((a, b) => b[1] - a[1]);
    console.log(`${r.free === r.n ? "      " : "FORCED"} ${key.padEnd(58)} ${String(r.n).padStart(6)} times, could be left ${r.free}   ${which.slice(0, 6).map(([k, v]) => `${k} ${v}`).join(", ")}${which.length > 6 ? `, ${which.length - 6} more` : ""}`);
  }
}
