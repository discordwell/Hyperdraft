// node packages/discover/test/verify/noir-claims.ts --part uses|upgrade|runs|build|replay [--report DIR] [--shuffles N]
//      [--runs N] [--bot JSON] [--slice i/n]
//
// The independent check of the discovery tool's top claims on the noir game, Act 1, Hard (yard/notes/
// discover-verify.md). This file imports the engine, its players and the noir content, and nothing of ../../src: every
// fight and run here is played by its own loop, on seeds the tool never used, and a card's use is switched off by this
// file's own change to the content. From the tool it reads only data: the builds its report names (report.json).
//
//   uses     the two cards whose spent text the report flags: as printed against the same card without that text, in
//            the report's shell, on all six elite and boss cases of the act (the report's gauntlet holds four);
//   upgrade  the two upgrades the report flags, the same way;
//   runs     whole runs by the reference against the reference that never upgrades and that never studies;
//   build    the report's best build, its shell and the reference's own leaving builds on the six cases;
//   replay   each of those builds played from full HP through the cases a reference run met, in order, with the
//            game's heal after each case: does the build clear an act, not four fights.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { CardDef, CardId, FlagId, Game, RelicId } from "@yard/core";
import { newRun, observe, seed as toSeed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Bot, BotSpec } from "@yard/sim";
import { encounterState, flat, hpAfterFight, makeBot, publicModel } from "@yard/sim";

const argv = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i < 0 ? undefined : argv[i + 1];
};
const PART = flag("--part") ?? "uses";
const SHUFFLES = Number(flag("--shuffles") ?? 8);
const RUNS = Number(flag("--runs") ?? 60);
const [SLICE, SLICES] = (flag("--slice") ?? "0/1").split("/").map(Number) as [number, number];
const spec: BotSpec = flag("--bot") === undefined ? { bot: "t2" } : (JSON.parse(flag("--bot")!) as BotSpec);
const dir = flag("--report") ?? "packages/discover/out/noir-act1-hard";

type Deck = readonly (readonly [string, boolean])[];
type Build = { readonly deck: Deck; readonly relics: readonly string[] };
const report = JSON.parse(readFileSync(join(dir, "report.json"), "utf8")) as { shell: { build: Build }; best: { build: Build }; gauntlet: { fights: { case: string; hp: number }[] } };
/** --at gauntlet: the report's own four fights at the HP it entered them with (its conditions, this file's loop and seeds). */
const AT_GAUNTLET = flag("--at") === "gauntlet";

const HARD = "hard" as const;
const MAX_HP = noir.content.economy.maxHp;
const DEATH = Math.round(0.4 * MAX_HP);
const ACT1 = Object.values(noir.content.cases).filter((c) => c.act === 1);
/** Every elite and boss case of the act: the report's gauntlet is four of these six. */
const HARD_CASES = ACT1.filter((c) => c.tier !== "normal").map((c) => c.id as string);
const HP_IN = 55;
const SEED_BASE = 640_000_000;

function est(xs: readonly number[]): string {
  const n = xs.length;
  if (n < 2) return "?";
  const mean = xs.reduce((a, b) => a + b, 0) / n;
  const se = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1) / n);
  return `${mean >= 0 ? "+" : ""}${mean.toFixed(1)} [${(mean - 2 * se).toFixed(1)}, ${(mean + 2 * se).toFixed(1)}] n=${n}`;
}
const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
const minus = (a: readonly number[], b: readonly number[]): number[] => a.map((x, i) => x - b[i]!);

type Out = { won: boolean; left: number; turns: number; uses: Record<string, { drawn: number; played: number; spent: number }> };

/** One fight to its end by this file's own loop. */
function fight(game: Game, bot: Bot, build: Build, caseName: string, hp: number, s: number): Out {
  let state = encounterState(game, { caseId: caseName as never, difficulty: HARD, soured: false, deck: build.deck.map(([c, u]) => ({ card: c as CardId, upgraded: u })), relics: build.relics as RelicId[], flags: [] as FlagId[], hp }, s);
  bot.reset();
  const cardOf = new Map<number, string>();
  for (const c of Object.values(state.run.deck)) cardOf.set(c.uid as number, c.card);
  const uses: Out["uses"] = {};
  const u = (card: string) => (uses[card] ??= { drawn: 0, played: 0, spent: 0 });
  let turns = 1;
  let left = 0;
  for (let i = 0; i < 6000 && state.screen.screen === "encounter"; i++) {
    const obs = observe(game, state);
    const key = bot.decide(obs, publicModel(game, state)).key;
    const r = step(game, state, obs.legal.find((l) => l.key === key)!.action, { events: true });
    if (!r.ok) throw new Error("a legal action was rejected");
    const events = flat(r.events);
    for (const ev of events) {
      if (ev.e === "turnStarted") turns = Math.max(turns, ev.turn);
      else if (ev.e === "cardGained") cardOf.set(ev.card as number, ev.def);
      else if (ev.e === "cardMoved") {
        const card = cardOf.get(ev.card as number);
        if (card === undefined) continue;
        if (ev.to === "hand" && ev.from !== "resolving") u(card).drawn++;
        else if (ev.from === "hand" && ev.to === "resolving") u(card).played++;
      } else if (ev.e === "spent") for (const uid of ev.cards) if (cardOf.has(uid as number)) u(cardOf.get(uid as number)!).spent++;
    }
    if (r.state.screen.screen !== "encounter") left = hpAfterFight(events, state.run.hp);
    state = r.state;
  }
  const won = state.screen.screen !== "encounter" && state.run.lastEncounter?.result === "victory";
  return { won, left: won ? left : 0, turns, uses };
}

