// A boss that does nothing (BRIEF 5.24, the owner: "The final boss just kind of sits around and does nothing."). For
// every boss and elite fight, played from the boards runs met it on (run.ts), by the game's strongest player and by a
// careless one: the share of its foe turns that asked nothing of the player (packages/sim/src/fight-asks.ts `asks`: no
// health taken, no hit into Block the player laid, no one brought in, no status or card given, nothing of the player's
// put out of play, no change on the module's board; what standing defence takes without a choice asks nothing).
//
// It fails a fight whose quiet share under the strongest player is above `fights.quiet-line` (LIMITS, measured): the
// owner met the boss as a strong player with a built deck. The careless player's share is printed beside it: the
// boss's own quiet, which no defence made. Each fight's row change is printed too: the cards the strongest player
// played in the fight's first third against its last, beyond what reshuffling its turns gives (`flatness`); a fight
// within the reshuffled spread is listed as flat, one puzzle solved once. It is listed, not failed: a three-turn
// fight's thirds are single turns, and a wall laid once and standing reads as a change of row.
//
// A boss or elite fight no board reaches is listed as not read: the strongest player never met it, and no person's
// recorded run did. Under `least` fights read the verdict is a fail, whatever was found.

import type { AskFight } from "../../../packages/sim/src/index.ts";
import { LIMITS } from "../../targets.ts";
import type { Check, Fault, Verdict } from "../types.ts";

const ROW = "B5.24-boss-acts";

/** Fights a reading needs before its share is a reading. */
export const MIN_FIGHTS = 4;

export type FoeReading = {
  readonly case: string;
  readonly name: string;
  readonly act: number;
  readonly tier: string;
  readonly fights: number;
  readonly foeTurns: number;
  /** The share of foe turns that asked nothing, or null with too few fights. */
  readonly quiet: number | null;
};

export type Flatness = { readonly fights: number; readonly change: number; readonly spread: number; readonly flat: boolean };

/** Quiet shares by fight, for one player's fights. */
export async function foeReadings(fights: readonly AskFight[], names: (id: string) => string): Promise<FoeReading[]> {
  const { asks } = await import("../../../packages/sim/src/index.ts");
  const by = new Map<string, AskFight[]>();
  for (const f of fights) by.set(f.case, [...(by.get(f.case) ?? []), f]);
  return [...by].map(([id, fs]) => {
    const turns = fs.flatMap((f) => f.foe);
    const quiet = turns.filter((t) => !asks(t)).length;
    return { case: id, name: names(id), act: fs[0]!.act, tier: fs[0]!.tier, fights: fs.length, foeTurns: turns.length, quiet: fs.length < MIN_FIGHTS || turns.length === 0 ? null : Math.round((quiet / turns.length) * 1000) / 1000 };
  });
}

const tvd = (a: readonly string[], b: readonly string[]): number => {
  const ca = new Map<string, number>();
  const cb = new Map<string, number>();
  for (const x of a) ca.set(x, (ca.get(x) ?? 0) + 1);
  for (const x of b) cb.set(x, (cb.get(x) ?? 0) + 1);
  let d = 0;
  for (const k of new Set([...ca.keys(), ...cb.keys()])) d += Math.abs((ca.get(k) ?? 0) / Math.max(1, a.length) - (cb.get(k) ?? 0) / Math.max(1, b.length));
  return d / 2;
};

/** A small fixed generator, so the reshuffled spread is the same on every run. */
function rand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0;
    return s / 2 ** 32;
  };
}

/**
 * The row change of one fight's replays: the cards played in each fight's first third of turns against its last,
 * pooled, as a total variation distance; against the same with each fight's turns reshuffled (40 times): its mean and
 * spread. Flat: the change is within two spreads of the reshuffled mean. Null under MIN_FIGHTS fights of three turns.
 */
