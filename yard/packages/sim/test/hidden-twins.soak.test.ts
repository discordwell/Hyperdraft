// What the bots plan on must not tell apart two states a player cannot tell
// apart. States come from whole greedy runs (every screen, every turn), and
// each gets twins that differ only in a hidden part: the run seed (and with it
// the next turn's Blur and Reeling and every later roll), the order of the
// unseen pile, and the pick of an intent the screen does not show: every
// enemy's under Smoked Glasses (V34f), the pick under a Hesitate a card made
// (rule 56), and a Scene's Quiet. Rule 155 now shows an action that would do
// nothing (decision 1, 2026-12-04), so its pick is on the screen and makes no
// twin. A twin counts only when its observation is the same. Then the PublicModel's key and samples, T2's plan key (planKey,
// R25/R43) and the greedy bot's decision must be the same on both.
// YARD_TWIN_SEEDS and YARD_TWIN_ENCOUNTERS set how many (fixes-check.md used 60 and 300). YARD_TWIN_SKILL names a
// skill (cli.ts SKILLS) to decide with in place of the greedy bot, so T2's Habit probe, its draws, the fallible dial
// and the run spread are checked too (bots-check.md ran expert and newcomer).

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { cloneState, enemyDef, indexById, legalAction, newRun, observe, seed, step } from "@yard/core";
import { flags as act1Flags, noir as noirAsWritten } from "@yard/content-noir";
import { BOT_DEFAULTS, SearchBot, encounterState, gameFromEnv, makeBot, parseFlags, planKey, publicModel, rand, randomEncounterSetup } from "../src/index.ts";
import type { Bot } from "../src/index.ts";
import { seedsOf } from "../src/seeds.ts";

/** The game under YARD_TUNING's tuning (`pnpm game:soak --tuning NAME`), the default without it. */
const noir = gameFromEnv(noirAsWritten);

type Twin = { readonly kind: string; readonly state: GameState };

function twins(s: GameState): Twin[] {
  const out: Twin[] = [];
  const reseeded = cloneState(s);
  reseeded.run = { ...reseeded.run, seed: seed((s.run.seed ^ 0x5bd1e995) >>> 0) };
  out.push({ kind: "seed", state: reseeded });
  if (s.screen.screen !== "encounter") return out;
  if (s.screen.enc.piles.unseen.length > 1) {
    const flipped = cloneState(s);
    if (flipped.screen.screen === "encounter") flipped.screen.enc.piles.unseen.reverse();
    out.push({ kind: "unseen order", state: flipped });
  }
  const shown = observe(noir, s);
  if (shown.screen.view !== "encounter") return out;
  for (const e of s.screen.enc.enemies) {
    if (e.intent === null) continue;
    const view = shown.screen.enemies.find((v) => v.uid === e.uid);
    // Shown and not a Hesitate: its pick is on the screen.
    if (view === undefined || (view.intent !== null && !e.intent.hesitate)) continue;
    const then = enemyDef(noir.content, e.enemy).pattern.then;
    if (then.kind !== "pick") continue;
    for (const o of then.options) {
      if (o.action === e.intent.action) continue;
      const other = cloneState(s);
      if (other.screen.screen !== "encounter") continue;
      const oe = other.screen.enc.enemies.find((x) => x.uid === e.uid)!;
      oe.intent = { ...oe.intent!, action: o.action };
      oe.cursor = { ...oe.cursor, lastPick: o.action };
      out.push({ kind: "hidden pick", state: other });
    }
  }
  // The Scene's pick when the screen shows no intent (a Quiet among its picks).
  const scene = s.screen.enc.scene;
  const pattern = noir.content.cases[s.screen.enc.caseId]?.scene.pattern ?? null;
  if (shown.screen.scene.intent === null && scene.intent !== null && !scene.intent.hesitate && pattern?.then.kind === "pick") {
    for (const o of pattern.then.options) {
      if (o.action === scene.intent.action) continue;
      const other = cloneState(s);
      if (other.screen.screen !== "encounter") continue;
      other.screen.enc.scene.intent = { ...scene.intent, action: o.action };
      other.screen.enc.scene.cursor = { ...scene.cursor, lastPick: o.action };
      out.push({ kind: "hidden scene pick", state: other });
    }
  }
  return out;
}

const N = Number(process.env["YARD_TWIN_SEEDS"] ?? 6);
// By default the first 20 sampled encounters and three where the check's 300 (fixes-check.md) met a hidden pick.
const M = Number(process.env["YARD_TWIN_ENCOUNTERS"] ?? 0);
const ENCOUNTERS = M > 0 ? Array.from({ length: M }, (_, i) => 53_000_000 + i) : [...Array.from({ length: 20 }, (_, i) => 53_000_000 + i), 53_000_134, 53_000_150, 53_000_184];
/**
 * The draw over Act 1's cases and flags, so each seed's encounter is the one the check met (Acts 2 and 3 added cases and
 * flags to the draw, 2026-12-06); it is played in the whole game.
 */
