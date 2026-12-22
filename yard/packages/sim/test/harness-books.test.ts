// What the measured-run harness books must be what the run did: one row per
// fight, each lead counted once per run, the A/B HP read when the last fight
// ends, and a relic credited only for fights it was held in. Each test plays
// runs of the first game, as frozen in fixtures/, and checks the books against the
// events `step` returned. Review findings R10, R23/R39, R26/R40, R27.

import { describe, expect, it } from "vitest";
import type { EventBlock, Game, GameEvent, LogEntry, Observation } from "@yard/core";
import { legalAction, observe } from "@yard/core";
import { noir } from "./fixtures/first-game.ts";
import type { Bot, Decision, Policy, PublicModel, RunRow, StepSeen } from "../src/index.ts";
import { BOT_DEFAULTS, SearchBot, hpAfterFight, newStats, playMeasuredRun, playRun, rand, runDecision, summarise } from "../src/index.ts";

const ELITES: readonly string[] = noir.content.acts[0].elites;

/** The game as it was while Act 1 was the last act, for the books that read a won run's last fight. */
const ACT1: Game = { ...noir, content: { ...noir.content, acts: [noir.content.acts[0]] } };

/**
 * Greedy, except on the board: before day 11 it follows no elite lead while
 * another lead can be followed, so the elites go cold and sour (rule 118); on
 * day 11 it follows an elite lead, soured or not, whenever one is open.
 */
class SteerBot implements Bot {
  readonly name = "steer";
  private readonly inner = new SearchBot(noir, BOT_DEFAULTS, true);
  reset(): void {
    this.inner.reset();
  }
  decide(obs: Observation, model: PublicModel): Decision {
    if (obs.screen.view === "board") {
      const isElite = (l: Observation["legal"][number]) => l.action.t === "follow" && ELITES.includes(l.action.lead);
      const pick = obs.run.day < 11 ? obs.legal.find((l) => l.action.t === "follow" && !isElite(l)) : obs.legal.find(isElite);
      if (pick !== undefined) return { key: pick.key, steps: 0, search: null };
    }
    return this.inner.decide(obs, model);
  }
}

const flat = (entries: readonly LogEntry[], out: GameEvent[] = []): GameEvent[] => {
  for (const e of entries) {
    if ("block" in e) flat((e as EventBlock).children, out);
    else out.push(e);
  }
  return out;
};

type Played = { row: RunRow; stats: ReturnType<typeof newStats>; steps: StepSeen[] };

function playOne(runSeed: number, bot: Bot, relics: readonly string[] = [], game: Game = noir): Played {
  const stats = newStats();
  const steps: StepSeen[] = [];
  const row = playMeasuredRun(game, runSeed, bot, stats, { difficulty: "regular", cap: 20_000, tier0: "off", onStep: (s) => steps.push(s), relics });
  return { row, stats, steps };
}

/**
 * The game with an elite case paying no relic to choose and no take (teeth, 2026-12-07: an elite's close offers a
 * second card choice, of rares). Since the maintainer's ruling 23 (2026-12-04) a soured elite still opens its relic
 * choice, so a day-11 elite never closes in the step that starts the boss; with nothing to choose it does, and the books
 * of that chained step are what R23 reads.
 */
const NO_ELITE_RELIC: Game = {
  ...noir,
  content: {
    ...noir.content,
    economy: { ...noir.content.economy, eliteRelicOffer: 0 },
    cases: Object.fromEntries(Object.entries(noir.content.cases).map(([id, c]) => [id, c.tier === "elite" ? { ...c, onClose: c.onClose.filter((op) => op.op !== "reward") } : c])) as typeof noir.content.cases,
  },
};

const greedy = () => new SearchBot(noir, BOT_DEFAULTS, true);

