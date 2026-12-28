// Who owes you one, and what a case can pay beside gold, a card and a relic (docs/yard/four-dollars/fights.md, parts 16 and 17).

import { describe, expect, it } from "vitest";
import type { Game, GameState, Mechanic, RewardGrant } from "@yard/core";
import { SCHEMA, caseId, contentHash, createLog, favorId, initialRun, legalActions, observe, relicId, seed, startEncounter } from "@yard/core";
import { KID_DONNELLY, LT_STRAND, MRS_SABO, noir } from "../src/index.ts";
import { act as press } from "./callers-kit.ts";
import { enc, see } from "./verify/helpers.ts";

const DECK = ["haymaker", "jab", "jab", "duck", "duck", "snoop", "gumshoe", "fast_talk"].map((card) => ({ card: card as never, upgraded: false }));
function fight(favors: readonly string[], pays: readonly RewardGrant[] = [], at = "stop_press"): GameState {
  const run = initialRun(noir, { seed: seed(5), difficulty: "hard", forced: {}, deck: DECK, hp: 60, gold: 99, relics: [], flags: [] });
  run.favors = favors.map(favorId);
  const s: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
  startEncounter({ game: noir, state: s, log: createLog(false) }, { caseId: caseId(at), soured: false, street: null });
  enc(s).bonusRewards.push(...pays);
  return s;
}
const keys = (s: GameState): string[] => legalActions(noir, s).map((l) => l.key);
const act = (s: GameState, key: string): GameState => press(s, key, noir);
const asks = (s: GameState, favor: string): string => { const key = `play:${enc(s).rack!.find((r) => r.favor === favor)!.card}`; return keys(s).find((k) => k === key || k.startsWith(`${key}:`))!; };
/** One man left with a point of health and every step one symbol short, so that whatever is done next ends it. */
function last(s: GameState): GameState {
  const e = enc(s);
  e.waves = [];
  e.enemies = e.enemies.slice(0, 1).map((x) => ({ ...x, hp: 1, block: 0 }));
  for (const b of e.progress.beats) for (const st of b.steps) (st as { placed: number }).placed = st.def.goals.flatMap((g) => (g.goal === "symbols" ? [g.count - 1] : []))[0] ?? 0;
  return s;
}
const won = (pays: readonly RewardGrant[], favors: readonly string[] = [KID_DONNELLY]): GameState => { const s = last(fight(favors, pays)); return act(s, keys(s).find((k) => k.startsWith("play:") && k.endsWith(":e1") && k !== asks(s, KID_DONNELLY))!); };

describe("who owes you one", () => {
  // Moult's jars were offered with half of what they do refused: a favor alone never asked the game (2026-12-23).
  it("is asked of the game's rules as a card is, and says why it is refused", () => {
    const s = fight(["kid_donnelly"]), key = asks(s, KID_DONNELLY), uid = enc(s).rack![0]!.card;
    const mind = { id: "mind", role: "risk", secondWay: false, writes: [], tuning: {}, rules: [], check: () => [], hooks: {}, canPlay: (_es: unknown, _s: unknown, card: unknown) => (card === uid ? "He is asleep." : null) } as unknown as Mechanic;
    const game: Game = { ...noir, rules: { ...noir.rules, mechanics: { ...noir.rules.mechanics, risk: mind } } };
    expect(legalActions(game, s).map((l) => l.key)).not.toContain(key);
    expect(see(s, game).rack!.map((r) => r.card.why)).toEqual(["He is asleep."]);
  });

  it("is asked once, for nothing, or spent on the case, and is no card of the deck", () => {
    const s = fight(["kid_donnelly", "mrs_sabo"], [], "pruitt_against_the_ashworth_trust"), hit = act(s, asks(s, KID_DONNELLY));
    expect([observe(noir, s).run.deck.length, enc(hit).player.energy, enc(hit).piles, hit.run.favors]).toEqual([DECK.length, enc(s).player.energy, enc(s).piles, [MRS_SABO]]);
    const spent = act(hit, `endTurn:${enc(hit).rack![0]!.card}`);
    expect([see(spent).beats[0]!.steps.some((x) => x.placed > 0), spent.run.favors, enc(spent).rack ?? []]).toEqual([true, [], []]);
  });

  it("owes you nothing after, whoever he is, when what he does ends the fight", () => {
    for (const favor of ["captain_toomey", "kid_donnelly", "mr_plumb", "lt_strand", "mrs_abernathy", "jimmy_zelenko"]) {
      const s = last(fight([favor, "mrs_sabo"])), out = act(s, asks(s, favor));
      expect([out.screen.screen === "encounter", out.run.favors], favor).toEqual([false, [MRS_SABO]]);
    }
  });

  it("is a fourth only when another goes, and you pick which, him too", () => {
    const asked = act(won([{ grant: "favor", favor: LT_STRAND }], ["kid_donnelly", "mr_plumb", "mrs_sabo"]), "skipCard");
    expect(keys(asked)).toEqual(["letGo:kid_donnelly", "letGo:mr_plumb", "letGo:mrs_sabo", "letGo:lt_strand"]);
    expect(act(asked, "letGo:mr_plumb").run.favors).toEqual([KID_DONNELLY, MRS_SABO, LT_STRAND]);
  });
});

it("a case can pay two picks of its cards, health to have, a named relic, and work on the deck that takes no day off", () => {
  const cards = (s: GameState) => Object.values(s.run.deck);
  const s = won([{ grant: "more", of: "picks", n: 1 }, { grant: "maxHp", amount: 4 }, { grant: "namedRelic", relic: relicId("umbrella") }, ...(["upgrade", "copy", "remove"] as const).map((does) => ({ grant: "deck", does, n: 1 }) as const)]);
  expect([s.run.maxHp - fight([]).run.maxHp, s.run.relics]).toEqual([4, ["umbrella"]]);
  const counts = [cards(s).length];
  let now = s;
  for (const key of ["takeCard:", "takeCard:", "upgrade:", "copyCard:", "removeCard:"]) { now = act(now, keys(now).find((k) => k.startsWith(key))!); counts.push(cards(now).length - counts[0]!); }
  expect(counts.slice(1)).toEqual([1, 2, 2, 3, 2]);
  expect([cards(now).some((c) => c.tier === 1), now.screen.screen, now.run.offDutyLeft]).toEqual([true, "board", s.run.offDutyLeft]);
});
