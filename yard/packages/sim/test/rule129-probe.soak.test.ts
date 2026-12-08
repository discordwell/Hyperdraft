// Rule 129's promise checked on whole runs: "a choice you make never changes
// how an unrelated roll falls, nor does the order your cards reached a pile".
// Every roll the engine takes (rng.ts's rollShuffle, rollPick, rollIndex,
// rollFrom, drawFrom and rollBelow) is logged while a real `step` runs. Two
// runs share a seed and a bot and differ in one choice (a play, a card reward
// or a board action). Each later roll is then matched across the two runs by
// what it decides, with cards and enemies named by where they came from rather
// than by uid (the n-th card gained that day, the Goon that arrived on turn 3),
// and the rule's three promises are checked:
//   - a shuffle keeps the cards both piles hold in the same relative order;
//   - a pool draw where each run's pick is in the other's pool picks the same;
//   - an intent with the same options and the same last pick picks the same.
// YARD_PROBE_SEEDS sets the seeds (the check's report used 300).

import { describe, expect, it, vi } from "vitest";
import type { ActionKey, GameEvent, GameState, LogEntry, Observation } from "@yard/core";
import { legalAction, newRun, observe, seed, step } from "@yard/core";
import { noir as noirAsWritten } from "@yard/content-noir";
import type { Bot, Decision, PublicModel } from "../src/index.ts";
import { BOT_DEFAULTS, SearchBot, gameFromEnv, publicModel } from "../src/index.ts";
import { seedsOf } from "../src/seeds.ts";

/** The game under YARD_TUNING's tuning (`pnpm game:soak --tuning NAME`), the default without it. */
const noir = gameFromEnv(noirAsWritten);

type Roll = { f: string; key: string; n: number; inp: unknown; out: unknown };

const cap = vi.hoisted(() => ({ on: false, log: [] as Roll[] }));

vi.mock("../../core/src/rng.ts", async (importOriginal) => {
  const o = await importOriginal<typeof import("../../core/src/rng.ts")>();
  const rec = (r: Roll) => {
    if (cap.on) cap.log.push(r);
  };
  return {
    ...o,
    rollShuffle: (run: Parameters<typeof o.rollShuffle>[0], key: string, uids: readonly number[]) => {
      const out = o.rollShuffle(run, key as never, uids as never);
      rec({ f: "shuffle", key, n: 0, inp: [...uids], out: [...out] });
      return out;
    },
    rollPick: (...a: Parameters<typeof o.rollPick>) => {
      const out = o.rollPick(...a);
      rec({ f: "pick", key: a[1], n: 0, inp: `${a[2].map((x) => `${x.action}:${x.weight}:${x.notTwice}`).join(",")}|${a[3]}`, out });
      return out;
    },
    rollIndex: (...a: Parameters<typeof o.rollIndex>) => {
      const out = o.rollIndex(...a);
      rec({ f: "index", key: a[1], n: 0, inp: a[2], out });
      return out;
    },
    rollFrom: <T,>(run: Parameters<typeof o.rollFrom>[0], key: Parameters<typeof o.rollFrom>[1], pool: readonly T[], id: (t: T) => string) => {
      const out = o.rollFrom(run, key, pool, id);
      rec({ f: "draw", key, n: 0, inp: pool.map(id), out: out === undefined ? null : id(out) });
      return out;
    },
    drawFrom: <T,>(s: Parameters<typeof o.drawFrom>[0], key: Parameters<typeof o.drawFrom>[1], n: number, pool: readonly T[], id: (t: T) => string) => {
      const out = o.drawFrom(s, key, n, pool, id);
      rec({ f: "draw", key, n, inp: pool.map(id), out: out === undefined ? null : id(out) });
      return out;
    },
    rollBelow: (...a: Parameters<typeof o.rollBelow>) => {
      const out = o.rollBelow(...a);
      rec({ f: "below", key: a[1], n: a[2], inp: a[3], out });
      return out;
    },
  };
});

const flat = (entries: readonly LogEntry[], out: GameEvent[] = []): GameEvent[] => {
  for (const e of entries) {
    if ("block" in e) flat(e.children, out);
    else out.push(e as GameEvent);
  }
  return out;
};

type ForkKind = "play" | "target" | "reward" | "board";