describe("the harness books each fight", () => {
  // R23/R39: a soured day-11 case pays no card, so the same step ends the day
  // and starts the boss (rules 118, 96, 106). harness.ts closed an encounter
  // only when the screen left the encounter view and opened one only when it
  // arrived from elsewhere, so the boss was booked under the day-11 case and
  // row.bossHp stayed null. It now books by the encounterStarted and
  // encounterEnded events.
  it("R23/R39: when a day-11 case and the boss share one step, the boss gets its own row and its start HP", () => {
    // Dev seed 1000009 with SteerBot: twelve_dollars_and_a_watch (soured) closes on day 11 and the_roofs starts in the same
    // step (found again by its finder after tune-attrition, 2026-12-05, moved the runs: it was 1000010).
    const { row, stats, steps } = playOne(1_000_009, new SteerBot(), [], NO_ELITE_RELIC);
    const events = steps.flatMap((s) => flat(s.events));
    const chained = steps.filter((s) => s.before.screen.screen === "encounter" && s.after.screen.screen === "encounter" && s.after.screen.enc.key !== s.before.screen.enc.key);
    expect(chained.length).toBe(1);
    const started = 1 + events.filter((e) => e.e === "encounterStarted").length; // the cold open starts before any step
    const ended = events.filter((e) => e.e === "encounterEnded").length;
    expect(row.encounters).toBe(started);
    expect(Object.values(stats.encounters).reduce((n, e) => n + e.played, 0)).toBe(ended);
    expect([row.hpCurve.length, row.fightHp.length]).toEqual([ended + 1, ended]);
    const boss = chained[0]!.after;
    if (boss.screen.screen !== "encounter") throw new Error("unreachable");
    expect(stats.encounters[boss.screen.enc.caseId]?.played).toBe(1);
    expect(row.bossHp).toBe(boss.run.hp);
    // The day-11 case keeps its own turns, not the boss's too.
    const day11 = chained[0]!.before;
    if (day11.screen.screen !== "encounter") throw new Error("unreachable");
    const day11End = flat(chained[0]!.events).find((e) => e.e === "encounterEnded");
    expect(day11End?.e === "encounterEnded" ? day11End.turn : null).toBe(stats.encounters[day11.screen.enc.caseId]?.turns);
  });

  // R23: bot.ts playRun counted an encounter only on a step from another
  // screen into one, so the chained boss was missing from its count and list.
  it("R23: playRun counts the boss that starts in the day-11 case's closing step", () => {
    const { steps } = playOne(1_000_009, new SteerBot(), [], NO_ELITE_RELIC);
    const keys = steps.map((s) => s.decision.key);
    let i = 0;
    const replay: Policy = (_r, _legal, state, game) => legalAction(game, state, keys[i++]!)!;
    const run = playRun(NO_ELITE_RELIC, 1_000_009, "regular", rand(1), { cap: keys.length + 1, deep: false, policy: replay });
    expect(run.result).not.toBe("capped");
    const started = 1 + steps.flatMap((s) => flat(s.events)).filter((e) => e.e === "encounterStarted").length;
    expect(run.encounters).toBe(started);
    const boss = steps.find((s) => s.before.screen.screen === "encounter" && s.after.screen.screen === "encounter" && s.after.screen.enc.key !== s.before.screen.enc.key)!.after;
    if (boss.screen.screen !== "encounter") throw new Error("unreachable");
    // In the list, not only its last: on three acts the run goes on past the chained boss (the join, 2026-12-07).
    expect(run.cases).toContain(boss.screen.enc.caseId);
  });
});

describe("the lead table", () => {
  // R10: a lead that sours arrives again as its soured version (leadArrived
  // with soured: true). harness.ts counted every leadArrived as an offer and
  // every leadGone that is not followed as cold, so a lead that soured was
  // offered twice and could go cold twice. Now a lead is offered once and
  // ends once: followed, or lost for good.
  it("R10: a lead that sours is offered once in a run and ends once, followed or cold", () => {
    let soured = 0;
    for (const runSeed of [1_000_003, 1_000_010]) {
      const { stats, steps } = playOne(runSeed, new SteerBot());
      soured += steps.flatMap((s) => flat(s.events)).filter((e) => e.e === "leadArrived" && e.soured === true).length;
      for (const [id, l] of Object.entries(stats.leads)) {
        // A street lead may come up again on a later day (rules 122, 149); every other lead is offered once.
        if (noir.content.leads[id as keyof typeof noir.content.leads]?.kind === "street") continue;
        expect(l.offered, `seed ${runSeed} ${id}`).toBeLessThanOrEqual(1);
        expect(l.followed + l.cold, `seed ${runSeed} ${id}`).toBeLessThanOrEqual(l.offered);
      }
    }
    expect(soured).toBeGreaterThan(0);
  });
});

