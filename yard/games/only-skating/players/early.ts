// What a run is dealt and when, without a fight: whole roads by the game's own rules, every fight closed as won. It asks two
// things (docs/yard/only-skating/pairs.md): what no first act ever shows, and how often somebody who goes for the strong
// pairs holds one half of them, or both, by the third fight, as the first boss comes and by the end of each act, his page with it.
//
//   node games/only-skating/players/early.ts --never [--runs 10000] [--acts 1]
//   node games/only-skating/players/early.ts --hold [--runs 10000] [--acts 2] [--pairs a+b,c+d]
//   node games/only-skating/players/early.ts --met sawdust,flat_bar [--runs 10000]
//
// Who goes for them (`--hold`) takes the half of a pair she holds the other of, else any half, else nothing, buys a half when
// she has the coin, and rides towards hard fights and shops. `--never` takes and goes as it comes, down the undercity every
// other run. Neither can die, so both meet a little more than a person does.

import type { EncSim, GameState, LegalAction, Sim } from "../../../packages/core/src/index.ts";
import { caseDef, cloneState, createLog, encSim, finishEncounter, legalActions, newRun, rewardCards, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { PART_KEYS } from "../content/keys.ts";
import { shownAt, offerPlace } from "../mechanics/debt/hub.ts";
import { debtRunInit } from "../mechanics/debt/run.ts";
import { debtRunOf } from "../mechanics/state.ts";
import { BLESSINGS } from "../mechanics/types.ts";

/** The strongest two together (pairs.md): a part or a gift with a card, two parts, or two cards of the census. */
export const STRONG: readonly (readonly [string, string])[] = [
  ["flat_bar", "triple_flip"], ["flat_bar", "impossible"], ["flat_bar", "nine_hundred"], ["flat_bar", "long_rail"], ["flat_bar", "double_flip"],
  ["blood_tape", "triple_flip"], ["sponsors_sticker", "triple_flip"], ["sawdust", "powerslide"], ["sawdust", "push"], ["sawdust", "bank_it"],
  ["pro_model", "too_easy"], ["pro_model", "red_mist"], ["pro_model", "kinetic"], ["wood_chipper", "nine_hundred"], ["double_set", "broken_record"],
  ["double_set", "bolts"], ["organ_trucks", "dead_weight"], ["patchwork_deck", "kitchen_sink"], ["swellbow", "loose_trucks"],
  ["bald_grip_tape", "white_knuckles"], ["bald_grip_tape", "foresight"], ["foresight", "afterglow"],
  ["primo", "seeing_stars"], ["take_the_hit", "primo"], ["showboat", "juggling_act"],
];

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

/** What lies before her on this page, by key. */
function laid(s: GameState): string[] {
  const at = s.screen;
  if (at.screen === "reward") {
    const head = at.queue[0];
    if (head === undefined) return [];
    if (head.choice === "card") return head.options.map((o) => o.card as string);
    if (head.choice === "thing") return head.options.flatMap((o) => (o.gives === "card" ? [o.card.card as string] : []));
    return [...(head.options as readonly string[])];
  }
  if (at.screen === "fence") return [...at.stock.cards.map((c) => c.offer.card as string), ...at.stock.relics.map((r) => r.relic as string)];
  if (at.screen === "board" && offerPlace(game, s.run) !== null) return [...shownAt(game, s.run, debtRunOf(s.run) ?? debtRunInit(game, s.run), offerPlace(game, s.run)!)];
  return [];
}

/** The page that is: a choice by its kind, else the screen's own name. */
const pageOf = (s: GameState): string => (s.screen.screen === "reward" ? (s.screen.queue[0]?.choice ?? "reward") : s.screen.screen);

/** What an act of hers would give her, by key, or null. */
function gives(s: GameState, { action: a }: LegalAction): string | null {
  if (a.t === "takeRelic" || a.t === "buyRelic") return a.relic as string;
  if (a.t === "takeCard") return a.card as string;
  if (a.t === "buyCard") return s.screen.screen === "fence" ? ((s.screen.stock.cards.find((c) => c.offer.card === (a as { readonly card?: string }).card)?.offer.card as string | undefined) ?? null) : null;
  if (a.t === "takeThing" && s.screen.screen === "reward") {
    const head = s.screen.queue[0], x = head?.choice === "thing" ? head.options[a.at] : undefined;
    return x?.gives === "card" ? (x.card.card as string) : null;
  }
  if (a.t === "mech" && typeof a.payload === "string" && a.payload.startsWith("take:")) return a.payload.slice(5);
  return null;
}

const holds = (s: GameState): ReadonlySet<string> => new Set([...Object.values(s.run.deck).map((c) => c.card as string), ...(s.run.relics as readonly string[]), ...(debtRunOf(s.run)?.blessings ?? []).map((b) => b.id as string)]);

/** `boss`: whether she has come to the first boss. */
type Seen = (what: string, at: { readonly fights: number; readonly boss: boolean; readonly on: string }) => void;
type Goes = readonly (readonly [string, string])[] | ((s: GameState, l: LegalAction) => number) | null;

/** One run dealt to the end of an act. `goes`: the pairs she is after, or what she makes of each thing she may do (brakes.ts), or null for one who takes what comes. `at` is told of her at every step. */
export function dealt(n: number, acts: number, goes: Goes, seen: Seen, at: (s: GameState, fights: number, boss: boolean) => void = () => {}): void {
  const roll = dice(n * 7919 + 17), pairs = typeof goes === "function" ? null : goes, halves = new Set(pairs?.flat());
  let s = newRun(game, { seed: seed(n), difficulty: "hard" }), fights = 0, boss = false;
  for (let i = 0; i < 4000 && s.screen.screen !== "over" && Number(s.run.act) <= acts; i++) {
    boss ||= s.screen.screen === "encounter" && caseDef(game.content, s.screen.enc.caseId).tier === "boss";
    at(s, fights, boss);
    for (const x of laid(s)) seen(x, { fights, boss, on: pageOf(s) });
    if (s.screen.screen === "encounter") {
      const sim: Sim = { game, state: cloneState(s), log: createLog(false) }, es: EncSim = encSim(sim);
      es.enc.outcome = "victory";
      finishEncounter(es);
      s = sim.state;
      fights++;
      continue;
    }
    const legal = legalActions(game, s), has = pairs === null ? null : holds(s);
    const wants = (l: LegalAction): number => {
      if (typeof goes === "function") return goes(s, l);
      const x = gives(s, l);
      if (x !== null) return !halves.has(x) || has!.has(x) ? -1 : pairs!.some(([a, b]) => (a === x && has!.has(b)) || (b === x && has!.has(a))) ? 3 : 2;
      if (l.action.t !== "travel") return 0;
      const to = l.action.stop, stop = s.run.map?.stops.find((q) => q.id === to);
      return stop?.detour === true ? 0 : stop?.kind === "hard" ? 1.5 : stop?.kind === "shop" ? 1.2 : 1;
    };
    const down = goes === null && n % 2 === 1 ? legal.filter(({ action: a }) => a.t === "travel" && s.run.map?.stops.find((x) => x.id === a.stop)?.detour === true) : [];
    const best = goes === null ? 0 : Math.max(...legal.map(wants)), from = down.length > 0 ? down : goes === null ? legal : legal.filter((l) => wants(l) === best);
    const r = step(game, s, from[roll(from.length)]!.action, { events: false });
    if (!r.ok) throw new Error(`run ${n}: a listed act was refused`);
    s = r.state;
  }
  at(s, fights, boss);
}

const share = (n: number, of: number): string => `${((100 * n) / of).toFixed(n / of < 0.1 ? 1 : 0)}%`;

/** The parts, gifts and cards the game offers at all. */
export const OFFERED: readonly string[] = [...PART_KEYS, ...BLESSINGS, ...rewardCards(game).map((c) => c.id as string)];

if (process.argv[1]?.endsWith("players/early.ts") === true) {
  const arg = (name: string, or: string): string => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1]! : or);
  const runs = Number(arg("--runs", "10000"));
  if (process.argv.includes("--never") || process.argv.includes("--met")) {
    const acts = Number(arg("--acts", "1")), met = new Map<string, number>(), early = new Map<string, number>(), road = new Map<string, number>(), pages = new Map<string, Set<string>>();
    for (let n = 1; n <= runs; n++) {
      const here = new Set<string>(), soon = new Set<string>(), before = new Set<string>();
      dealt(n, acts, null, (x, { fights, boss, on }) => {
        here.add(x);
        pages.set(x, (pages.get(x) ?? new Set()).add(on));
        if (fights <= 2) soon.add(x);
        if (!boss) before.add(x);
      });
      for (const x of here) met.set(x, (met.get(x) ?? 0) + 1);
      for (const x of soon) early.set(x, (early.get(x) ?? 0) + 1);
      for (const x of before) road.set(x, (road.get(x) ?? 0) + 1);
    }
    const asked = process.argv.includes("--met") ? arg("--met", "").split(",") : null;
    if (asked !== null) for (const x of asked) console.log(`${x.padEnd(24)} laid before her before the third fight in ${share(early.get(x) ?? 0, runs)}, before the first boss in ${share(road.get(x) ?? 0, runs)}, by the end of act ${acts} in ${share(met.get(x) ?? 0, runs)}`);
    else console.log(`${runs} runs to the end of act ${acts}\nnever laid before her: ${OFFERED.filter((x) => !met.has(x)).join(", ") || "nothing"}\non a boss's page and nowhere else: ${OFFERED.filter((x) => pages.has(x) && [...pages.get(x)!].every((p) => p === "bossRelic")).join(", ") || "nothing"}`);
  }
  if (process.argv.includes("--hold")) {
    const acts = Number(arg("--acts", "2")), pairs = process.argv.includes("--pairs") ? arg("--pairs", "").split(",").map((p) => p.split("+") as [string, string]) : STRONG;
    const BY = ["the third fight", "the first boss", ...Array.from({ length: acts }, (_, i) => `the end of Act ${i + 1}`)];
    const both = pairs.map(() => BY.map(() => 0)), any = BY.map(() => 0), half = BY.map(() => 0);
    for (let n = 1; n <= runs; n++) {
      const had = BY.map(() => new Set<string>());
      dealt(n, acts, pairs, () => {}, (s, fights, boss) => {
        const now = holds(s), act = Number(s.run.act);
        // The page a boss leaves is still his act's.
        BY.forEach((_, i) => (i === 0 ? act === 1 && fights <= 2 : i === 1 ? !boss : act < i) && now.forEach((x) => had[i]!.add(x)));
      });
      had.forEach((h, i) => {
        const whole = pairs.map(([a, b]) => h.has(a) && h.has(b));
        whole.forEach((w, p) => void (w && both[p]![i]!++));
        if (whole.includes(true)) any[i]!++;
        else if (pairs.some(([a, b]) => h.has(a) || h.has(b))) half[i]!++;
      });
    }
    console.log([`| ${runs} runs, going for them | ${BY.map((b) => `by ${b}`).join(" | ")} |`, `|---|${BY.map(() => "---|").join("")}`, ...pairs.map((p, k) => `| ${p.join(" + ")} | ${both[k]!.map((n) => share(n, runs)).join(" | ")} |`), `| both halves of any | ${any.map((n) => share(n, runs)).join(" | ")} |`, `| one half and no pair | ${half.map((n) => share(n, runs)).join(" | ")} |`].join("\n"));
  }
}
