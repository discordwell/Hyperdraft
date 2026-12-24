// What a person can give beside gold, a card and a relic, and who owes you one (docs/yard/four-dollars/fights.md, parts 16 and 17).

import { describe, expect, it } from "vitest";
import type { ActionKey, Game, GameState, Mechanic, RewardGrant } from "@yard/core";
import { SCHEMA, caseId, contentHash, createLog, favorId, initialRun, legalAction, legalActions, observe, relicId, seed, startEncounter, step } from "@yard/core";
import { KID_DONNELLY, LT_STRAND, MR_PLUMB, MRS_SABO, noir } from "../src/index.ts";

const DECK = ["haymaker", "jab", "jab", "duck", "duck", "snoop", "gumshoe", "fast_talk"].map((card) => ({ card: card as never, upgraded: false }));

function fight(favors: readonly string[], opts: { readonly hp?: number; readonly pays?: readonly RewardGrant[]; readonly at?: string } = {}): GameState {
  const run = initialRun(noir, { seed: seed(5), difficulty: "hard", forced: {}, deck: DECK, hp: opts.hp ?? 60, gold: 99, relics: [], flags: [] });
  run.favors = favors.map(favorId);
  const s: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
  startEncounter({ game: noir, state: s, log: createLog(false) }, { caseId: caseId(opts.at ?? "stop_press"), soured: false, street: null });
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  s.screen.enc.bonusRewards.push(...(opts.pays ?? []));
  return s;
}

function act(s: GameState, key: string): GameState {
  const a = legalAction(noir, s, key as ActionKey);
  if (a === null) throw new Error(`${key} is not legal: ${legalActions(noir, s).map((l) => l.key).join(" ")}`);
  const r = step(noir, s, a.action);
  if (!r.ok) throw new Error("rejected");
  return r.state;
}

const enc = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`not in a fight: ${s.screen.screen}`);
  return s.screen.enc;
};
const throwKey = (s: GameState, favor: string, target?: number): string => `play:${enc(s).rack!.find((r) => r.favor === favor)!.card}${target === undefined ? "" : `:e${target}`}`;
const keys = (s: GameState): string[] => legalActions(noir, s).map((l) => l.key);

/** The fight won on the spot: everybody goes, and the case closes and pays. */
function won(s: GameState): GameState {
  const e = enc(s);
  e.waves = [];
  for (const x of e.enemies) x.hp = 1;
  let now = s;
  for (let i = 0; i < 60 && now.screen.screen === "encounter"; i++) {
    const on = enc(now);
    for (const x of on.enemies) x.hp = 1;
    now.run.hp = 60;
    on.player.energy = 3;
    now = act(now, keys(now).find((k) => k.startsWith("play:") && k.includes(":e")) ?? "endTurn:");
  }
  return now;
}

describe("who owes you one", () => {
  // Moult's jars were offered with half of what they do refused: a favor alone never asked the game (2026-12-23).
  it("is asked of the game's rules as a card is, and says why it is refused", () => {
    const s = fight(["kid_donnelly"]), key = throwKey(s, KID_DONNELLY, 1), uid = enc(s).rack![0]!.card;
    const mind = { id: "mind", role: "risk", secondWay: false, writes: [], tuning: {}, rules: [], check: () => [], hooks: {}, canPlay: (_es: unknown, _s: unknown, card: unknown) => (card === uid ? "He is asleep." : null) } as unknown as Mechanic;
    const { mechanics } = noir.rules;
    const game: Game = { ...noir, rules: { ...noir.rules, mechanics: { ...mechanics, risk: mind } } };
    expect(keys(s)).toContain(key);
    expect(legalActions(game, s).map((l) => l.key)).not.toContain(key);
    const seen = observe(game, s).screen;
    expect(seen.view === "encounter" && seen.rack!.map((r) => r.card.why)).toEqual(["He is asleep."]);
  });

  it("is asked once, for nothing, and is no card of the deck", () => {
    const s = fight(["kid_donnelly", "mrs_sabo"], { hp: 30 });
    const obs = observe(noir, s);
    expect(obs.run.deck.length).toBe(DECK.length);
    const before = enc(s).enemies[0]!.hp;
    const hit = act(s, throwKey(s, KID_DONNELLY, 1));
    expect(enc(hit).enemies[0]!.hp).toBe(before - 30);
    expect(enc(hit).player.energy).toBe(enc(s).player.energy);
    expect(enc(hit).piles).toEqual(enc(s).piles);
    expect(hit.run.favors).toEqual([MRS_SABO]);
    const fed = act(hit, throwKey(hit, MRS_SABO));
    expect(fed.run.hp).toBe(50);
    expect(fed.run.favors).toEqual([]);
  });

  it("can be spent on a case for three of a symbol, and is gone then too", () => {
    const s = fight(["kid_donnelly", "mrs_sabo"], { at: "pruitt_against_the_ashworth_trust" });
    const sabo = enc(s).rack!.find((r) => r.favor === MRS_SABO)!.card;
    const after = act(s, `endTurn:${sabo}`);
    const sworn = observe(noir, after).screen;
    expect(sworn.view === "encounter" && sworn.beats[0]!.steps.filter((x) => x.placed > 0).map((x) => [x.name, x.placed])).toEqual([["Swear Rosa Quill", 3]]);
    expect(after.run.favors).toEqual([KID_DONNELLY]);
    expect(enc(after).rack!.map((r) => r.favor)).toEqual([KID_DONNELLY]);
    expect(after.run.hp).toBe(60);
  });

  it("takes away whom it may, nobody else, and somebody lying down for good", () => {
    const s = fight(["mr_plumb", "lt_strand"], { at: "two_drunks_swinging_act3" });
    expect(keys(s).filter((k) => k.startsWith(throwKey(s, MR_PLUMB)))).toEqual([]);
    enc(s).enemies[1]!.hp = 20;
    expect(keys(s).filter((k) => k.startsWith(throwKey(s, MR_PLUMB)))).toEqual([throwKey(s, MR_PLUMB, 2)]);
    enc(s).enemies[1]!.hp = 1;
    const jab = keys(s).find((k) => k.startsWith("play:") && k.endsWith(":e2") && k !== throwKey(s, LT_STRAND, 2) && k !== throwKey(s, MR_PLUMB, 2))!;
    const down = act(s, jab);
    expect(enc(down).down?.map((d) => d.enemy.uid)).toEqual([2]);
    const gone = act(down, throwKey(down, MR_PLUMB, 2));
    expect(enc(gone).down).toEqual([]);
    expect(enc(gone).defeated.length).toBe(1);
  });

  it("is a fourth only when another goes, and you pick which", () => {
    const s = won(fight(["kid_donnelly", "mr_plumb", "mrs_sabo"], { pays: [{ grant: "favor", favor: LT_STRAND }] }));
    const asked = act(s, "skipCard");
    expect(keys(asked)).toEqual(["letGo:kid_donnelly", "letGo:mr_plumb", "letGo:mrs_sabo", "letGo:lt_strand"]);
    const after = act(asked, "letGo:mr_plumb");
    expect(after.run.favors).toEqual([KID_DONNELLY, MRS_SABO, LT_STRAND]);
    expect(after.screen.screen).toBe("board");
  });

  it("gets you out of a fight that then pays nothing", () => {
    const s = fight(["captain_toomey"], { pays: [{ grant: "maxHp", amount: 4 }] });
    const out = act(s, throwKey(s, "captain_toomey"));
    expect([out.screen.screen, out.run.gold, out.run.maxHp]).toEqual(["board", s.run.gold, s.run.maxHp]);
    expect(out.run.closed).toContain("stop_press");
  });
});

