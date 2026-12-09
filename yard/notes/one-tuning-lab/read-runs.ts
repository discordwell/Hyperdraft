// Lab script (one-tuning, 2026-12-08): replays run logs and reads what the tuning question needs from each run: every
// fight's turns, HP lost, damage by turn, attack hits by turn, the player's Grit by turn and what gave it; the deck,
// relics and HP at each act's end; the elites fought; the powers and the doubler played.
//
//   node notes/one-tuning-lab/read-runs.ts <log files or folders> --out FILE.json
//
// Lab only: it reads the game as the logs name it (their tuning) and writes nothing to the game.
import { writeFileSync } from "node:fs";
import { noir } from "../../packages/content-noir/src/index.ts";
import { flat, loadLogs, readRun } from "../../packages/sim/src/index.ts";
import type { GameEvent, GameState } from "../../packages/core/src/index.ts";

const argv = process.argv.slice(2);
const outAt = argv.indexOf("--out");
const out = outAt >= 0 ? argv[outAt + 1]! : null;
const paths = argv.filter((a, i) => !a.startsWith("--") && (outAt < 0 || i !== outAt + 1));

const POWERS = new Set(["bad_temper", "the_long_con", "dead_to_rights", "on_the_payroll", "airtight_case"]);

export type FightRead = {
  case: string;
  tier: string;
  act: number;
  day: number;
  hpIn: number;
  hpOut: number;
  won: boolean;
  turns: number;
  dealt: number[];
  hits: number[];
  /** Highest Grit the player held during each turn. */
  grit: number[];
  /** Block gained by turn. */
  block: number[];
  /** Damage taken by turn (HP lost). */
  taken: number[];
  /** Grit gained in this fight, by what gave it. */
  gritFrom: Record<string, number>;
  /** Cards played (by id, + for upgraded) in this fight. */
  played: Record<string, number>;
  /** Grit before and after each Dutch Courage. */
  doubler: { turn: number; before: number; after: number }[];
  deckSize: number;
  enemyHp: number;
};

export type RunRead = {
  file: string;
  who: string;
  tuning: string | null;
  difficulty: string;
  seed: number;
  result: string;
  act: number;
  day: number;
  fights: FightRead[];
  acts: { act: number; deck: string[]; relics: string[]; hpAfterBoss: number | null; maxHp: number; elites: number }[];
  picks: { act: number; day: number; offered: string[]; took: string | null; take: boolean }[];
  studies: { act: number; day: number; cards: string[] }[];
};

function cardName(s: GameState, uid: number): string {
  const c = s.run.deck[uid as keyof typeof s.run.deck];
  return c === undefined ? `?${uid}` : `${c.card}${c.upgraded ? "+" : ""}`;
}

function deckOf(s: GameState): string[] {
  return Object.values(s.run.deck)
    .filter((c) => c.lifetime === "permanent" || c.lifetime === undefined || (c.lifetime as unknown) === "run")
    .map((c) => `${c.card}${c.upgraded ? "+" : ""}`)
    .sort();
}