/** The greedy bot, except at the `at`-th decision of the fork's kind, where it takes another legal action. */
class ForkBot implements Bot {
  readonly name = "fork";
  private readonly inner = new SearchBot(noir, BOT_DEFAULTS, true);
  private seen = 0;
  forkedAt: string | null = null;
  private readonly kind: ForkKind | null;
  private readonly at: number;
  private readonly skip: boolean;
  constructor(kind: ForkKind | null, at: number, skip: boolean) {
    this.kind = kind;
    this.at = at;
    this.skip = skip;
  }
  reset(): void {
    this.inner.reset();
    this.seen = 0;
  }
  decide(obs: Observation, model: PublicModel): Decision {
    const d = this.inner.decide(obs, model);
    if (this.kind === null || this.forkedAt !== null) return d;
    const other = this.alternative(obs, d.key);
    if (other === null) return d;
    if (this.seen++ !== this.at) return d;
    this.forkedAt = `${obs.screen.view} ${d.key} -> ${other}`;
    return { key: other, steps: 0, search: null };
  }
  private alternative(obs: Observation, chosen: ActionKey): ActionKey | null {
    const legal = obs.legal;
    if (this.kind === "play") {
      if (obs.screen.view !== "encounter") return null;
      const plays = legal.filter((l) => l.action.t === "play" && l.key !== chosen);
      if (plays.length === 0 || legal.filter((l) => l.action.t === "play").length < 2) return null;
      const was = legal.find((l) => l.key === chosen)?.action;
      const otherCard = plays.find((l) => l.action.t === "play" && (was?.t !== "play" || l.action.card !== was.card));
      return (otherCard ?? plays[0]!).key;
    }
    if (this.kind === "target") {
      if (obs.screen.view !== "encounter") return null;
      const was = legal.find((l) => l.key === chosen)?.action;
      if (was?.t !== "play" || was.target === null) return null;
      return legal.find((l) => l.action.t === "play" && l.action.card === was.card && l.action.target !== was.target)?.key ?? null;
    }
    if (this.kind === "reward") {
      if (obs.screen.view !== "reward") return null;
      const was = legal.find((l) => l.key === chosen)?.action;
      if (was?.t !== "takeCard") return null;
      const alt = this.skip ? legal.find((l) => l.action.t === "skipCard") : legal.find((l) => l.action.t === "takeCard" && l.key !== chosen);
      return alt?.key ?? null;
    }
    if (obs.screen.view !== "board" || legal.length < 2) return null;
    return legal.find((l) => l.key !== chosen)!.key;
  }
}

type Trace = {
  /** Rolls in order, with the decision index they were taken in (-1: newRun). */
  rolls: (Roll & { at: number })[];
  /** Card uid to where it came from. */
  cards: Map<number, string>;
  /** `${case}|${day or ''}|${enemy uid}` to where the enemy came from. */
  enemies: Map<string, string>;
  /** `${encounter key}|${a name the engine may give the enemy: its origin, or its uid}` to where the probe saw it come from. */
  origins: Map<string, string>;
  forkedAt: string | null;
  forkStep: number;
  decisions: number;
  /** The decisions whose step ended an encounter: an enemy that came in and left with it is never on the board after a step. */
  ended: Set<number>;
};