const value = (o: Out): number => (o.won ? o.left : -DEATH);

/** The fights an arm plays: the six cases at one HP, or the report's own four at its HP. */
const FIGHTS: readonly { case: string; hp: number }[] = AT_GAUNTLET ? report.gauntlet.fights : HARD_CASES.map((c) => ({ case: c, hp: HP_IN }));

/** A build on those fights, the same shuffles for every build. */
function arm(game: Game, bot: Bot, build: Build, shuffles = SHUFFLES): Out[] {
  const outs: Out[] = [];
  FIGHTS.forEach((f, i) => {
    for (let k = 0; k < shuffles; k++) outs.push(fight(game, bot, build, f.case, f.hp, SEED_BASE + 1000 * k + i));
  });
  return outs;
}

const plus = (b: Build, c: string, n: number, up = false): Build => ({ ...b, deck: [...b.deck, ...Array.from({ length: n }, () => [c, up] as const)] });
const describe = (b: Build): string => `${b.deck.map(([c, u]) => `${c}${u ? "+" : ""}`).sort().join(", ")}; relics: ${b.relics.join(", ")}`;

/** The game with one card's text on being spent taken off both faces (this file's own edit, not the tool's mask). */
function withoutSpent(card: string): Game {
  const def = (noir.content.cards as Record<string, CardDef>)[card]!;
  if (def.type === "junk") throw new Error("junk has no faces");
  const strip = <F extends { spent?: unknown }>(f: F): F => {
    const { spent: _gone, ...rest } = f;
    return rest as F;
  };
  const cards = { ...noir.content.cards, [card]: { ...def, base: strip(def.base), upgraded: strip(def.upgraded) } };
  return { ...noir, content: { ...noir.content, cards: cards as typeof noir.content.cards } };
}

const t0 = performance.now();
const shell = report.shell.build;
const best = report.best.build;
console.log(`noir Act 1 Hard, part ${PART}, pilot ${JSON.stringify(spec)}; fights ${FIGHTS.map((f) => `${f.case}@${f.hp}`).join(", ")} x ${SHUFFLES} shuffles; a loss counts -${DEATH}`);

if (PART === "uses") {
  const bot = makeBot(noir, spec);
  for (const card of ["spit_on_your_hands", "loose_thread"]) {
    const build = plus(shell, card, 2);
    const printed = arm(noir, bot, build);
    const bare = withoutSpent(card);
    const without = arm(bare, makeBot(bare, spec), build);
    const d = minus(printed.map(value), without.map(value));
    const inGauntlet = (i: number): boolean => report.gauntlet.fights.some((f) => f.case === FIGHTS[Math.floor(i / SHUFFLES)]!.case);
    const use = printed.reduce((a, o) => ({ drawn: a.drawn + (o.uses[card]?.drawn ?? 0), played: a.played + (o.uses[card]?.played ?? 0), spent: a.spent + (o.uses[card]?.spent ?? 0) }), { drawn: 0, played: 0, spent: 0 });
    console.log(`${card} x2 in the shell: spent text worth ${est(d)} HP a fight; on the report's four cases ${est(d.filter((_, i) => inGauntlet(i)))}, on the other two ${est(d.filter((_, i) => !inGauntlet(i)))}; played ${Math.round((100 * use.played) / use.drawn)}%, spent ${Math.round((100 * use.spent) / use.drawn)}% of ${use.drawn} draws; wins ${printed.filter((o) => o.won).length} against ${without.filter((o) => o.won).length} of ${printed.length}`);
  }
}