const game = noir;
const { logs, skipped } = loadLogs(game, paths, { commit: null });
for (const s of skipped) if (!s.reason.startsWith("not ")) process.stderr.write(`skipped ${s.file}: ${s.reason}\n`);
const runs: RunRead[] = [];
for (const [li, l] of logs.entries()) {
  const r = readRun(game, l, null);
  if (!r.ok) {
    process.stderr.write(`refused ${l.file}\n`);
    continue;
  }
  const run = r.run;
  const fights: FightRead[] = [];
  const acts: RunRead["acts"] = [];
  const picks: RunRead["picks"] = [];
  const studies: RunRead["studies"] = [];
  let f: FightRead | null = null;
  let turn = 0;
  let grit = 0;
  let source = "?";
  let elites = 0;
  let lastBossHp: number | null = null;
  let studyAt: RunRead["studies"][number] | null = null;
  const bump = (arr: number[], t: number, v: number): void => {
    while (arr.length < t) arr.push(0);
    arr[t - 1] = (arr[t - 1] ?? 0) + v;
  };
  const maxAt = (arr: number[], t: number, v: number): void => {
    while (arr.length < t) arr.push(0);
    arr[t - 1] = Math.max(arr[t - 1] ?? 0, v);
  };
  // The cold open's fight starts with the run, before the first step.
  if (run.start.screen.screen === "encounter") {
    const enc = run.start.screen.enc;
    const caseDef = game.content.cases[enc.caseId as keyof typeof game.content.cases] as { tier: string } | undefined;
    f = { case: enc.caseId, tier: caseDef?.tier ?? "?", act: run.start.run.act, day: run.start.run.day, hpIn: run.start.run.hp, hpOut: 0, won: false, turns: enc.turn, dealt: [], hits: [], grit: [], block: [], taken: [], gritFrom: {}, played: {}, doubler: [], deckSize: Object.keys(run.start.run.deck).length, enemyHp: enc.enemies.reduce((s, x) => s + x.hp, 0) };
    turn = enc.turn;
  }
  for (const st of run.steps) {
    const before = st.before;
    const a = st.action;
    // Rewards and days off.
    if (before.screen.screen === "reward" && (a.t === "takeCard" || a.t === "skipCard")) {
      const q = before.screen.queue[0];
      if (q !== undefined && q.choice === "card") picks.push({ act: before.run.act, day: before.run.day, offered: q.options.map((o) => `${o.card}${o.upgraded ? "+" : ""}`), took: a.t === "takeCard" ? a.card : null, take: q.take === true });
    }
    if (before.screen.screen === "study" && studyAt === null) {
      studyAt = { act: before.run.act, day: before.run.day, cards: [] };
      studies.push(studyAt);
    }
    if (before.screen.screen !== "study") studyAt = null;
    if (a.t === "play" && before.screen.screen === "encounter") source = cardName(before, a.card as number);
    if (a.t === "endTurn") source = a.spend.length > 0 ? `spent:${a.spend.map((u) => cardName(before, u as number)).join("+")}` : "endTurn";
    const evs: GameEvent[] = flat(st.events);
    for (const e of evs) {
      switch (e.e) {
        case "encounterStarted": {
          const enc = st.after.screen.screen === "encounter" ? st.after.screen.enc : null;
          const caseDef = game.content.cases[e.case as keyof typeof game.content.cases] as { tier: string } | undefined;
          f = { case: e.case, tier: caseDef?.tier ?? "?", act: st.after.run.act, day: st.after.run.day, hpIn: before.run.hp, hpOut: 0, won: false, turns: 0, dealt: [], hits: [], grit: [], block: [], taken: [], gritFrom: {}, played: {}, doubler: [], deckSize: Object.keys(before.run.deck).length, enemyHp: 0 };
          if (enc !== null) for (const en of enc.enemies) f.enemyHp += en.hp;
          turn = 0;
          grit = 0;
          if (f.tier === "elite") elites++;
          break;
        }
        case "turnStarted":
          turn = e.turn;
          if (f !== null) {
            f.turns = Math.max(f.turns, turn);
            maxAt(f.grit, turn, grit);
          }
          source = "turnStart";
          break;
        case "triggered":
          source = e.by.src === "relic" ? `relic:${e.by.relic}` : e.by.src === "habit" ? `habit:${cardName(st.after, e.by.card as number)}` : `enemy`;
          break;
        case "cardMoved":
          if (f !== null && e.from === "hand" && e.to === "resolving") {
            const n = cardName(st.after, e.card as number);
            f.played[n] = (f.played[n] ?? 0) + 1;
          }
          break;
        case "arrived":
          if (f !== null) f.enemyHp += e.hp;
          break;
        case "hit":
          if (f !== null && e.target.unit === "enemy" && e.attack) bump(f.hits, Math.max(1, turn), 1);
          break;
        case "hp":
          if (f === null) break;
          if (e.unit.unit === "enemy" && e.delta < 0) bump(f.dealt, Math.max(1, turn), -e.delta);
          if (e.unit.unit === "player" && e.delta < 0) bump(f.taken, Math.max(1, turn), -e.delta);
          break;
        case "block":
          if (f !== null && e.unit.unit === "player" && e.delta > 0) bump(f.block, Math.max(1, turn), e.delta);
          break;
        case "status":
          if (e.unit.unit === "player" && e.status === "grit") {
            const was = grit;
            grit = e.after;
            if (f !== null) {
              maxAt(f.grit, Math.max(1, turn), grit);
              if (e.delta > 0) {
                const key = source.startsWith("dutch_courage") ? "dutch_courage(double)" : source;
                f.gritFrom[key] = (f.gritFrom[key] ?? 0) + e.delta;
                if (source.startsWith("dutch_courage") && e.after >= 2 * Math.max(1, was) && was > 0) f.doubler.push({ turn, before: was, after: e.after });
              }
            }
          }
          break;
        case "encounterEnded":
          if (f !== null) {
            f.won = e.result === "victory";
            f.turns = Math.max(f.turns, e.turn);
            f.hpOut = st.after.run.hp;
            // The fight's own end HP, before the close's heal: read from the hp events of this step.
            let hp = before.run.hp;
            for (const x of evs) if (x.e === "hp" && x.unit.unit === "player" && x.cause !== "heal") hp = x.after;
            f.hpOut = f.won ? hp : 0;
            if (f.tier === "boss") lastBossHp = f.hpOut;
            fights.push(f);
          }
          f = null;
          break;
        case "cardUpgraded":
          if (studyAt !== null) studyAt.cards.push(cardName(st.after, e.card as number));
          break;
        case "actStarted":
          // The step that starts the next act takes the last reward too: the deck is read after it.
          acts.push({ act: before.run.act, deck: deckOf(st.after), relics: [...st.after.run.relics], hpAfterBoss: lastBossHp, maxHp: before.run.maxHp, elites });
          elites = 0;
          lastBossHp = null;
          break;
        default:
          break;
      }
    }
  }
  const fin = run.final;
  acts.push({ act: fin.run.act, deck: deckOf(fin), relics: [...fin.run.relics], hpAfterBoss: lastBossHp, maxHp: fin.run.maxHp, elites });
  runs.push({ file: l.file, who: run.log.header.who.kind === "human" ? "human" : (run.log.header.who as { name?: string }).name ?? "bot", tuning: run.log.header.setup.tuning ?? null, difficulty: run.log.header.setup.difficulty, seed: run.log.header.setup.seed, result: run.summary.result, act: run.summary.act, day: run.summary.day, fights, acts, picks, studies });
  if ((li + 1) % 20 === 0) process.stderr.write(`${li + 1}/${logs.length}\n`);
}
const text = JSON.stringify(runs);
if (out !== null) writeFileSync(out, text);
else process.stdout.write(text);
process.stderr.write(`${runs.length} runs read\n`);
