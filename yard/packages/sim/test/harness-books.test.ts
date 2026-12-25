// What the measured run (src/harness.ts) books is what the run did, checked against the events `step` returned, on the
// first game as frozen in fixtures/. All four were found by the review of 2026-12-03, in numbers already told.

import { expect, it } from "vitest";
import type { Game, GameEvent, GameState, LogEntry, Observation, RelicId } from "@yard/core";
import { legalAction, newRun, observe, seed } from "@yard/core";
import { noir } from "./fixtures/first-game.ts";
import type { Bot, Decision, PublicModel, RunRow, StepSeen } from "../src/index.ts";
import { BOT_DEFAULTS, SearchBot, hpAfterFight, newStats, playMeasuredRun, playRun, rand, runDecision, summarise } from "../src/index.ts";

const greedy = () => new SearchBot(noir, BOT_DEFAULTS, true);
const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((e) => ("block" in e ? flat(e.children) : [e]));

/** Greedy, but before day 11 it follows no elite's lead while another is open, so those go sour; on day 11 it follows one. */
class SteerBot implements Bot {
  readonly name = "steer";
  private readonly inner = greedy();
  reset(): void {
    this.inner.reset();
  }
  decide(obs: Observation, model: PublicModel): Decision {
    const elites: readonly string[] = noir.content.acts[0].elites;
    const follows = obs.screen.view === "board" ? obs.legal.filter((l) => l.action.t === "follow") : [];
    const pick = follows.find((l) => l.action.t === "follow" && elites.includes(l.action.lead) === obs.run.day >= 11);
    return pick === undefined ? this.inner.decide(obs, model) : { key: pick.key, steps: 0, search: null };
  }
}

function playOne(runSeed: number, bot: Bot, game: Game = noir) {
  const stats = newStats(), steps: StepSeen[] = [];
  const row = playMeasuredRun(game, runSeed, bot, stats, { difficulty: "regular", cap: 20_000, tier0: "off", onStep: (s) => steps.push(s), relics: [] });
  return { row, stats, steps, events: steps.flatMap((s) => flat(s.events)) };
}

const encOf = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  return s.screen.enc;
};

// R23, R39: a fight was booked by the screen it was seen on, so the boss that starts in the step that ends the day-11
// case stood under that case, and its health was missing.
it("a boss that starts in the step another fight ends in has its own row and its own health", () => {
  // An elite here pays nothing to choose from, so its case ends the day in the step that closes it.
  const { cases, economy } = noir.content;
  const unpaid = Object.fromEntries(Object.entries(cases).map(([id, c]) => [id, c.tier === "elite" ? { ...c, onClose: c.onClose.filter((op) => op.op !== "reward") } : c])) as typeof cases;
  const game: Game = { ...noir, content: { ...noir.content, economy: { ...economy, eliteRelicOffer: 0 }, cases: unpaid } };
  const { row, stats, steps, events } = playOne(1_000_009, new SteerBot(), game);
  const chained = steps.filter((s) => s.before.screen.screen === "encounter" && s.after.screen.screen === "encounter" && s.after.screen.enc.key !== s.before.screen.enc.key);
  expect(chained).toHaveLength(1);
  const { before, after } = chained[0]!;
  // The first fight starts before any step.
  const started = 1 + events.filter((e) => e.e === "encounterStarted").length, ended = events.filter((e) => e.e === "encounterEnded");
  expect([row.encounters, row.fightHp.length, Object.values(stats.encounters).reduce((n, e) => n + e.played, 0)]).toEqual([started, ended.length, ended.length]);
  expect([stats.encounters[encOf(after).caseId]?.played, row.bossHp]).toEqual([1, after.run.hp]);
  expect(flat(chained[0]!.events).find((e) => e.e === "encounterEnded")).toMatchObject({ turn: stats.encounters[encOf(before).caseId]?.turns });
  // The count of plain runs (bot.ts) had left the same boss out.
  let i = 0;
  const again = playRun(game, 1_000_009, "regular", rand(1), { cap: steps.length + 1, deep: false, policy: (_r, _legal, state, g) => legalAction(g, state, steps[i++]!.decision.key)! });
  expect([again.encounters, again.cases.includes(encOf(after).caseId)]).toEqual([started, true]);
});

// R10: a lead that soured was counted as offered twice, and could go cold twice.
it("a lead that sours is offered once in a run and ends once", () => {
  const { stats, events } = playOne(1_000_003, new SteerBot());
  expect(events.some((e) => e.e === "leadArrived" && e.soured === true)).toBe(true);
  for (const [id, l] of Object.entries(stats.leads)) {
    // A street lead may come up again on a later day (rules 122, 149); every other lead is offered once.
    if (noir.content.leads[id as keyof typeof noir.content.leads]?.kind === "street") continue;
    expect([l.offered <= 1, l.followed + l.cold <= l.offered], id).toEqual([true, true]);
  }
});

// R26, R40: the health a won run "ended" with was read after the heals its last fight pays, so it was near full whatever the fight cost.
it("a won run's last health is the health its last fight ended with", () => {
  const { row, steps } = playOne(1_000_010, greedy(), { ...noir, content: { ...noir.content, acts: [noir.content.acts[0]] } });
  expect(row.result).toBe("won");
  const last = steps.filter((s) => flat(s.events).some((e) => e.e === "encounterEnded")).at(-1)!;
  const lost: RunRow = { ...row, result: "lost" };
  expect(summarise([lost], [row]).hpDiff).toBe(hpAfterFight(flat(last.events), last.before.run.hp));
});

// R27: every relic scored alike and the first listed was taken, so the table of relics measured the order they were rolled in.
it("the relic taken does not hang on the order the offer lists them in", () => {
  const start = newRun(noir, { seed: seed(1_000_003), difficulty: "regular" });
  const bosses = (Object.values(noir.content.relics) as readonly { readonly id: RelicId; readonly rarity: string }[]).filter((r) => r.rarity === "boss").map((r) => r.id);
  const picked = (options: readonly RelicId[]) => {
    const obs = observe(noir, { ...start, screen: { screen: "reward", queue: [{ choice: "bossRelic", options }], later: [], followUps: [], bossClosed: false } });
    return runDecision(noir, obs, BOT_DEFAULTS, 0).key;
  };
  expect(bosses.length).toBeGreaterThan(3);
  for (const i of bosses.keys()) {
    const three = [0, 1, 2].map((k) => bosses[(i + k) % bosses.length]!);
    expect(picked([...three].reverse()), three.join(", ")).toBe(picked(three));
  }
});