const ACT1_DRAW: Game = {
  ...noir,
  content: { ...noir.content, cases: Object.fromEntries(Object.entries(noir.content.cases).filter(([, c]) => c.act === 1)) as Game["content"]["cases"], flags: indexById(act1Flags) },
};

type Tally = { checked: Record<string, number>; skipped: Record<string, number>; diffs: string[] };

const SKILL = process.env["YARD_TWIN_SKILL"];
const newBot = (): Bot => (SKILL === undefined ? new SearchBot(noir, BOT_DEFAULTS, true) : makeBot(noir, parseFlags(["--skill", SKILL]).spec));

/** Plays `state` to the end of its run (or encounter) with the greedy bot, checking every twin of every state on the way. */
function playChecking(start: GameState, label: string, t: Tally): void {
  const bot = newBot();
  let state = start;
  bot.reset();
  for (let i = 0; i < 20_000 && state.screen.screen !== "over"; i++) {
    const obs = observe(noir, state);
    const model = publicModel(noir, state);
    const where = `${label} step ${i} (${obs.screen.view})`;
    for (const tw of twins(state)) {
      if (JSON.stringify(observe(noir, tw.state)) !== JSON.stringify(obs)) {
        t.skipped[tw.kind] = (t.skipped[tw.kind] ?? 0) + 1;
        continue;
      }
      t.checked[tw.kind] = (t.checked[tw.kind] ?? 0) + 1;
      if (tw.kind.startsWith("hidden") && process.env["YARD_TWIN_SHOW"] === "1") console.log(`${where}: ${tw.kind}`);
      const other = publicModel(noir, tw.state);
      if (other.key !== model.key) t.diffs.push(`${where} ${tw.kind}: model key`);
      for (const k of [0, 1, 2]) {
        if (JSON.stringify(other.sample(k)) !== JSON.stringify(model.sample(k))) t.diffs.push(`${where} ${tw.kind}: sample ${k}`);
      }
      if (state.screen.screen === "encounter" && planKey(noir, tw.state) !== planKey(noir, state)) t.diffs.push(`${where} ${tw.kind}: plan key`);
      if (i % 5 === 0 || tw.kind.startsWith("hidden")) {
        bot.reset();
        const a = bot.decide(obs, model).key;
        bot.reset();
        const b = bot.decide(observe(noir, tw.state), other).key;
        if (a !== b) t.diffs.push(`${where} ${tw.kind}: decision ${a} vs ${b}`);
      }
    }
    bot.reset();
    const d = bot.decide(obs, model);
    const legal = legalAction(noir, state, d.key)!;
    const r = step(noir, state, legal.action, { events: false });
    if (!r.ok) throw new Error("rejected");
    state = r.state;
    if (label.startsWith("encounter") && state.screen.screen !== "encounter") return;
  }
}

describe("a public sample cannot tell twins apart", () => {
  it(`greedy runs on ${N} dev seeds: model key, samples, plan key and decision match on every twin with the same observation`, { timeout: 600_000 }, () => {
    const t: Tally = { checked: {}, skipped: {}, diffs: [] };
    for (const runSeed of seedsOf("dev", N)) playChecking(newRun(noir, { seed: seed(runSeed), difficulty: "regular" }), `seed ${runSeed}`, t);
    console.log(JSON.stringify({ runs: N, checked: t.checked, skipped: t.skipped, diffs: t.diffs.length }));
    expect(t.checked["seed"] ?? 0).toBeGreaterThan(0);
    expect(t.checked["unseen order"] ?? 0).toBeGreaterThan(0);
    expect(t.diffs.slice(0, 20)).toEqual([]);
  });

  it(`${ENCOUNTERS.length} sampled encounters (any case, deck and relics): the same, hidden picks included`, { timeout: 600_000 }, () => {
    const t: Tally = { checked: {}, skipped: {}, diffs: [] };
    for (const s of ENCOUNTERS) {
      playChecking(encounterState(noir, randomEncounterSetup(ACT1_DRAW, rand(s)), s), `encounter ${s}`, t);
    }
    console.log(JSON.stringify({ encounters: ENCOUNTERS.length, checked: t.checked, skipped: t.skipped, diffs: t.diffs.length }));
    expect(t.checked["hidden pick"] ?? 0).toBeGreaterThan(0);
    expect(t.diffs.slice(0, 20)).toEqual([]);
  });
});
