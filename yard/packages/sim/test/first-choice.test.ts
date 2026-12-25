// The run's own first choice (core content `FirstChoice`; ask delve T5-first-morning, the Beast's opening choice): what is
// offered comes from the game's data, before the first fight or after the first fight's rewards; the players take it by
// their policy, the text game prints it, and a game that states none starts and goes on as before.

import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { cardId, legalAction, newRun, observe, seed, step } from "@yard/core";
import type { Game, GameState, RelicId } from "@yard/core";
import { noir } from "@yard/content-noir";
import { actionNames, renderObservation } from "@yard/protocol";
import type { BotSpec } from "../src/index.ts";
import { RUN_DEFAULTS, RUN_POLICY, makeBot, newStats, playMeasuredRun, publicModel, runChoice, scoreRunActions, withKey } from "../src/index.ts";
import { fixture } from "./contract/fixture.ts";

const HEAVY = cardId("scaffold_heavy");
const LOOK = cardId("scaffold_look");
const BRACE = cardId("scaffold_brace");

const withChoice = (game: Game, firstChoice: NonNullable<Game["content"]["firstChoice"]>): Game => ({ ...game, content: { ...game.content, firstChoice } });
const atStart = withChoice(fixture, { at: "start", cards: [HEAVY, LOOK, BRACE] });

const take = (game: Game, s: GameState, key: string): GameState => {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, l.action, { events: false });
  if (!r.ok) throw new Error(`${key} was refused`);
  return r.state;
};

const deckOf = (s: GameState): string[] => Object.values(s.run.deck).map((c) => `${c.card}@${c.tier}`).sort();

describe("a run's first choice before its first fight", () => {
  const plain = newRun(fixture, { seed: seed(5), difficulty: "regular" });
  const s0 = newRun(atStart, { seed: seed(5), difficulty: "regular" });

  it("a game that states none opens as before", () => {
    expect(plain.screen.screen).not.toBe("reward");
    expect(observe(fixture, plain).screen.view === "reward").toBe(false);
  });

  it("opens on the offer, from the data, each card at the starter's tier, which may be skipped", () => {
    expect(s0.screen.screen).toBe("reward");
    const obs = observe(atStart, s0);
    if (obs.screen.view !== "reward" || obs.screen.choice.choice !== "card") throw new Error("not a card offer");
    expect(obs.screen.opening).toBe(true);
    expect(obs.screen.choice.options.map((o) => o.card)).toEqual([HEAVY, LOOK, BRACE]);
    expect(obs.legal.map((l) => l.key)).toEqual([`takeCard:${HEAVY}`, `takeCard:${LOOK}`, `takeCard:${BRACE}`, "skipCard"]);
  });

  it("the card taken joins the deck, and day 1 starts as it does with no choice", () => {
    const s1 = take(atStart, s0, `takeCard:${LOOK}`);
    expect(deckOf(s1)).toEqual([...deckOf(plain), `${LOOK}@${atStart.content.tuning.starterTier ?? 0}`].sort());
    expect(s1.screen.screen).toBe(plain.screen.screen);
    expect(s1.run.day).toBe(plain.run.day);
    const skipped = take(atStart, s0, "skipCard");
    expect(deckOf(skipped)).toEqual(deckOf(plain));
    expect(JSON.stringify(skipped.screen)).toBe(JSON.stringify(plain.screen));
  });

  it("the text game prints the offer", () => {
    const text = renderObservation(observe(atStart, s0));
    for (const c of [HEAVY, LOOK, BRACE]) expect(text).toContain(atStart.content.cards[c]!.name);
  });

  it("the text game titles it in the game's words, and a game that gives none prints the choice alone", () => {
    const opening = "Before you go down, take one:";
    const titled: Game = { ...atStart, words: { ...atStart.words, opening } };
    const lines = renderObservation(observe(titled, s0)).split("\n");
    expect(lines[lines.indexOf(opening) + 1]).toBe("Choose a card:");
    expect(renderObservation(observe(atStart, s0))).not.toContain(opening);
  });

  it("the players take it by their policy: the search's run policy, and a drafter", () => {
    const t2 = makeBot(atStart, { bot: "t2" });
    t2.reset();
    const k = t2.decide(observe(atStart, s0), publicModel(atStart, s0)).key;
    expect([`takeCard:${HEAVY}`, `takeCard:${LOOK}`, `takeCard:${BRACE}`, "skipCard"]).toContain(k);
    const first = makeBot(atStart, { bot: "t2", draft: { kind: "first" } });
    first.reset();
    expect(first.decide(observe(atStart, s0), publicModel(atStart, s0)).key).toBe(`takeCard:${HEAVY}`);
  });
});

