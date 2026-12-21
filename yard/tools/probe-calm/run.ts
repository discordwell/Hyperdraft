// Probe tool (probe/beast-balance, the calm lens): plays whole Beast runs with a sim player, as `pnpm sim:runs` does,
// and reads from the true state after every step what the calm lens counts: each turn's end (each thing caged with no
// panic and never panicked this turn, caged and calmed back, caged with panic, or loose; the bars, the push and how the
// door went), each calming card's play (its place in the turn, the panic it took off), and the calming cards offered
// and taken. The calm rule under test is the environment's CALM_PROBE (rules.ts `calm`): base, half, none, order1,
// order2. Nothing here changes a run.
//
//   CALM_PROBE=<arm> node tools/probe-calm/run.ts --out FILE <flags of sim:runs: --game beast --hard --bot p4 ... --runs N --seeds dev --from K>

import { writeFileSync } from "node:fs";
import { observe } from "../../packages/core/src/index.ts";
import type { Action, GameState } from "../../packages/core/src/index.ts";
import { applyOverrides, loadGame, makeBot, newStats, parseFlags, playMeasuredRun, seedsOf } from "../../packages/sim/src/index.ts";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

const argv = process.argv.slice(2);
const oi = argv.indexOf("--out");
if (oi < 0) throw new Error("--out FILE is required");
const outFile = argv[oi + 1]!;
argv.splice(oi, 2);
// --stop-act N: end each run as it enters act N+1 (its first fights only); the run is written as "through" with his health then.
const si = argv.indexOf("--stop-act");
const stopAct = si < 0 ? 0 : Number(argv[si + 1]);
if (si >= 0) argv.splice(si, 2);
class Through extends Error {
  readonly hp: number;
  constructor(hp: number) {
    super("through");
    this.hp = hp;
  }
}
const flags = parseFlags(argv);
const base = await loadGame(flags.game);
const game = applyOverrides(base, flags.overrides);
const bot = makeBot(game, flags.spec);
const stats = newStats();
const CALMS = new Set(["beast_duck", "beast_hold_still", "beast_quiet_set", "beast_bump", "beast_reaction_shot", "beast_mosh_pit", "beast_mic_drop"]);

/** The cage as the screen shows it, or null off a fight. */
function cageOf(s: GameState): Any {
  const o: Any = observe(game, s);
  return o.screen?.mech?.cage ?? null;
}

const runs: Any[] = [];
for (const seed of seedsOf(flags.pool, flags.runs, flags.from)) {
  const turnEnds: Any[] = [];
  const calmPlays: Any[] = [];
  let turnKey = "";
  let plays: Any[] = [];
  let everPanic = new Set<number>();
  // Each fight: its case, act, his health as it starts and as it ends (before any heal), won or lost.
  const fights: Any[] = [];
  const onStep = (x: { before: GameState; action: Action; after: GameState }): void => {
    const b: Any = x.before.screen;
    const af: Any = x.after.screen;
    if (fights.length === 0 && b.screen === "encounter") fights.push({ caseId: b.enc.caseId, act: x.before.run.act, hpStart: x.before.run.hp, hpEnd: null, won: null });
    if (b.screen !== "encounter" && af.screen === "encounter") fights.push({ caseId: af.enc.caseId, act: x.after.run.act, hpStart: x.after.run.hp, hpEnd: null, won: null });
    if (b.screen === "encounter" && af.screen !== "encounter" && fights.length > 0) {
      const f = fights[fights.length - 1];
      f.hpEnd = af.screen === "over" && af.result === "lost" ? 0 : x.after.run.hp;
      f.won = !(af.screen === "over" && af.result === "lost");
    }
    if (stopAct > 0 && x.after.run.act > stopAct) throw new Through(x.after.run.hp);
    const sb: Any = x.before.screen;
    if (sb.screen !== "encounter") return;
    const k = `${sb.enc.caseId}:${sb.enc.turn}`;
    if (k !== turnKey) {
      turnKey = k;
      plays = [];
      everPanic = new Set();
    }
    const a: Any = x.action;
    const after = cageOf(x.after);
    if (after !== null) for (const t of after.things ?? []) if ((t.panic ?? 0) > 0) everPanic.add(t.uid);
    if (a.t === "play") {
      const uid = a.card;
      const cardId: string = x.before.run.deck[uid]?.card ?? "?";
      const before = cageOf(x.before);
      const inCage = (before?.things ?? []).filter((t: Any) => t.inCage);
      const panicIn = inCage.reduce((n: number, t: Any) => n + (t.panic ?? 0), 0);
      const p = { card: cardId, calm: CALMS.has(cardId), inCage: inCage.length, panicIn, pushBefore: before?.push ?? 0, pushAfter: after?.push ?? 0 };
      plays.push(p);
      if (p.calm) calmPlays.push({ ...p, turn: k, act: x.before.run.act, idx: plays.length - 1 });
      return;
    }
    if (a.t === "endTurn") {
      const c = cageOf(x.before);
      if (c === null) return;
      const things = c.things ?? [];
      const caged = things.filter((t: Any) => t.inCage);
      const exact = caged.filter((t: Any) => (t.panic ?? 0) === 0 && !everPanic.has(t.uid)).length;
      const calmedBack = caged.filter((t: Any) => (t.panic ?? 0) === 0 && everPanic.has(t.uid)).length;
      const terrified = caged.filter((t: Any) => (t.panic ?? 0) > 0).length;
      const loose = things.filter((t: Any) => !t.inCage && !t.out).length;
      // Mark each calm play of this turn: was it the last card, and how many plays came after it.
      for (const cp of calmPlays) if (cp.turn === k && cp.last === undefined) { cp.last = cp.idx === plays.length - 1; cp.after = plays.length - 1 - cp.idx; }
      turnEnds.push({ act: x.before.run.act, turn: k, caged: caged.length, exact, calmedBack, terrified, loose, bars: c.bars, push: c.push, action: a.payload, hp: x.before.run.hp });
    }
  };
  try {
    const row = playMeasuredRun(game, seed, bot, stats, { difficulty: flags.difficulty, cap: 20_000, tier0: "off", relics: flags.overrides.relics ?? [], cards: flags.overrides.cards ?? [], onStep });
    runs.push({ seed, result: row.result, act: row.act, encounters: row.encounters, bossHp: row.bossHp, hpCurve: row.hpCurve, fights, turnEnds, calmPlays });
    process.stderr.write(`${seed} ${row.result} act ${row.act}\n`);
  } catch (e) {
    if (!(e instanceof Through)) throw e;
    runs.push({ seed, result: "through", act: stopAct + 1, hpThrough: e.hp, fights, turnEnds, calmPlays });
    process.stderr.write(`${seed} through act ${stopAct} at ${e.hp}\n`);
  }
}
const cards: Any = {};
for (const [id, c] of Object.entries(stats.cards as Any)) if (CALMS.has(id) || id.startsWith("beast_")) cards[id] = c;
writeFileSync(outFile, JSON.stringify({ probe: process.env["CALM_PROBE"] ?? "base", argv: process.argv.slice(2), runs, cards }));