describe("A/B final HP", () => {
  // R26/R40: ab.ts reads the last hpCurve point, pushed after the step that
  // closed the boss case, so it is after rule 96's heal and rule 101's boss
  // heal. A won run's "final HP" then lands near max HP whatever the fight cost.
  it("R26/R40: a won run's final HP is the HP when its last fight ended, before the case's heals", () => {
    // Dev seed 1000010, greedy: won (1000003 until tune-economy's heal of 2, 2026-12-06, which it now loses).
    const { row, steps } = playOne(1_000_010, greedy(), [], ACT1);
    expect(row.result).toBe("won");
    const last = steps.filter((s) => flat(s.events).some((e) => e.e === "encounterEnded")).at(-1)!;
    const atFightEnd = hpAfterFight(flat(last.events), last.before.run.hp);
    const lost: RunRow = { ...row, result: "lost" };
    expect(summarise([lost], [row]).hpDiff).toBe(atFightEnd);
  });
});

describe("the relic table", () => {
  // R27: addRun credits runs and wins to every relic in the final state. With
  // Act 1 the last act, a boss relic is taken after the last fight of a won
  // run, so it shows 100% "won when held" without ever being held in a fight.
  it("R27: a boss relic taken after the run's last fight is not counted as held in a run", () => {
    // The run holds Umbrella from its start, so it ends with a relic held in every fight whether or not it takes an
    // elite (the refit of game2-players, 2026-12-04, skips them). Since rule 102's rewording (run-whole.md R9,
    // 2026-12-06) the last act's boss pays nothing, so no boss relic comes after the last fight at all.
    const { row, stats, steps } = playOne(1_000_010, greedy(), ["umbrella"], ACT1);
    expect(row.result).toBe("won");
    const bossRelics = Object.values(noir.content.relics).filter((r) => r.rarity === "boss").map((r) => r.id);
    const taken = bossRelics.filter((id) => (stats.relics[id]?.taken ?? 0) > 0);
    expect(taken.length).toBe(0);
    // Neither held in a fight nor passed up before one: the offer came after the last fight.
    for (const id of bossRelics) expect([stats.relics[id]?.held ?? 0, stats.relics[id]?.passed ?? 0], id).toEqual([0, 0]);
    // Every other relic the run ended with was held as the boss started, and is credited once.
    const final = steps.at(-1)!.after.run.relics.filter((id) => !bossRelics.includes(id));
    expect(final.length).toBeGreaterThan(0);
    for (const id of final) expect([stats.relics[id]?.held, stats.relics[id]?.wonHeld], id).toEqual([1, 1]);
  });

  // R27: the run policy once gave every relic the same score, and the stable
  // sort took the first listed, so the table's relic "picked" column measured
  // the order the offer was rolled in. Relics that score alike still must not
  // go by the order listed.
  it("R27: the run policy takes the same boss relic whatever order the offer lists them in", () => {
    // The first of these seeds whose run reaches a boss relic choice (which seed does moves with the run policy's table).
    let obs: Observation | null = null;
    for (let sd = 1_000_003; sd < 1_000_013 && obs === null; sd++) {
      const at = playOne(sd, greedy()).steps.find((s) => s.before.screen.screen === "reward" && s.action.t === "takeRelic" && observe(noir, s.before).screen.view === "reward")?.before;
      const o = at === undefined ? null : observe(noir, at);
      if (o !== null && o.screen.view === "reward" && o.screen.choice.choice === "bossRelic") obs = o;
    }
    if (obs === null || obs.screen.view !== "reward" || obs.screen.choice.choice !== "bossRelic") throw new Error("expected a boss relic choice");
    const picked = (o: Observation) => {
      const legal = o.legal.find((l) => l.key === runDecision(noir, o, BOT_DEFAULTS, 0).key)!;
      return legal.action.t === "takeRelic" ? legal.action.relic : null;
    };
    const reversed: Observation = {
      ...obs,
      screen: { ...obs.screen, choice: { ...obs.screen.choice, options: [...obs.screen.choice.options].reverse() } },
      legal: [...obs.legal].reverse(),
    };
    expect(picked(reversed)).toBe(picked(obs));
  }, 300_000);
});