if (PART === "upgrade") {
  const bot = makeBot(noir, spec);
  const flip = (b: Build, card: string, up: boolean): Build => ({ ...b, deck: b.deck.map(([c, u]) => (c === card ? ([c, up] as const) : ([c, u] as const))) });
  for (const card of ["haymaker", "talk_him_down"]) {
    const held = shell.deck.some(([c]) => c === card);
    const base = held ? flip(shell, card, false) : plus(shell, card, 2);
    const n = base.deck.filter(([c]) => c === card).length;
    const up = arm(noir, bot, flip(base, card, true));
    const plain = arm(noir, bot, base);
    const d = minus(up.map(value), plain.map(value));
    const left = minus(up.map((o) => o.left), plain.map((o) => o.left));
    console.log(`upgrade of ${card} (${n} ${n === 1 ? "copy" : "copies"} in the shell): ${est(d)} HP a fight; wins ${up.filter((o) => o.won).length} against ${plain.filter((o) => o.won).length} of ${up.length}; in fights both arms win ${est(left.filter((_, i) => up[i]!.won && plain[i]!.won))}; by fight ${FIGHTS.map((f, i) => `${f.case} ${mean(d.slice(i * SHUFFLES, (i + 1) * SHUFFLES)).toFixed(1)}`).join(", ")}`);
  }
}

type RunOut = { seed: number; survived: boolean; hpEnd: number; cases: string[]; build: Build; studies: number; upgrades: number };

/** One whole run of Act 1 by this file's own loop. `veto` may replace the bot's choice outside fights. */
function run(bot: Bot, s: number, veto: (legal: readonly { key: string; action: { t: string } }[], key: string) => string = (_l, k) => k): RunOut {
  let state = newRun(noir, { seed: toSeed(s), difficulty: HARD });
  bot.reset();
  const cases: string[] = [];
  let studies = 0;
  let inFight = false;
  for (let i = 0; i < 60_000 && state.screen.screen !== "over" && state.run.act <= 1; i++) {
    if (state.screen.screen === "encounter" && !inFight) cases.push(state.screen.enc.caseId);
    inFight = state.screen.screen === "encounter";
    const obs = observe(noir, state);
    let key: string = bot.decide(obs, publicModel(noir, state)).key;
    if (!inFight) key = veto(obs.legal, key);
    const a = obs.legal.find((l) => l.key === key)!.action;
    if (a.t === "offDuty" && a.what === "study") studies++;
    const r = step(noir, state, a);
    if (!r.ok) throw new Error("a legal action was rejected");
    state = r.state;
  }
  const lost = state.screen.screen === "over" && state.screen.result === "lost";
  const deck = Object.values(state.run.deck).filter((c) => c.lifetime === "run").map((c) => [c.card as string, c.upgraded] as const);
  return { seed: s, survived: !lost, hpEnd: lost ? 0 : state.run.hp, cases, build: { deck, relics: [...state.run.relics] }, studies, upgrades: deck.filter(([, u]) => u).length };
}

const runSeeds = Array.from({ length: RUNS }, (_, i) => 900_000 + i).filter((_, i) => i % SLICES === SLICE);

if (PART === "runs") {
  const ref = makeBot(noir, spec);
  const neverStudy = makeBot(noir, { ...spec, run: { study: -1000 } });
  const noUpgrade = (legal: readonly { key: string; action: { t: string } }[], key: string): string => {
    const chosen = legal.find((l) => l.key === key)!;
    return chosen.action.t === "upgrade" ? (legal.find((l) => l.action.t === "finishStudy")?.key ?? key) : key;
  };
  const a = runSeeds.map((s) => run(ref, s));
  const b = runSeeds.map((s) => run(ref, s, noUpgrade));
  const c = runSeeds.map((s) => run(neverStudy, s));
  const line = (label: string, x: readonly RunOut[]): string => `${label}: survives ${x.filter((r) => r.survived).length} of ${x.length}, HP at the end ${mean(x.map((r) => r.hpEnd)).toFixed(1)}, study days ${mean(x.map((r) => r.studies)).toFixed(2)}, upgrades held ${mean(x.map((r) => r.upgrades)).toFixed(2)}`;
  const s = (x: readonly RunOut[]): number[] => x.map((r) => (r.survived ? 100 : 0));
  console.log(line("the reference", a));
  console.log(`${line("never upgrades (ends each study at once)", b)}; against the reference: survival ${est(minus(s(b), s(a)))} points, HP at the end ${est(minus(b.map((r) => r.hpEnd), a.map((r) => r.hpEnd)))}`);
  console.log(`${line("never studies (the day goes elsewhere)", c)}; against the reference: survival ${est(minus(s(c), s(a)))} points, HP at the end ${est(minus(c.map((r) => r.hpEnd), a.map((r) => r.hpEnd)))}`);
  console.log(`JSON ${JSON.stringify({ seeds: runSeeds, ref: s(a), noUpgrade: s(b), neverStudy: s(c), hpRef: a.map((r) => r.hpEnd), hpNoUpgrade: b.map((r) => r.hpEnd), hpNeverStudy: c.map((r) => r.hpEnd) })}`);
}

