// The in-fight pilot, refit where it matters (audit-players way H, in the form the engine's search player allows):
// every number of its leaf is moved up and down on the strongest builds found, in the gauntlet's fights, and a move is
// kept when it wins on paired fights. A leaf fitted on weak decks in short fights prices lasting effects for the next
// turn only; the strong builds in long fights are where that shows. The pilot ladder is then read on the same fights.

import type { BotSpec } from "@yard/sim";
import { EVAL_WEIGHTS } from "@yard/sim";
import type { Lab } from "./arms.ts";
import type { ModeRow } from "./stages.ts";
import { bestUse } from "./stages.ts";
import type { Est } from "./stats.ts";
import { fmt, paired, sign } from "./stats.ts";
import type { Build, Gauntlet, Pilot } from "./types.ts";

/** A card the pilot uses the wrong way: the use the mode table finds it worth most for, and the use the pilot takes more. */
export type WrongWay = { readonly card: string; readonly best: "play" | "spent text" | "marks"; readonly est: Est; readonly taken: "play" | "spend"; readonly share: number; readonly bestShare: number };

/**
 * The mode table's "used the wrong way" list (DESIGN.md 4.1, a gate at zero; Q4a): each card whose best use is clear,
 * its interval's low end above zero and above every other use's mean, while the pilot takes the other way of using it
 * more often (playing it, against spending it for its text or its marks). The anchor's tag's leaf played the card that
 * gains a status when spent for its damage, where its text on being spent was the card.
 */
export function wrongWay(rows: readonly ModeRow[]): WrongWay[] {
  const out: WrongWay[] = [];
  for (const m of rows) {
    const best = bestUse(m);
    const others = [m.play, m.spent, m.marks].filter((e): e is Est => e !== null && e !== best.est);
    if (!(best.est.lo > 0) || others.some((e) => best.est.lo <= e.mean)) continue;
    const bestShare = best.use === "play" ? m.played : m.spentShare;
    const share = best.use === "play" ? m.spentShare : m.played;
    if (share > bestShare) out.push({ card: m.card, best: best.use, est: best.est, taken: best.use === "play" ? "spend" : "play", share, bestShare });
  }
  return out;
}

/** Every number of a nested table, by dotted path. */
export function numbers(table: unknown, prefix = ""): [string, number][] {
  if (typeof table === "number") return [[prefix, table]];
  if (typeof table !== "object" || table === null) return [];
  return Object.entries(table).flatMap(([k, v]) => numbers(v, prefix === "" ? k : `${prefix}.${k}`));
}

export type WeightMove = { readonly path: string; readonly from: number; readonly to: number; readonly est: Est };

export type LadderRow = { readonly name: string; readonly bot: BotSpec; readonly est: Est | null; readonly value: number; readonly wins: number; readonly msAFight: number };

export type PilotReport = {
  /** Moves that won on the working fights, one number at a time. */
  readonly moves: readonly WeightMove[];
  /** All of them together against the pilot before, on the working and on the held-out fights. */
  readonly together: Est | null;
  readonly confirm: Est | null;
  readonly adopted: boolean;
  readonly pilot: Pilot;
  readonly ladder: readonly LadderRow[];
  readonly tried: number;
};

async function against(lab: Lab, builds: readonly Build[], a: Pilot, b: Pilot, g?: Gauntlet): Promise<Est> {
  const o = g === undefined ? {} : { gauntlet: g };
  const va = (await Promise.all(builds.map((x) => lab.values(x, { ...o, pilot: a })))).flat();
  const vb = (await Promise.all(builds.map((x) => lab.values(x, { ...o, pilot: b })))).flat();
  return paired(va, vb);
}

const withEval = (p: Pilot, moves: readonly WeightMove[]): Pilot => ({ ...p, bot: { ...p.bot, eval: { ...p.bot.eval, ...Object.fromEntries(moves.map((m) => [m.path, m.to])) } } });

/**
 * Coordinate search over the leaf's numbers. Every number is first doubled and halved on a few fights; the third
 * that moved the result most are then doubled while that helps (to at most 16 times), or halved while that helps (to
 * at most a sixteenth), on the working fights, and the best step is kept as a move when its interval is above zero.
 * The moves are then put together and measured against the pilot before on fights the search never saw.
 */