describe("whoever is asked owes you nothing after, however the fight goes on", () => {
  /** A fight whose people are down to one with a point of health and whose steps lack one symbol, so whatever he does ends it. */
  const last = (favor: string): GameState => {
    const s = fight([favor, "mrs_sabo"]);
    const e = enc(s);
    e.waves = [];
    e.enemies = e.enemies.slice(0, 1).map((x) => ({ ...x, hp: 1, block: 0 }));
    for (const b of e.progress.beats) for (const st of b.steps) (st as { placed: number }).placed = st.def.goals.flatMap((g) => (g.goal === "symbols" ? [g.count - 1] : []))[0] ?? 0;
    return s;
  };
  it.each(["captain_toomey", "kid_donnelly", "mr_plumb", "lt_strand", "mrs_abernathy", "jimmy_zelenko"])("%s, who ends it", (favor) => {
    const s = last(favor), key = throwKey(s, favor);
    const out = act(s, keys(s).find((k) => k === key || k.startsWith(`${key}:`))!);
    expect(out.screen.screen).not.toBe("encounter");
    expect(out.run.favors).toEqual([MRS_SABO]);
  });
});

describe("what a case can pay", () => {
  it("two picks of its cards, more health to have, and a named relic", () => {
    const s = won(fight([], { pays: [{ grant: "more", of: "picks", n: 1 }, { grant: "maxHp", amount: 4 }, { grant: "namedRelic", relic: relicId("umbrella") }] }));
    expect(s.run.maxHp).toBe(74);
    expect(s.run.relics).toContain("umbrella");
    const held = Object.keys(s.run.deck).length;
    const takes = keys(s).filter((k) => k.startsWith("takeCard:"));
    const one = act(s, takes[0]!);
    expect(keys(one).filter((k) => k.startsWith("takeCard:"))).toEqual(takes.slice(1));
    const two = act(one, takes[1]!);
    expect(Object.keys(two.run.deck).length).toBe(held + 2);
    expect(two.screen.screen).toBe("board");
  });

  it("work on the deck, done after its card, that takes no day off", () => {
    const s = won(fight([], { pays: [{ grant: "deck", does: "upgrade", n: 1 }, { grant: "deck", does: "copy", n: 1 }, { grant: "deck", does: "remove", n: 1 }] }));
    const off = s.run.offDutyLeft;
    const held = Object.keys(s.run.deck).length;
    let now = act(s, "skipCard");
    now = act(now, keys(now).find((k) => k.startsWith("upgrade:"))!);
    expect(Object.values(now.run.deck).some((c) => c.tier === 1)).toBe(true);
    now = act(now, keys(now).find((k) => k.startsWith("copyCard:"))!);
    expect(Object.keys(now.run.deck).length).toBe(held + 1);
    now = act(now, keys(now).find((k) => k.startsWith("removeCard:"))!);
    expect(Object.keys(now.run.deck).length).toBe(held);
    expect([now.screen.screen, now.run.offDutyLeft]).toEqual(["board", off]);
  });
});