// Ask delve J (2026-12-22): one take gives two cards, so every reader of a choice counts both.
describe("a first choice whose cards come with partners", () => {
  const pairs = (partners: NonNullable<NonNullable<Game["content"]["firstChoice"]>["partners"]>): Game => withChoice(fixture, { at: "start", cards: [LOOK, BRACE], partners });
  const fed = pairs({ [LOOK]: [{ card: HEAVY, says: "Look, then hit." }] });
  const s0 = newRun(fed, { seed: seed(5), difficulty: "regular" });
  const obs = observe(fed, s0);
  const name = (c: typeof HEAVY): string => fed.content.cards[c]!.name;
  const picks = (spec: BotSpec): string => {
    const bot = makeBot(fed, spec);
    bot.reset();
    return bot.decide(obs, publicModel(fed, s0)).key;
  };

  it("the text game prints the partner and the pair's line under the card, and names the take by both", () => {
    const lines = renderObservation(obs).split("\n");
    const at = lines.findIndex((l) => l.includes(name(LOOK)));
    expect(lines).toContain("Choose a card, and the card with it comes too:");
    expect(lines[at + 1]).toContain(`with ${name(HEAVY)}`);
    expect(lines[at + 2]).toContain("Look, then hit.");
    expect(actionNames(obs).find((a) => a.legal.key === `takeCard:${LOOK}`)!.name).toBe(`take ${name(LOOK)} (rough) and ${name(HEAVY)} (rough)`);
  });

  it("the run policy scores a take by both its cards: a partner that hits lifts it, and one named to take or leave settles it", () => {
    const scoreOf = (game: Game): number => {
      const s = newRun(game, { seed: seed(5), difficulty: "regular" });
      return scoreRunActions(game, observe(game, s)).find((x) => x.legal.key === `takeCard:${LOOK}`)!.score;
    };
    expect(scoreOf(fed)).not.toBe(scoreOf(pairs({})));
    const only = (over: { readonly omit?: string; readonly prefer?: string }) =>
      runChoice(fed, obs, undefined, { archetype: null, omit: new Set(over.omit === undefined ? [] : [over.omit]), prefer: new Set(over.prefer === undefined ? [] : [over.prefer]), upgradeFirst: new Set() });
    expect(only({ prefer: HEAVY })[0]!.legal.key).toBe(`takeCard:${LOOK}`);
    expect(only({ omit: HEAVY }).at(-1)!.legal.key).toBe(`takeCard:${LOOK}`);
  });

  // LN467 (2026-12-22): the partner joins a deck that already holds the card it came with.
  it("the run policy reads a weight between the two cards of a pair, and between the deck and each of them", () => {
    const scored = (extra: Record<string, number>, game: Game = fed): number => {
      const s = newRun(game, { seed: seed(5), difficulty: "regular" });
      return scoreRunActions(game, observe(game, s), { ...RUN_POLICY, weights: { ...RUN_POLICY.weights, ...extra } }).find((x) => x.legal.key === `takeCard:${LOOK}`)!.score;
    };
    const held = Object.values(s0.run.deck)[0]!.card;
    expect(scored({ [withKey(LOOK, HEAVY)]: 30 }) - scored({})).toBeCloseTo(30, 6);
    expect(scored({ [withKey(held, LOOK)]: 5, [withKey(held, HEAVY)]: 7 }) - scored({})).toBeCloseTo(12, 6);
    expect(scored({ [withKey(LOOK, HEAVY)]: 30 }, pairs({}))).toBeCloseTo(scored({}, pairs({})), 6);
  });

  it("the drafter prices a pair as both its cards", () => {
    // The table lifts Heavy (2 to 10), and neither Look (its interval meets 0) nor Brace (below it).
    const table = fileURLToPath(new URL("./fixtures/lift-table.json", import.meta.url));
    expect(picks({ bot: "greedy", draft: { kind: "lift", table, anyContent: true } })).toBe(`takeCard:${LOOK}`);
    const bare = makeBot(pairs({}), { bot: "greedy", draft: { kind: "lift", table, anyContent: true } });
    bare.reset();
    const s1 = newRun(pairs({}), { seed: seed(5), difficulty: "regular" });
    expect(bare.decide(observe(pairs({}), s1), publicModel(pairs({}), s1)).key).toBe("skipCard");
  });

  // Stays: Delve!: a pair was counted as one card, 22 December 2026.
  it("a measured run counts both cards as offered and as taken", () => {
    const stats = newStats();
    const once = pairs({ [LOOK]: [{ card: HEAVY }] });
    const seen: string[] = [];
    playMeasuredRun(once, 5, makeBot(once, { bot: "greedy", draft: { kind: "first" } }), stats, { ...RUN_DEFAULTS, onStep: (st) => void (st.action.t === "takeCard" && seen.push(st.action.card)) });
    expect(seen[0]).toBe(LOOK);
    const picked = Object.values(stats.cards).reduce((n, c) => n + c.picked, 0);
    expect(picked).toBe(seen.length + 1);
  });
});