function play(runSeed: number, kind: ForkKind | null, at: number, skip: boolean): Trace {
  const bot = new ForkBot(kind, at, skip);
  bot.reset();
  const t: Trace = { rolls: [], cards: new Map(), enemies: new Map(), origins: new Map(), forkedAt: null, forkStep: -1, decisions: 0, ended: new Set() };
  // The names the engine could give each enemy on the board (its origin, or its uid as the keys once read it),
  // read after every step and tied to the probe's own name for it, so a key by either is matched.
  const seeOrigins = (s: GameState) => {
    if (s.screen.screen !== "encounter") return;
    const enc = s.screen.enc;
    for (const e of enc.enemies) {
      const name = t.enemies.get(`${enc.caseId}|${s.run.day}|${e.uid}`);
      if (name === undefined) continue;
      for (const engineName of [e.origin, `e${e.uid}`, `${e.uid}`]) t.origins.set(`${enc.key}|${engineName}`, name);
    }
  };
  const counts = new Map<string, number>();
  const name = (prefix: string): string => {
    const k = counts.get(prefix) ?? 0;
    counts.set(prefix, k + 1);
    return `${prefix}#${k}`;
  };
  cap.log = [];
  cap.on = true;
  let state: GameState = newRun(noir, { seed: seed(runSeed), difficulty: "regular" });
  cap.on = false;
  for (const r of cap.log) t.rolls.push({ ...r, at: -1 });
  for (const c of Object.values(state.run.deck)) t.cards.set(c.uid, `start:${c.uid}`);
  let encCase: string | null = null;
  let turn = 0;
  /** How many times each wave of each encounter has come in, keyed by case, day and wave. */
  const waveCame = new Map<string, number>();
  if (state.screen.screen === "encounter") {
    encCase = state.screen.enc.caseId;
    for (const e of state.screen.enc.enemies) t.enemies.set(`${encCase}|${state.run.day}|${e.uid}`, name(`${encCase}:t0:${e.enemy}`));
  }
  seeOrigins(state);
  for (let i = 0; i < 20_000; i++) {
    if (state.screen.screen === "over") break;
    const obs = observe(noir, state);
    const d = bot.decide(obs, publicModel(noir, state));
    if (bot.forkedAt !== null && t.forkStep === -1) {
      t.forkStep = i;
      t.forkedAt = bot.forkedAt;
    }
    const legal = legalAction(noir, state, d.key)!;
    const before = state;
    cap.log = [];
    cap.on = true;
    const r = step(noir, state, legal.action);
    cap.on = false;
    if (!r.ok) throw new Error("rejected");
    for (const roll of cap.log) t.rolls.push({ ...roll, at: i });
    // A reward screen's card is named by its place among the screen's choices, as the engine names it (lookup.ts
    // gainPlace, the choices still to come): an elite's own card and its take are two places on one screen (teeth,
    // 2026-12-07), and the same card taken at either is a different gain.
    const slot = before.screen.screen === "reward" ? `/${before.screen.later.length}` : "";
    const where = before.screen.screen === "encounter" ? null : `a${before.run.act}d${before.run.day}:${before.screen.screen}${slot}`;
    // A later wave's enemies (rule 176) are its `arrived` events right after its `waveIn`, named by the wave and how many
    // times it came before (an elite's or boss's last wave comes again, rule 182), not by the turn: that is what the
    // engine names them by (engine/waves.ts), and a wave's Goon and a Goon a summon brings on one turn are different enemies.
    let wave: string | null = null;
    for (const e of flat(r.events)) {
      if (e.e === "encounterStarted") {
        encCase = e.case;
        turn = 0;
      }
      if (e.e === "turnStarted") turn = e.turn;
      if (e.e === "day") encCase = null;
      if (e.e === "arrived" && encCase !== null) t.enemies.set(`${encCase}|${r.state.run.day}|${e.enemy}`, name(wave === null ? `${encCase}:t${turn}:${e.def}` : `${encCase}:${wave}:${e.def}`));
      // An arrival during your turn shows its intent between the wave's arrivals (rule 54).
      if (e.e === "waveIn") {
        const k = `${encCase}|${r.state.run.day}|${e.wave}`;
        const came = waveCame.get(k) ?? 0;
        waveCame.set(k, came + 1);
        wave = `w${e.wave}.${came}`;
      } else if (e.e !== "arrived" && e.e !== "intent") wave = null;
      if (e.e === "cardGained") {
        const ctx = encCase !== null && where === null ? `${encCase}:t${turn}` : (where ?? `${encCase}:t${turn}`);
        t.cards.set(e.card, name(`${ctx}:${e.def}${e.upgraded ? "+" : ""}`));
      }
    }
    state = r.state;
    seeOrigins(state);
    t.decisions = i + 1;
    if (flat(r.events).some((e) => e.e === "encounterEnded")) t.ended.add(i);
  }
  return t;
}

/**
 * The roll's key with the engine's name for an enemy (its origin, or a uid)
 * replaced by the probe's own name for it, so two runs' rolls are matched by
 * where the probe saw the enemy come from, whatever the engine calls it. Null
 * for an enemy never seen on the board after a step.
 */