if (PART === "build" || PART === "replay") {
  const bot = makeBot(noir, spec);
  const refRuns = runSeeds.map((s) => run(bot, s));
  const alive = refRuns.filter((r) => r.survived);
  console.log(`${refRuns.length} reference runs: ${alive.length} survive; their leaving builds are the reference's own`);
  if (PART === "build") {
    const vBest = arm(noir, bot, best).map(value);
    const vShell = arm(noir, bot, shell).map(value);
    const own = alive.map((r) => ({ r, v: arm(noir, bot, r.build).map(value) }));
    const ownMeans = own.map((x) => mean(x.v)).sort((x, y) => x - y);
    console.log(`the report's best build: ${mean(vBest).toFixed(1)} HP left, wins ${vBest.filter((v) => v > -DEATH).length} of ${vBest.length}`);
    console.log(`the report's shell (the reference's median build): ${mean(vShell).toFixed(1)}, wins ${vShell.filter((v) => v > -DEATH).length} of ${vShell.length}; best against it ${est(minus(vBest, vShell))}`);
    console.log(`the reference's ${own.length} leaving builds on the same fights: median ${ownMeans[ownMeans.length >> 1]?.toFixed(1)}, best ${ownMeans[ownMeans.length - 1]?.toFixed(1)}, worst ${ownMeans[0]?.toFixed(1)}; ${ownMeans.filter((m) => m >= mean(vBest)).length} of them are worth as much as the report's best build`);
    console.log(`by case, best build against shell: ${FIGHTS.map((f) => f.case).map((c, i) => `${c} ${mean(vBest.slice(i * SHUFFLES, (i + 1) * SHUFFLES)).toFixed(0)} against ${mean(vShell.slice(i * SHUFFLES, (i + 1) * SHUFFLES)).toFixed(0)}`).join("; ")}`);
    console.log(`JSON ${JSON.stringify({ best: vBest, shell: vShell, own: own.map((x) => ({ seed: x.r.seed, mean: mean(x.v), build: describe(x.r.build) })) })}`);
  } else {
    // A fixed build from full HP through the cases a reference run met, in order, with the heal after each case.
    const heal = noir.content.economy.healAfterCase.hard;
    const replay = (build: Build, r: RunOut): { cleared: boolean; fights: number; hpEnd: number } => {
      let hp = MAX_HP;
      let fights = 0;
      for (const [i, c] of r.cases.entries()) {
        const o = fight(noir, bot, build, c, hp, SEED_BASE + 131 * (r.seed % 100_000) + i);
        if (!o.won) return { cleared: false, fights, hpEnd: 0 };
        fights++;
        hp = Math.min(MAX_HP, o.left + heal);
      }
      return { cleared: true, fights, hpEnd: hp };
    };
    // Only runs the reference finished give a whole act's cases.
    const rows = alive.map((r) => ({ seed: r.seed, n: r.cases.length, best: replay(best, r), shell: replay(shell, r), own: replay(r.build, r) }));
    const say = (label: string, f: (x: (typeof rows)[number]) => { cleared: boolean; fights: number; hpEnd: number }): string => `${label}: clears ${rows.filter((x) => f(x).cleared).length} of ${rows.length} acts, ${mean(rows.map((x) => f(x).fights)).toFixed(1)} fights won of ${mean(rows.map((x) => x.n)).toFixed(1)}, HP at the end ${mean(rows.map((x) => f(x).hpEnd)).toFixed(1)}`;
    console.log(say("the report's best build, held from the first fight", (x) => x.best));
    console.log(say("the report's shell, held from the first fight", (x) => x.shell));
    console.log(say("the reference's own leaving build of that run, held from the first fight", (x) => x.own));
    const c = (f: (x: (typeof rows)[number]) => { cleared: boolean }): number[] => rows.map((x) => (f(x).cleared ? 100 : 0));
    console.log(`best against shell: ${est(minus(c((x) => x.best), c((x) => x.shell)))} points of acts cleared, HP at the end ${est(minus(rows.map((x) => x.best.hpEnd), rows.map((x) => x.shell.hpEnd)))}`);
    console.log(`best against the run's own leaving build: ${est(minus(c((x) => x.best), c((x) => x.own)))} points, HP at the end ${est(minus(rows.map((x) => x.best.hpEnd), rows.map((x) => x.own.hpEnd)))}`);
    console.log(`JSON ${JSON.stringify(rows)}`);
  }
}
console.log(`(${((performance.now() - t0) / 1000).toFixed(0)} s)`);