export async function refitPilot(lab: Lab, builds: readonly Build[], base: Pilot, quick: Gauntlet, confirmG: Gauntlet, others: readonly { name: string; bot: BotSpec }[], log: (line: string) => void): Promise<PilotReport> {
  // Not the scale itself: what a win, a loss and a point of health are worth define the unit.
  const UNIT = ["win", "loss", "hp"];
  const all = numbers(EVAL_WEIGHTS).filter(([path, v]) => v !== 0 && !UNIT.includes(path));
  let tried = 0;
  const moved = (path: string, from: number, to: number): Pilot => withEval(base, [{ path, from, to, est: null as never }]);
  const screened = await Promise.all(
    all.map(async ([path, from]) => {
      tried += 2;
      const [up, down] = await Promise.all([against(lab, builds, moved(path, from, from * 2), base, quick), against(lab, builds, moved(path, from, from / 2), base, quick)]);
      return { path, from, stir: Math.max(Math.abs(up.mean), Math.abs(down.mean)) };
    }),
  );
  const paths = screened.sort((a, b) => b.stir - a.stir).slice(0, Math.ceil(all.length / 3)).map((x) => [x.path, x.from] as const);
  const climb = async (path: string, from: number, factor: number): Promise<WeightMove | null> => {
    let best: WeightMove | null = null;
    for (let to = from * factor, n = 0; n < 4; to *= factor, n++) {
      tried++;
      const est = await against(lab, builds, moved(path, from, to), base);
      if (best !== null && est.mean <= best.est.mean) break;
      if (est.mean <= 0) break;
      best = { path, from, to, est };
    }
    return best;
  };
  const found = (
    await Promise.all(
      paths.map(async ([path, from]) => {
        const [up, down] = await Promise.all([climb(path, from, 2), climb(path, from, 0.5)]);
        const best = up !== null && (down === null || up.est.mean >= down.est.mean) ? up : down;
        return best !== null && sign(best.est) > 0 ? best : null;
      }),
    )
  ).filter((m): m is WeightMove => m !== null);
  for (const m of found) log(`pilot: ${m.path} ${m.from} -> ${m.to}: ${fmt(m.est)}`);
  let pilot = base;
  let together: Est | null = null;
  let confirm: Est | null = null;
  if (found.length > 0) {
    const moved = withEval(base, found);
    together = await against(lab, builds, moved, base);
    confirm = await against(lab, builds, moved, base, confirmG);
    if (sign(confirm) > 0) pilot = moved;
    log(`pilot: ${found.length} moves together ${fmt(together)}, on held-out fights ${fmt(confirm)}: ${pilot === base ? "not adopted" : "adopted"}`);
  } else log("pilot: no number of the leaf moved the result");

  // The ladder, on the held-out fights: each rung against the pilot before.
  const rungs = [{ name: "the pilot before", bot: base.bot }, ...(pilot === base ? [] : [{ name: "refit", bot: pilot.bot }]), ...others];
  const ladder: LadderRow[] = [];
  for (const r of rungs) {
    const p: Pilot = { ...base, bot: r.bot };
    const before = lab.pool.spent["lab"] ?? 0;
    const fights = lab.pool.fights;
    const outs = (await Promise.all(builds.map((x) => lab.outs(x, { gauntlet: confirmG, pilot: p })))).flat();
    const played = lab.pool.fights - fights;
    const values = outs.map((o) => (o.won ? o.hpLeft : -confirmG.death));
    ladder.push({
      name: r.name,
      bot: r.bot,
      est: r.bot === base.bot ? null : await against(lab, builds, p, base, confirmG),
      value: values.reduce((a, b) => a + b, 0) / values.length,
      wins: outs.filter((o) => o.won).length / outs.length,
      msAFight: played === 0 ? NaN : (1000 * ((lab.pool.spent["lab"] ?? 0) - before)) / played,
    });
  }
  return { moves: found, together, confirm, adopted: pilot !== base, pilot, ladder, tried };
}