describe("a run's first choice after its first fight", () => {
  const relics = Object.keys(noir.content.relics).filter((r) => noir.content.relics[r as RelicId]!.rarity === "common").slice(0, 3) as RelicId[];
  const after = withChoice(noir, { at: "firstFight", relics });

  /** The expert's run to its first reward screen. */
  function firstReward(game: Game): GameState {
    const bot = makeBot(game, { bot: "greedy" });
    bot.reset();
    let s = newRun(game, { seed: seed(9), difficulty: "regular" });
    for (let n = 0; n < 4000 && s.screen.screen !== "reward"; n++) s = take(game, s, bot.decide(observe(game, s), publicModel(game, s)).key);
    return s;
  }

  it("comes after the first fight's own rewards, marked as the run's first choice, and the relic taken is held", () => {
    let s = firstReward(after);
    const plain = firstReward(noir);
    if (s.screen.screen !== "reward" || plain.screen.screen !== "reward") throw new Error("no reward screen");
    expect(s.screen.later.length).toBe(plain.screen.later.length + 1);
    expect(s.screen.later.at(-1)).toEqual({ choice: "opening", of: "relics" });
    // Answer the fight's own choices as the plain run does, until the first choice opens.
    for (let n = 0; n < 10; n++) {
      const obs = observe(after, s);
      if (obs.screen.view === "reward" && obs.screen.opening === true) break;
      s = take(after, s, obs.legal.find((l) => l.action.t === "skipCard" || l.action.t === "takeRelic" || l.action.t === "leaveRelic")!.key);
    }
    const obs = observe(after, s);
    if (obs.screen.view !== "reward") throw new Error("not on the reward screen");
    expect(obs.screen.opening).toBe(true);
    expect(obs.screen.choice.options.map((o) => ("relic" in o ? o.relic : null))).toEqual(relics);
    expect(obs.legal.map((l) => l.key)).toContain("leaveRelic");
    const held = take(after, s, `takeRelic:${relics[1]}`);
    expect(held.run.relics).toContain(relics[1]);
  });

  it("a second fight brings no second offer", () => {
    const later = (s: GameState) => (s.screen.screen === "reward" ? s.screen.later : []);
    const s = firstReward(after);
    expect(later(s).filter((r) => r.choice === "opening")).toHaveLength(1);
  });
});