export function flatness(fights: readonly AskFight[]): Flatness | null {
  const seqs = fights.map((f) => f.plays.map((p) => p.played)).filter((s) => s.length >= 3);
  if (seqs.length < MIN_FIGHTS) return null;
  const split = (ss: readonly (readonly string[])[][]): number => {
    const first: string[] = [];
    const last: string[] = [];
    for (const s of ss) {
      const k = Math.max(1, Math.floor(s.length / 3));
      for (const t of s.slice(0, k)) first.push(...t);
      for (const t of s.slice(s.length - k)) last.push(...t);
    }
    return tvd(first, last);
  };
  const change = split(seqs);
  const r = rand(seqs.length * 7919 + seqs.flat().length);
  const shuffled: number[] = [];
  for (let i = 0; i < 40; i++)
    shuffled.push(
      split(
        seqs.map((s) => {
          const c = [...s];
          for (let j = c.length - 1; j > 0; j--) {
            const k = Math.floor(r() * (j + 1));
            [c[j], c[k]] = [c[k]!, c[j]!];
          }
          return c;
        }),
      ),
    );
  const mean = shuffled.reduce((a, x) => a + x, 0) / shuffled.length;
  const sd = Math.sqrt(shuffled.reduce((a, x) => a + (x - mean) ** 2, 0) / (shuffled.length - 1));
  const r3 = (x: number) => Math.round(x * 1000) / 1000;
  return { fights: seqs.length, change: r3(change - mean), spread: r3(sd), flat: change - mean <= 2 * sd };
}

const pct = (x: number | null): string => (x === null ? "not read" : `${Math.round(x * 100)}%`);

const check: Check = {
  id: "fights.boss-acts",
  rows: [ROW],
  level: "lab",
  cls: "gate",
  stages: ["A4", "F1", "F3"],
  on: { player: "reference", difficulty: "hard", acts: [1, 3] },
  plants: ["fights.idle-boss"],
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const { measuresOf } = await import("./run.ts");
    const m = await measuresOf(game, ctx);
    const line = LIMITS["fights.quiet-line"].value as number;
    const names = (id: string) => game.content.cases[id as never]?.name ?? id;
    const strong = await foeReadings(m.hard.strong, names);
    const careless = new Map((await foeReadings(m.hard.careless, names)).map((r) => [r.case, r]));
    const faults: Fault[] = [];
    const lines: string[] = [];
    const flatList: { path: string }[] = [];
    const hard = Object.values(game.content.cases).filter((c) => c.tier === "elite" || c.tier === "boss");
    for (const c of hard) {
      const r = strong.find((x) => x.case === c.id);
      const cr = careless.get(c.id);
      const flat = flatness(m.hard.strong.filter((f) => f.case === c.id));
      lines.push(`${c.name} (act ${c.act}, ${c.tier}): quiet ${pct(r?.quiet ?? null)} of ${r?.foeTurns ?? 0} foe turns in ${r?.fights ?? 0} fights (${m.strong}); ${pct(cr?.quiet ?? null)} (${m.careless}); row change ${flat === null ? "not read" : `${flat.change} (spread ${flat.spread})${flat.flat ? ", flat" : ""}`}`);
      if (flat?.flat === true) flatList.push({ path: c.id });
      if (r?.quiet != null && r.quiet > line)
        faults.push({
          code: "fights.boss-idle",
          path: c.id,
          message: `${c.name}: ${pct(r.quiet)} of its foe turns ask nothing of the ${m.strong} player (${r.foeTurns} turns in ${r.fights} fights), over the line of ${pct(line)}; under random play ${pct(cr?.quiet ?? null)}`,
          row: ROW,
          fix: "give its quiet turns something the player must answer: a hit past standing defence, someone called in front of it, a change on the board, a status; or cut the turns that only guard, mend or wait",
        });
    }
    const read = hard.filter((c) => strong.some((x) => x.case === c.id && x.quiet !== null)).length;
    return {
      check: check.id,
      state: faults.length > 0 || read < 1 ? "fail" : "pass",
      examined: read,
      stamp: { ...ctx.stamp, player: `${m.strong},${m.careless}`, difficulty: "hard", acts: "1-3", seeds: `confirm, ${LIMITS["fights.read-runs"].value} runs, ${LIMITS["fights.read-shuffles"].value} shuffles` },
      faults,
      entries: flatList,
      evidence: [...m.said, `the line: quiet above ${pct(line)} (fights.quiet-line)`, ...lines, ...hard.filter((c) => !strong.some((x) => x.case === c.id && x.quiet !== null)).map((c) => `${c.name}: not read (no board reaches it often enough)`)].join("\n"),
    };
  },
};

export default check;
