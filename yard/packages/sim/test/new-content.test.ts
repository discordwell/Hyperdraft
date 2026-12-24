// New content read from its data (bots-check, 2026-12-04). The Act 1 retuning will add cards, enemies, cases and
// relics, and the bots must read each from the content's data, before any refit, as they read today's. Each test
// adds a thing no bot has seen (probe-content.ts) and checks a decision a strong player would agree with: the fight
// bot plays a new Habit early in a long fight and takes a kill over it when the fight is nearly done, fills a step
// that brings a new enemy, and the run policy prices a new Attack, Habit and relic beside the ones they resemble.

import { describe, expect, it } from "vitest";
import type { Action, Game, GameState, Observation, RelicId } from "@yard/core";
import { actionKey, legalAction, newRun, observe, parseSpendPayload, progressSteps, seed, step } from "@yard/core";
import { BOT_DEFAULTS, SearchBot, applyOverrides, botOptions, makeBot, parseFlags, parseOverride, publicModel, runChoice, seedsOf, splitFlags } from "../src/index.ts";
import type { RunPolicy } from "../src/index.ts";
import { edit, enc, end, play, start } from "../../content-noir/test/verify/helpers.ts";
import { PROBE_ATTACK, PROBE_CANTRIP, PROBE_ENEMY_SLOW, PROBE_HABIT, PROBE_KNUCKLES, PROBE_MATCHBOOK, PROBE_SCRY, cantrip, probeGame } from "./probe-content.ts";

/** A bot's whole turn from `s`, played for real: the actions in order (a play names its card) and the state after. */
function turnOf(game: Game, s: GameState, flags: string): { readonly actions: string[]; readonly after: GameState } {
  const bot = makeBot(game, parseFlags(splitFlags(flags)).spec);
  const actions: string[] = [];
  let state = s;
  const turn = enc(s).turn;
  for (let guard = 0; guard < 60 && state.screen.screen === "encounter" && enc(state).turn === turn; guard++) {
    const obs = observe(game, state);
    const key = bot.decide(obs, publicModel(game, state)).key;
    const action: Action = legalAction(game, state, key)!.action;
    actions.push(action.t === "play" ? `play ${state.run.deck[action.card]!.card}` : action.t === "endTurn" ? `end ${parseSpendPayload(action.payload)!.spend.map((u) => state.run.deck[u]!.card).join("+")}` : action.t);
    const r = step(game, state, action);
    if (!r.ok) throw new Error(`rejected ${key}`);
    state = r.state;
  }
  return { actions, after: state };
}

const STARTER = ["jab", "duck", "rough_up", "snoop", "sweet_talk", "shot_of_rye", "case_file", "gumshoe", "jab", "duck"];
/** The run policies read here: the fitted table, and the prior one. */
const POLICIES = ["--skill expert", "--policy prior"] as const;