function semKey(t: Trace, key: string): string | null {
  const intent = /^intent\/([^/]+)\/(.+)\/(\d+)$/.exec(key);
  if (intent !== null) {
    const [, enc, who, turn] = intent;
    if (who === "scene") return key;
    const name = t.origins.get(`${enc}|${who}`);
    return name === undefined ? null : `intent/${enc}/${name}/${turn}`;
  }
  const cast = /^cast\/([^/]+)\/arrival\/(.+)$/.exec(key);
  if (cast !== null) {
    const name = t.origins.get(`${cast[1]}|${cast[2]}`);
    return name === undefined ? null : `cast/${cast[1]}/arrival/${name}`;
  }
  return key;
}

type Finding = { seed: number; fork: string; kind: string; key: string; detail: string };

function compare(runSeed: number, a: Trace, b: Trace): { findings: Finding[]; checked: Record<string, number> } {
  const findings: Finding[] = [];
  const checked: Record<string, number> = { shuffle: 0, pick: 0, draw: 0, index: 0, below: 0, unmapped: 0, drift: 0 };
  const fork = b.forkedAt ?? "?";
  const group = (t: Trace) => {
    const m = new Map<string, (Roll & { at: number })[]>();
    for (const r of t.rolls) {
      if (r.at < b.forkStep) continue;
      const k0 = semKey(t, r.key);
      // A wave that comes in during your turn rolls its intent at once (rule 54); if the same step then closes the case (the
      // rest of a spend filling the steps after the one whose on-fill cleared the room) or kills you, that enemy is never on
      // the board after a step, and its roll decides nothing later.
      if (k0 === null && t.ended.has(r.at)) continue;
      if (k0 === null) {
        checked["unmapped"]!++;
        continue;
      }
      const k = `${r.f}|${k0}|${r.n}`;
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(r);
    }
    return m;
  };
  const ga = group(a);
  const gb = group(b);
  for (const [k, ra] of ga) {
    const rb = gb.get(k);
    if (rb === undefined) continue;
    const f = k.split("|")[0]!;
    for (const x of ra) {
      for (const y of rb) {
        if (x.key !== y.key) checked["drift"]!++;
        if (f === "shuffle") {
          const sa = (x.out as number[]).map((u) => a.cards.get(u) ?? `?${u}`);
          const sb = (y.out as number[]).map((u) => b.cards.get(u) ?? `?${u}`);
          const common = new Set(sa.filter((s) => sb.includes(s)));
          if (common.size < 2) continue;
          checked["shuffle"]!++;
          const oa = sa.filter((s) => common.has(s));
          const ob = sb.filter((s) => common.has(s));
          if (oa.join() !== ob.join()) {
            const drifted = [...common].filter((s) => {
              const ua = [...a.cards].find(([, v]) => v === s)?.[0];
              const ub = [...b.cards].find(([, v]) => v === s)?.[0];
              return ua !== ub;
            });
            findings.push({ seed: runSeed, fork, kind: drifted.length > 0 ? "shuffle, a card's uid differs" : "shuffle", key: x.key, detail: `${common.size} common cards out of order; uid differs for ${drifted.length}: ${drifted.slice(0, 4).join(", ")}` });
          }
        } else if (f === "pick" || f === "index" || f === "below") {
          if (x.inp !== y.inp) continue;
          checked[f]!++;
          if (x.out !== y.out) findings.push({ seed: runSeed, fork, kind: x.key !== y.key ? `${f}, the engine names the enemy differently` : f, key: `${x.key} vs ${y.key}`, detail: `same inputs ${String(x.inp)}: ${String(x.out)} vs ${String(y.out)}` });
        } else {
          const pa = x.inp as string[];
          const pb = y.inp as string[];
          if (x.out === null || y.out === null) continue;
          if (!pb.includes(x.out as string) || !pa.includes(y.out as string)) continue;
          checked["draw"]!++;
          if (x.out !== y.out) findings.push({ seed: runSeed, fork, kind: "draw", key: x.key, detail: `${String(x.out)} vs ${String(y.out)}, each in the other's pool` });
        }
      }
    }
  }
  return { findings, checked };
}

// By default six dev seeds where the check (fixes-check.md, 300 seeds) saw each
// kind of moved roll; YARD_PROBE_SEEDS=N takes the pool's first N (from YARD_PROBE_FROM).
const PINNED = [1_000_003, 1_000_010, 1_000_017, 1_000_220, 1_000_465, 1_001_039];
const N = Number(process.env["YARD_PROBE_SEEDS"] ?? 0);
const FROM = Number(process.env["YARD_PROBE_FROM"] ?? 0);
const SEEDS = N > 0 ? seedsOf("dev", N, FROM) : PINNED;

