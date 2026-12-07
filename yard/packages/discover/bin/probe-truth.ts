// pnpm discover:probe-truth [--seed N] [--shuffles N] [--runs N] [--bot JSON] [--part lab|runs]
//
// What the probe game's plants are really worth, measured without the discovery tool: this file imports the engine and
// its players and nothing of ../src. It is the answer key the tool's report on the probe game is scored against
// (bin/probe-check.ts), so that "the plant is there" is a measurement and not the generator's intent.
//
//   lab   each plant as a build change in the probe's four fights at 40 HP, the same shuffles for every build:
//         HP left (a loss counts minus 24) as a paired difference from the start deck with its 95% interval.
//   runs  whole runs by the reference with one run-policy weight overridden, on the same seeds: the day off always
//         spent one way, or never.

import type { CardId, FlagId, Game, RelicId } from "@yard/core";
import { newRun, observe, seed as toSeed, step } from "@yard/core";
import type { Bot, BotSpec } from "@yard/sim";
import { encounterState, flat, hpAfterFight, makeBot, publicModel } from "@yard/sim";

const argv = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i < 0 ? undefined : argv[i + 1];
};
const SEED = Number(flag("--seed") ?? 1);
const SHUFFLES = Number(flag("--shuffles") ?? 24);
const RUNS = Number(flag("--runs") ?? 60);
const PART = flag("--part") ?? "both";
const spec: BotSpec = flag("--bot") === undefined ? { bot: "t2" } : (JSON.parse(flag("--bot")!) as BotSpec);
const PROBE = "@yard/content-" + "probe";
type Answers = { lock: readonly [string, string]; trio: string; trap: string; economy: { dominant: string }; plain: readonly string[] };
const mod = (await import(PROBE)) as { probeGame(seed: number): { game: Game; answers: Answers }; PROBE_FIGHTS: readonly string[] };
const { game, answers } = mod.probeGame(SEED);

type Deck = readonly (readonly [string, boolean])[];
const HP = 40;
const DEATH = 24;

function est(xs: readonly number[]): string {
  const n = xs.length;
  const mean = xs.reduce((a, b) => a + b, 0) / n;
  const se = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1) / n);
  return `${mean >= 0 ? "+" : ""}${mean.toFixed(1)} [${(mean - 2 * se).toFixed(1)}, ${(mean + 2 * se).toFixed(1)}]`;
}

/** One fight to its end: HP left (minus DEATH for a loss), turns, and HP taken from enemies a turn. */
function fightOnce(bot: Bot, deck: Deck, caseName: string, s: number, hp = HP): { value: number; turns: number; dealt: number } {
  let state = encounterState(game, { caseId: caseName as never, difficulty: "regular", soured: false, deck: deck.map(([c, u]) => ({ card: c as CardId, upgraded: u })), relics: [] as RelicId[], flags: [] as FlagId[], hp }, s);
  bot.reset();
  let dealt = 0;
  let turns = 1;
  let left = 0;
  for (let i = 0; i < 4000 && state.screen.screen === "encounter"; i++) {
    const obs = observe(game, state);
    const key = bot.decide(obs, publicModel(game, state)).key;
    const r = step(game, state, obs.legal.find((l) => l.key === key)!.action, { events: true });
    if (!r.ok) throw new Error("a legal action was rejected");
    const events = flat(r.events);
    for (const ev of events) {
      if (ev.e === "turnStarted") turns = Math.max(turns, ev.turn);
      if (ev.e === "hp" && ev.unit.unit === "enemy" && ev.delta < 0) dealt -= ev.delta;
    }
    if (r.state.screen.screen !== "encounter") left = hpAfterFight(events, state.run.hp);
    state = r.state;
  }
  const won = state.screen.screen !== "encounter" && state.run.lastEncounter?.result === "victory";
  return { value: won ? left : -DEATH, turns, dealt: dealt / turns };
}

function arm(bot: Bot, deck: Deck, shuffles = SHUFFLES, hp = HP): { value: number[]; dealt: number[]; turns: number } {
  const value: number[] = [];
  const dealt: number[] = [];
  let turns = 0;
  mod.PROBE_FIGHTS.forEach((c, i) => {
    for (let k = 0; k < shuffles; k++) {
      const o = fightOnce(bot, deck, c, 910_000_000 + 1000 * k + i, hp);
      value.push(o.value);
      dealt.push(o.dealt);
      turns += o.turns;
    }
  });
  return { value, dealt, turns: turns / value.length };
}

const minus = (a: readonly number[], b: readonly number[]): number[] => a.map((x, i) => x - b[i]!);
const start: Deck = game.content.starterDeck.map((c) => [c as string, false] as const);
const plus = (deck: Deck, c: string, n: number, up = false): Deck => [...deck, ...Array.from({ length: n }, () => [c, up] as const)];