describe("a Habit no bot has seen", () => {
  // Big Sal's office as staged before tune-fights (2026-12-06): two Goons, Sal behind his desk until the talk, a long fight.
  const game = applyOverrides(probeGame(), { tuning: [], content: [parseOverride('cases.big_sals_back_office.enemies=[{"enemy":"goon","cast":null,"ownStep":null},{"enemy":"goon","cast":null,"ownStep":null}]'), parseOverride("cases.big_sals_back_office.waves.0.turn=null")] });
  const bigSal = () => start(game, { case: "big_sals_back_office", deck: [PROBE_HABIT, "jab", "duck", "snoop", "gumshoe", ...STARTER] });

  for (const flags of ["--skill expert"]) {
    it(`${flags}: early in Big Sal's fight it plays Old Grudge (3 damage to every enemy each turn)`, () => {
      expect(turnOf(game, bigSal(), flags).actions).toContain(`play ${PROBE_HABIT}`);
    });
  }

  it("with one energy on Big Sal's turn 1 it plays Old Grudge over a Jab, and with Big Sal at 6 HP on his Defeat step it takes the kill", () => {
    const one = edit(bigSal(), (c) => void (enc(c).player.energy = 1));
    expect(turnOf(game, one, "--skill expert").actions[0]).toBe(`play ${PROBE_HABIT}`);
    // Encounter v2: Sal waits behind his desk until Talk terms calls him, so the Duck's and Gumshoe's keys talk terms
    // on turn 1 (uids 3 and 5) and he is on the board on turn 2. The ledger is read, so the kill closes the case:
    // with the ledger still open, killing him clears the room and brings his collectors (rules 180, 182), and leaving
    // him at 6 HP to read the ledger first is a strong line, not a mistake.
    const talked = end(game, bigSal(), [3, 5]);
    expect(enc(talked).enemies.some((x) => x.enemy === "big_sal")).toBe(true);
    const kill = edit(talked, (c) => {
      const e = enc(c);
      const ledger = progressSteps(e.progress).find((st) => st.key === "the_ledger")!;
      ledger.placed = 4;
      ledger.filled = true;
      e.enemies = e.enemies.filter((x) => x.enemy === "big_sal");
      e.enemies[0]!.hp = 6;
      e.player.energy = 1;
    });
    const { actions, after } = turnOf(game, kill, "--skill expert");
    expect(actions[0]).toBe("play jab");
    expect(after.screen.screen).not.toBe("encounter");
  });
});

describe("an enemy no bot has seen, walking in when a step fills", () => {
  // The Jungle as the refuter's "ja" arm, with two of a new enemy on Dot's bedroll: Lookouts, whose first turn does
  // nothing, or Enforcers, who swing for 7 at once. Turn 1 kills the Buzzard and fills "Not a bull"; turn 2's hand
  // holds the lens and book the bedroll takes. A player that counted each HP on an enemy a Defeat step names at twice
  // the expert's rate (eval defeatTarget), with the arrivals priced at the expert's rate before they came, never filled
  // the bedroll, and Stalling killed it at full HP in a quarter of these Jungles (bots-check, D3).
  //
  // Encounter v2 (game2-rules, 2026-12-04): killing the Buzzard clears the room and brings the bulls at once, and the
  // bedroll and "Out before dark" are open together. With two Enforcers that swing at once, filling the bedroll on
  // turn 2 is no longer the only line: an expert holds it to fill both steps on one turn, or passes by fighting the
  // bulls. So only the Lookouts, whose fill costs nothing that turn, still have a decision with one right answer.
  // The rush that caused D3 read a "Defeat all" way, which v2 deleted; its class now is a fill whose arrival a Defeat
  // step names (Talk terms calling Big Sal), which the players' step owns (core2-check, "what the simulated players
  // must learn", item 1).
  for (const flags of ["--skill expert"]) {
    for (const [name, arrival] of [["two Lookouts", PROBE_ENEMY_SLOW]] as const) {
      it(`${flags}: fills Dot's bedroll on turn 2 though ${name} walk in`, () => {
        const game = probeGame({ arrival });
        let s = start(game, { case: "the_jungle_under_the_viaduct", deck: ["jab", "jab", "sweet_talk", "shot_of_rye", "duck", "snoop", "case_file", "duck", "jab", "gumshoe", "rough_up", "jab", "duck", "sweet_talk", "jab"] });
        s = play(game, s, 1, 1);
        s = play(game, s, 2, 1);
        s = end(game, s, [3, 4]);
        expect(progressSteps(enc(s).progress)[0]!.filled).toBe(true);
        const { after } = turnOf(game, s, flags);
        expect(after.screen.screen === "encounter" ? progressSteps(enc(after).progress)[1]!.filled : true).toBe(true);
      });
    }
  }
});