type Result = { findings: Finding[]; totals: Record<string, number>; forks: Record<string, number> };

function probe(): Result {
  const findings: Finding[] = [];
  const totals: Record<string, number> = {};
  const forks: Record<string, number> = {};
  for (const s of SEEDS) {
    const a = play(s, null, 0, false);
    const variants: [ForkKind, number, boolean][] = [
      ["play", s % 5, false],
      ["target", s % 4, false],
      ["reward", s % 2, s % 3 === 0],
      ["board", s % 3, false],
    ];
    for (const [kind, at, skip] of variants) {
      const b = play(s, kind, at, skip);
      if (b.forkStep === -1) continue;
      forks[kind] = (forks[kind] ?? 0) + 1;
      // Before the fork the two runs are the same run.
      const pre = (t: Trace) => t.rolls.filter((r) => r.at < b.forkStep).map((r) => `${r.key}:${r.n}:${JSON.stringify(r.out)}`).join(";");
      if (pre(b) !== pre(a)) throw new Error(`seed ${s} ${kind}: the runs differ before the fork`);
      const c = compare(s, a, b);
      for (const [k, v] of Object.entries(c.checked)) totals[k] = (totals[k] ?? 0) + v;
      findings.push(...c.findings.map((f) => ({ ...f, fork: `${kind}: ${f.fork}` })));
    }
  }
  const moved: Record<string, number> = {};
  for (const f of findings) moved[f.kind] = (moved[f.kind] ?? 0) + 1;
  const seedsHit: Record<string, number> = {};
  for (const k of Object.keys(moved)) seedsHit[k] = new Set(findings.filter((f) => f.kind === k).map((f) => f.seed)).size;
  console.log(JSON.stringify({ seeds: SEEDS.length, from: N > 0 ? FROM : "pinned", forks, checked: totals, moved, seedsHit }));
  const shown = new Map<string, number>();
  for (const f of findings) {
    const n = shown.get(f.kind) ?? 0;
    if (n >= 8) continue;
    shown.set(f.kind, n + 1);
    console.log(`seed ${f.seed} [${f.fork}] ${f.kind} ${f.key}: ${f.detail}`);
  }
  return { findings, totals, forks };
}

let result: Result | null = null;
const get = (): Result => (result ??= probe());

describe("rule 129 on whole runs: a choice moves no unrelated roll", () => {
  it(`greedy runs on ${SEEDS.length} dev seeds, each forked at a play, a target, a card reward and a board action: no pool draw, index or below roll moves`, { timeout: 600_000 }, () => {
    const r = get();
    expect(r.totals["shuffle"]).toBeGreaterThan(0);
    expect(r.totals["draw"]).toBeGreaterThan(0);
    expect(r.totals["pick"]).toBeGreaterThan(0);
    expect(r.findings.filter((f) => !f.kind.startsWith("shuffle") && !f.kind.startsWith("pick"))).toEqual([]);
  });

  // Check finding F1 (fixes-check.md): a card's roll in every shuffle was
  // keyed by its uid, a run-wide counter that every card gained before it
  // advances, so taking or skipping an earlier card, or an enemy adding Junk
  // earlier, moved a later card in every later deal. A card's roll now reads
  // its origin (engine/lookup.ts createCard).
  it("a card's place in a shuffle does not depend on the cards gained before it", { timeout: 600_000 }, () => {
    expect(get().findings.filter((f) => f.kind.startsWith("shuffle"))).toEqual([]);
  });

  // Check finding F2 (fixes-check.md): an intent roll was keyed by the enemy's
  // uid, the encounter's arrival counter. In Big Sal's back office, Call the
  // Boys brings a Goon only while fewer than 2 stand, so killing a Goon early
  // gave every later Goon another uid and so other punches and grabs. An
  // enemy's rolls now read its origin (engine/encounter.ts arrivalOrigin).
  it("an enemy's intents do not depend on how many enemies arrived before it", { timeout: 600_000 }, () => {
    // Every enemy's roll is matched to an enemy the probe named, so none passes unchecked.
    expect(get().totals["unmapped"]).toBe(0);
    expect(get().findings.filter((f) => f.kind.startsWith("pick"))).toEqual([]);
  });
});