if (PART !== "runs") {
  const bot = makeBot(game, spec);
  const t0 = performance.now();
  const base = arm(bot, start);
  const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
  console.log(`probe ${SEED}, pilot ${JSON.stringify(spec)}, ${mod.PROBE_FIGHTS.length} fights x ${SHUFFLES} shuffles at ${HP} HP`);
  console.log(`answers: ${JSON.stringify(answers)}`);
  console.log(`start deck: ${mean(base.value).toFixed(1)} HP left, wins ${base.value.filter((v) => v > -DEATH).length} of ${base.value.length}, ${base.turns.toFixed(1)} turns, ${mean(base.dealt).toFixed(1)} damage a turn`);
  const row = (label: string, deck: Deck): { value: number[]; dealt: number[] } => {
    const a = arm(bot, deck);
    console.log(`${label}: HP left ${est(minus(a.value, base.value))}, damage a turn ${est(minus(a.dealt, base.dealt))}, ${a.turns.toFixed(1)} turns`);
    return a;
  };
  const [key, lock] = answers.lock;
  const k = row("key x2", plus(start, key, 2));
  const l = row("lock x2", plus(start, lock, 2));
  const kl = row("key x2 + lock x2", plus(plus(start, key, 2), lock, 2));
  const beyond = (m: "value" | "dealt"): number[] => kl[m].map((x, i) => x - k[m][i]! - l[m][i]! + base[m][i]!);
  console.log(`  the pair beyond its two cards: HP left ${est(beyond("value"))}, damage a turn ${est(beyond("dealt"))}`);
  for (const n of [1, 2, 3, 4]) row(`trio x${n}`, plus(start, answers.trio, n));
  row("trap x2", plus(start, answers.trap, 2));
  const plains = answers.plain.map((p) => ({ p, a: arm(bot, plus(start, p, 2)) }));
  for (const { p, a } of plains) console.log(`plain ${p} x2: HP left ${est(minus(a.value, base.value))}`);
  console.log(`(${((performance.now() - t0) / 1000).toFixed(0)} s)`);
}

if (PART !== "lab") {
  // Whole runs by the reference with one weight of its run policy overridden. The seeds are shared, so each arm is a
  // paired difference from the reference's own runs.
  type RunOut = { survived: boolean; hpEnd: number; rest: number; study: number; fence: number; upgrades: number; deck: Deck };
  const runOnce = (bot: Bot, s: number): RunOut => {
    let state = newRun(game, { seed: toSeed(s), difficulty: "regular" });
    bot.reset();
    const n = { rest: 0, study: 0, fence: 0 };
    for (let i = 0; i < 40_000 && state.screen.screen !== "over" && state.run.act <= 1; i++) {
      const obs = observe(game, state);
      const key = bot.decide(obs, publicModel(game, state)).key;
      const a = obs.legal.find((l) => l.key === key)!.action;
      if (a.t === "offDuty") n[a.what]++;
      const r = step(game, state, a);
      if (!r.ok) throw new Error("a legal action was rejected");
      state = r.state;
    }
    const lost = state.screen.screen === "over" && state.screen.result === "lost";
    const deck = Object.values(state.run.deck).filter((c) => c.lifetime === "run").map((c) => [c.card as string, c.upgraded] as const);
    return { survived: !lost, hpEnd: lost ? 0 : state.run.hp, ...n, upgrades: deck.filter(([, u]) => u).length, deck };
  };
  const seeds = Array.from({ length: RUNS }, (_, i) => 77_000 + i);
  const arms: [string, Record<string, number>][] = [
    ["the reference", {}],
    ["never the heal", { rest: 0, restBase: -1000, restLow: 0 }],
    ["always the upgrade", { study: 1000 }],
    ["always the heal", { restBase: 1000 }],
    ["always the shop", { fence: 1000 }],
  ];
  const judge = makeBot(game, spec);
  const laterOf = (o: RunOut): number => {
    if (!o.survived) return -DEATH;
    // What the build it leaves is worth: the boss and both elites at 40 HP, two shuffles each.
    const v = arm(judge, o.deck, 2).value;
    return v.reduce((a, b) => a + b, 0) / v.length;
  };
  let ref: { outs: RunOut[]; later: number[] } | null = null;
  const t0 = performance.now();
  for (const [label, run] of arms) {
    const bot = makeBot(game, { ...spec, run });
    const outs = seeds.map((s) => runOnce(bot, s));
    const later = outs.map(laterOf);
    const m = (f: (o: RunOut) => number): string => (outs.reduce((a, o) => a + f(o), 0) / outs.length).toFixed(2);
    let line = `${label}: survives ${outs.filter((o) => o.survived).length} of ${outs.length}, HP at the end ${m((o) => o.hpEnd)}, days off: heal ${m((o) => o.rest)}, upgrade ${m((o) => o.study)}, shop ${m((o) => o.fence)}; upgrades held ${m((o) => o.upgrades)}; the leaving build ${m((_o) => 0) && (later.reduce((a, b) => a + b, 0) / later.length).toFixed(1)}`;
    if (ref === null) ref = { outs, later };
    else line += `; against the reference: survival ${est(minus(outs.map((o) => (o.survived ? 100 : 0)), ref.outs.map((o) => (o.survived ? 100 : 0))))} points, HP at the end ${est(minus(outs.map((o) => o.hpEnd), ref.outs.map((o) => o.hpEnd)))}, the leaving build ${est(minus(later, ref.later))}`;
    console.log(line);
  }
  console.log(`(${((performance.now() - t0) / 1000).toFixed(0)} s, ${RUNS} seeds an arm)`);
}