describe("the run policy prices new cards and relics from what they do", () => {
  const game = probeGame({ extraCards: [cantrip] });
  const policies: readonly [string, RunPolicy][] = POLICIES.map((f) => [f, botOptions(parseFlags(splitFlags(f)).spec).run]);

  /** A card reward on a run's second reward screen, offering exactly `cards`: the first of these runs to get so far. */
  const rewardObs: Observation = (() => {
    for (const sd of seedsOf("dev", 8, 4000)) {
      const bot = new SearchBot(game, BOT_DEFAULTS, true);
      let state: GameState = newRun(game, { seed: seed(sd), difficulty: "regular" });
      let rewards = 0;
      while (state.screen.screen !== "over") {
        const obs = observe(game, state);
        if (obs.screen.view === "reward" && obs.screen.choice.choice === "card" && ++rewards === 2) return obs;
        const r = step(game, state, legalAction(game, state, bot.decide(obs, publicModel(game, state)).key)!.action, { events: false });
        if (!r.ok) throw new Error("rejected");
        state = r.state;
      }
    }
    throw new Error("no second card reward");
  })();
  /** A reward of these cards; `skip`: he may leave them, as at any reward. */
  const offer = (cards: readonly string[], skip = true): Observation => ({
    ...rewardObs,
    screen: { view: "reward", choice: { choice: "card", take: null, options: cards.map((c) => ({ card: c as never, name: c, type: "attack", rarity: "common", cost: 1, symbols: [], upgraded: false, tier: 0, tierMark: { word: null, plus: 0 }, text: "", upgrade: null })) } },
    legal: [...cards.map((c) => ({ t: "takeCard", card: c }) as Action), ...(skip ? [{ t: "skipCard" } as Action] : [])].map((action) => ({ key: actionKey(action), action })),
  });
  const pick = (o: Observation, p: RunPolicy) => runChoice(game, o, p)[0]!.legal.action;
  const fence = (relics: readonly string[]): Observation => ({
    ...rewardObs,
    run: { ...rewardObs.run, gold: 1000 },
    screen: { view: "fence", cards: [], relics: relics.map((r) => ({ relic: r as RelicId, name: r, text: "", price: 150, sold: false })), removalPrice: 75, removalUsed: false },
    legal: [...relics.map((r) => ({ t: "buyRelic", relic: r }) as Action), { t: "leaveFence" } as Action].map((action) => ({ key: actionKey(action), action })),
  });

  for (const [flags, p] of policies) {
    it(`${flags}: takes Tire Iron (9 damage for 1) over a Jab (6) and Old Grudge over a Jab`, () => {
      expect(pick(offer(["jab", PROBE_ATTACK], false), p)).toEqual({ t: "takeCard", card: PROBE_ATTACK });
      expect(pick(offer(["jab", PROBE_HABIT], false), p)).toEqual({ t: "takeCard", card: PROBE_HABIT });
    });

    it(`${flags}: buys a relic that does Matchbook's job better over Matchbook, and Umbrella's better over Umbrella`, () => {
      expect(pick(fence(["matchbook", PROBE_MATCHBOOK]), p)).toEqual({ t: "buyRelic", relic: PROBE_MATCHBOOK });
      expect(pick(fence(["umbrella", PROBE_KNUCKLES]), p)).toEqual({ t: "buyRelic", relic: PROBE_KNUCKLES });
    });
  }

  // A free benefit added to a card never makes it worse. The expert's table weighed scry at -1.26 a card scried and
  // every operation it has no feature for (topdeck, the pocket keyword) at -1.29, so it took the bare cantrip over
  // the same card with Snoop's scry 3 on it, and skipped Case the Joint (bots-check notes, defect D1). The refit holds
  // every benefit's weight at zero or more (fit.ts SIGNS; game2-players, 2026-12-04).
  for (const [i, flags] of POLICIES.entries()) {
    it(`${flags}: scores Case the Joint (scry 3, draw 1, no cost) no lower than the same card without the scry, and takes it over nothing`, () => {
      const p = policies[i]![1];
      const score = (card: string) => runChoice(game, offer([PROBE_CANTRIP, PROBE_SCRY]), p).find((s) => s.legal.action.t === "takeCard" && s.legal.action.card === card)!.score;
      expect(score(PROBE_SCRY)).toBeGreaterThanOrEqual(score(PROBE_CANTRIP));
      expect(pick(offer([PROBE_SCRY]), p)).toEqual({ t: "takeCard", card: PROBE_SCRY });
    });
  }
});
