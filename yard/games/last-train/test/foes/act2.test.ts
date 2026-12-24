// The foes and fights of Act 2, the Steerworks: every foe's numbers written out for each difficulty (Regular's are 15% less
// health and 10% less on each hit, the boss and its models have a share of their own), so a number that drifts in content/foes/act2.ts fails here by name; what each move does
// to a whole train, one short, one alight and none; what a fight sets a foe up with; and, for each fight, the question it
// asks: the same deck and seeds, played by one plan that answers it and one that does not.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, step } from "../../../../packages/core/src/index.ts";
import { ACT2_FOES } from "../../content/foes/act2.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FightKey, FoeKey } from "../../content/keys.ts";
import { FIGHTS, FIGHT_KEYS, card, fight, foe } from "../../content/keys.ts";
import { payloadOf } from "../../mechanics/train/payload.ts";
import type { Lever } from "../../mechanics/types.ts";
import { at } from "../../mechanics/types.ts";
import { fightStart, kindOf, trainOf } from "../../players/record.ts";
import { encOf } from "../helpers/ahead.ts";
import type { OnEach } from "../helpers/foe-work.ts";
import { braces, does, landsAsShown, same } from "../helpers/foe-work.ts";
import { foeData, foeOf, opened, opens, shown, theFoes, turnOn } from "../helpers/pack.ts";

const ACT2 = FIGHT_KEYS.filter((k) => FIGHTS[k].act === 2);

describe("Act 2's foes", () => {
  theFoes(ACT2_FOES, {
    model_one: { at: "alongside", hard: ["104", "hit 11, +3"], regular: ["88", "hit 10, +3"] },
    rail_gang: { at: "ahead", hard: ["122", "drag 1, hit 11", "hit 17, +2"], regular: ["104", "drag 1, hit 10", "hit 15, +2"] },
    committee_man: { at: "alongside", hard: ["62", "car:front 9, +1", "hit 11, +1"], regular: ["53", "car:front 8, +1", "hit 10, +1"] },
    chair: { at: "alongside", hard: ["62", "hit 11, +1", "car:third 11, +1"], regular: ["53", "hit 10, +1", "car:third 10, +1"] },
    wire_stringer: { at: "ahead", hard: ["66", "call 10, hit 7, +1", "hit 9, +2"], regular: ["56", "call 9, hit 6, +1", "hit 8, +2"] },
    fence: { at: "ahead", hard: ["24", "block 4"], regular: ["20", "block 4"] },
    repo_man: { at: "aboard", hard: ["78", "board:third, +1", "again", "car:mine 17, +1", "hit 15, +1"], regular: ["66", "board:third, +1", "again", "car:mine 15, +1", "hit 14, +1"] },
    bailiff: { at: "alongside", hard: ["54", "hit 12, rob 8, +1", "hit 15, +1"], regular: ["46", "hit 11, rob 8, +1", "hit 14, +1"] },
    slag_ladle: { at: "ahead", hard: ["60", "light:hardest, hit 8", "hit 15, +1", "light:front, hit 10"], regular: ["51", "light:hardest, hit 7", "hit 14, +1", "light:front, hit 9"] },
    tuba: { at: "aboard", hard: ["92", "board:rear, hit 8", "again", "hit 17, +1", "car:mine 13, +1"], regular: ["78", "board:rear, hit 7", "again", "hit 15, +1", "car:mine 12, +1"] },
    drum: { at: "aboard", hard: ["40", "board:front", "again", "every foe +3, with no press, block 5", "hit 9"], regular: ["34", "board:front", "again", "every foe +3, with no press, block 5", "hit 8"] },
    cold_front: { at: "alongside", hard: ["112", "halve, freeze:newest, hit 12, +1", "hit 18, +2", "block 8, hit 12, +1"], regular: ["95", "halve, freeze:newest, hit 11, +1", "hit 16, +2", "block 8, hit 11, +1"] },
    model_two: { at: "alongside", hard: ["184", "block 10, hit 17, +2", "car:front+through 28, +1", "hit 20, +1"], regular: ["156", "block 10, hit 15, +2", "car:front+through 25, +1", "hit 18, +1"] },
    auditor: { at: "aboard", hard: ["158", "board:third, hit 15", "again", "bill 3, +1", "block 8, hit 18, +2", "bill 5, +1"], regular: ["134", "board:third, hit 14", "again", "bill 3, +1", "block 8, hit 16, +2", "bill 5, +1"] },
    turntable: { at: "ahead", hard: ["180", "hit 21, +1", "turn, hit 18, +1", "drag 2, hit 15, block 10"], regular: ["153", "hit 19, +1", "turn, hit 16, +1", "drag 2, hit 14, block 10"] },
    company_town: { at: "alongside", hard: ["560", "town 13"], regular: ["490", "town 11"] },
    bessemer: { at: "alongside", hard: ["500", "hit 12, ash 4, +1", "hit 6x2, +1", "hit 16, +1"], regular: ["438", "hit 10, ash 4, +1", "hit 5x2, +1", "hit 14, +1"] },
    copy_works: { at: "alongside", hard: ["420", "hit 20, cast, +1", "copies 14, +1"], regular: ["368", "hit 17, cast, +1", "copies 12, +1"] },
    town_model: { at: "ahead", hard: ["40", "hit 11, +2", "car:rear 11, +2"], regular: ["35", "hit 9, +2", "car:rear 9, +2"] },
    company_house: { at: "ahead", hard: ["50", "crash"], regular: ["44", "crash"] },
  });

  it("starts the two on the committee on different carriages, and one Ladle on the best carriage and the other on the front one", () => {
    expect(opens("a2_committee")).toEqual(["Move to Strike", "Call to Order"]);
    expect(opens("a2_slag")).toEqual(["Pour on the Best", "Pour on the Front"]);
  });

  it("has the Repossessor and the band aboard before they do anything else", () => {
    expect([opens("a2_repo"), opens("a2_band"), opens("a2_sums")]).toEqual([["Pass the Bag", "Serve Papers"], ["Take the Back Seat", "Take the Front Seat"], ["Open the Books"]]);
  });

  it("builds the Company Town's models at the difficulty's health, each bigger than the last, and they stand in the train's way", () => {
    const models = (difficulty: Difficulty): number[] => shown(turnOn(turnOn(opened("a2_town", difficulty)))).map((x) => x[0]).slice(1);
    expect([models("hard"), models("regular")]).toEqual([[40, 45], [35, 39]]);
    expect([foeData("town_model").inWay, foeData("company_town").inWay]).toEqual([true, undefined]);
  });

  // Regression: how much harder each model hits was in the Town's data, and the word that builds one never read it.
  it("builds each of the Town's models to hit 3 harder than the one before, and pays each one's health out of its own", () => {
    const one = turnOn(opened("a2_town", "hard"));
    const two = turnOn(one);
    const grit = (s: GameState): readonly (number | undefined)[] => encOf(s)!.enemies.map((e) => e.statuses.grit as number | undefined);
    expect([grit(one)[1], grit(two)[2]]).toEqual([0, 3]);
    expect([shown(one)[0]![0], shown(two)[0]![0]]).toEqual([560 - 40, 560 - 40 - 45]);
  });
});

// ---- what a move says and does -------------------------------------------------------------------------------------------

describe("what Act 2's foes say, they do", () => {
  it.each(ACT2)("%s: every number its foes show lands, on a train that is whole, short, burning or not there, on each difficulty", (k) => {
    // A bill counts the carriages still there when he sends it, so fires that burn two up first make it less; the Town pays for its models as it moves.
    for (const difficulty of ["hard", "regular"] as const) landsAsShown(braces(k, difficulty), 5, (f, train) => f === "company_town" || (f === "auditor" && train === "burning"));
  });

  // By the foe's place on the board and the turn. The Town shells the back carriage before its model goes for it, so the model's hit finds none there.
  it("goes for the carriage a move names, the next one there when that has burned up, and Daisy when there is none", () => {
    const rows: readonly (readonly [FightKey, number, number, OnEach])[] = [
      ["a2_committee", 0, 1, { whole: "9 on 1", short: "9 on 2", burning: "9 on 2", none: "9" }],
      ["a2_committee", 1, 2, { whole: "12 on 3", short: "12 on 2", burning: "12 on 4", none: "12" }],
      ["a2_repo", 1, 1, { whole: "climbs onto 3", short: "climbs onto 2", burning: "climbs onto 4", none: "" }],
      ["a2_repo", 1, 2, { whole: "18 on 3", short: "18 on 2", burning: "18 on 4", none: "18" }],
      ["a2_repo", 0, 1, same("8 money, 12")],
      ["a2_slag", 0, 1, { whole: "lights 1, 8", short: "lights 2, 8", burning: "lights 2, 8", none: "8" }],
      ["a2_slag", 0, 3, { whole: "lights 1, 11", short: "lights 2, 11", burning: "lights 2, 11", none: "11" }],
      ["a2_band", 0, 1, { whole: "climbs onto 5, 8", short: "climbs onto 2, 8", burning: "climbs onto 4, 8", none: "8" }],
      ["a2_band", 0, 3, { whole: "17 on 5", short: "17 on 2", burning: "17 on 4", none: "17" }],
      ["a2_band", 1, 1, { whole: "climbs onto 1", short: "", burning: "climbs onto 2", none: "" }],
      ["a2_cold", 0, 1, { whole: "freezes 5, 3 Heat gone, 12", short: "freezes 2, 3 Heat gone, 12", burning: "freezes 4, 3 Heat gone, 12", none: "3 Heat gone, 12" }],
      ["a2_second", 0, 2, { whole: "30 on 1, 2, 3", short: "30 on 2", burning: "30 on 2, 3, 4", none: "30" }],
      ["a2_sums", 0, 1, { whole: "climbs onto 3, 15", short: "climbs onto 2, 15", burning: "climbs onto 4, 15", none: "15" }],
      ["a2_sums", 0, 2, { whole: "15", short: "3", burning: "9", none: "" }],
      ["a2_sums", 0, 4, { whole: "28", short: "8", burning: "18", none: "" }],
      ["a2_table", 0, 2, same("turns the train, 19")],
      ["a2_town", 0, 1, { whole: "builds, 13, 13 on 5", short: "builds, 13, 13 on 2", burning: "builds, 13, 13 on 4", none: "builds, 13, 13" }],
      ["a2_town", 0, 3, { whole: "13, 13 on 5", short: "13, 13 on 2", burning: "13, 13 on 4", none: "13, 13" }],
      ["a2_town", 1, 3, same("13")],
      ["a2_furnace", 0, 2, same("11, 11")],
      ["a2_furnace", 0, 5, same("bursts for 80")],
      ["a2_copies", 0, 1, { whole: "casts 5, 20", short: "casts 1, 20", burning: "casts 3, 20", none: "20" }],
      ["a2_copies", 0, 2, same("15")],
    ];
    for (const [k, n, turn, want] of rows) expect([k, n, turn, does(braces(k, "hard"), n, turn)]).toEqual([k, n, turn, want]);
  });
});

// ---- the question each fight asks ------------------------------------------------------------------------------------------

/** What a plan does with a turn: the cards it plays in order, each at the foe named, while more than `keep` energy is left; the cards it lays, on the flatcar named or the first free one; the lever. What it can't do it skips. */
type Turn = { readonly play?: readonly (CardKey | readonly [CardKey, FoeKey])[]; readonly lay?: readonly (CardKey | readonly [CardKey, number])[]; readonly lever?: Lever; readonly keep?: number };
type Plan = (turn: number, s: GameState) => Turn;
const many = (c: CardKey, n: number): CardKey[] => Array.from({ length: n }, () => c);

/** A fight on Hard played by a plan with cards of this tier, with 900 health so that none ends early: the health it cost, the turns, and the money kept of 100. */
function played(k: FightKey, deck: readonly CardKey[], plan: Plan, seed: number, tier: number): { readonly lost: number; readonly turns: number; readonly money: number } {
  let s = fightStart(game, { caseId: fight(k), deck: deck.map((c) => ({ card: card(c), tier })), hp: 900, maxHp: 900, flatcars: 5, seed, difficulty: "hard" });
  s = { ...s, run: { ...s.run, gold: 100 } };
  const go = (key: string): boolean => {
    const l = legalAction(game, s, key);
    const r = l === null ? null : step(game, s, l.action, { events: false });
    if (r === null || !r.ok) return false;
    s = r.state;
    return true;
  };
  let money = 100;
  let turns = 0;
  for (; encOf(s) !== null && turns < 30; turns++) {
    money = s.run.gold;
    const t = plan(turns + 1, s);
    const held = (c: CardKey, not: readonly number[] = []): number | undefined => encOf(s)?.piles.hand.map((h) => h.uid as number).find((u) => kindOf(s.run, u) === c && !not.includes(u));
    for (const p of t.play ?? []) {
      const [c, aim] = typeof p === "string" ? [p, null] : p;
      const uid = held(c);
      const enc = encOf(s);
      if (uid === undefined || enc === null || enc.player.energy <= (t.keep ?? 0)) continue;
      const up = enc.enemies.filter((e) => e.hp > 0);
      const foeAt = up.find((e) => aim !== null && e.enemy === foe(aim)) ?? up[0]!;
      if (!go(`play:${uid}`)) go(`play:${uid}:e${foeAt.uid}`);
    }
    if (encOf(s) === null) break;
    const { cars } = trainOf(s)!;
    let lays: { card: number; flatcar: number }[] = [];
    for (const l of t.lay ?? []) {
      const [c, where] = typeof l === "string" ? [l, null] : l;
      const free = [1, 2, 3, 4, 5].filter((f) => cars[at(f)] === undefined && !lays.some((x) => x.flatcar === f));
      const uid = held(c, lays.map((x) => x.card));
      const flatcar = where === null ? free[0] : free.find((f) => f === where);
      if (uid === undefined || flatcar === undefined) continue;
      const more = [...lays, { card: uid, flatcar }];
      if (legalAction(game, s, `endTurn:${payloadOf({ lays: more, lever: "end" })}`) !== null) lays = more;
    }
    if (!go(`endTurn:${payloadOf({ lays, lever: t.lever ?? "end" })}`) && !go(`endTurn:${payloadOf({ lays, lever: "end" })}`)) throw new Error(`${k}: the turn did not end`);
  }
  return { lost: 900 - s.run.hp, turns, money };
}

/** Forty shuffles, the same for every plan: one hand that suits the other plan proves nothing. */
const SHUFFLES = Array.from({ length: 40 }, (_, i) => i + 1);
type Seat = readonly [readonly CardKey[], Plan];
const costs = (k: FightKey, [deck, plan]: Seat, tier: number): number => SHUFFLES.reduce((n, seed) => n + played(k, deck, plan, seed, tier).lost, 0) / SHUFFLES.length;
/** One plan costs at least a twentieth less health than another over the same shuffles. `tier` 1: with every card upgraded, where the plain ones would not see the fight out. */
function beats(k: FightKey, good: Seat, bad: Seat, tier: 0 | 1 = 0): void {
  const [is, other] = [costs(k, good, tier), costs(k, bad, tier)];
  expect(is, `${k}: ${is} health against ${other}`).toBeLessThan(other * 0.95);
}

const HIT = many("headbutt", 6);
const GUARD = many("brace", 6);

describe("each fight of Act 2 asks its own question, and a plan that answers it pays less for it", () => {
  it("Model One: when do you stop building the train and hit it?", () => {
    const deck: CardKey[] = [...many("headbutt", 5), ...many("brace", 4), "coal_shovel", "coal_shovel", "steam_hammer", "steam_hammer", "rivet_gun"];
    const build = { lay: ["steam_hammer", "coal_shovel", "rivet_gun", "steam_hammer", "coal_shovel", "headbutt"] } as const;
    const hits: Turn = { play: [...HIT, "rivet_gun"], lay: ["steam_hammer", "coal_shovel"], lever: "highball", keep: 2 };
    beats("a2_model", [deck, (t) => (t <= 2 ? build : hits)], [deck, () => ({ play: GUARD, lay: [...build.lay, "headbutt", "headbutt", "brace"], keep: 2 })]);
    beats("a2_model", [deck, (t) => (t <= 2 ? build : hits)], [deck, () => ({ play: [...HIT, "rivet_gun", ...GUARD] })]);
  });

  it("The Rail Gang: is this the turn for the Highball? Its Drag stays until you pull one, and stops a carriage each time", () => {
    const deck: CardKey[] = [...many("headbutt", 5), ...many("brace", 3), "coal_shovel", "coal_shovel", "steam_hammer", "steam_hammer", "rivet_gun"];
    const plan = (pulls: (turn: number) => boolean): Plan => (t) => ({ lay: ["coal_shovel", "steam_hammer", "rivet_gun", "steam_hammer", "coal_shovel", "headbutt"], play: HIT, keep: t === 1 ? 3 : 2, lever: pulls(t) ? "highball" : "end" });
    beats("a2_gang", [deck, plan((t) => t % 2 === 0)], [deck, plan(() => false)]);
  });

  it("The Committee: where do you stand the good ones? Not on the front carriage or the third", () => {
    const deck: CardKey[] = [...many("headbutt", 5), ...many("brace", 5), "coal_shovel", "coal_shovel", ...many("steam_hammer", 4)];
    const stand = ([a, b, c]: readonly number[], braces: readonly number[]): Plan => () => ({ play: [...HIT, "brace"], keep: 2, lay: [["steam_hammer", a!], ["steam_hammer", b!], ["coal_shovel", c!], ["coal_shovel", a!], ...braces.map((f) => ["brace", f] as const)] });
    beats("a2_committee", [deck, stand([4, 5, 2], [1, 3])], [deck, stand([1, 3, 2], [4, 5])], 1);
  });

  it("Wire-Stringer: one big hit gets through the Fence for 2 health, and small ones pay 2 each; by hand you go past it", () => {
    const at = (c: CardKey, who: FoeKey): (readonly [CardKey, FoeKey])[] => many(c, 6).map((x) => [x, who] as const);
    const rest: CardKey[] = [...many("headbutt", 5), ...many("brace", 5)];
    const plan = (...lay: CardKey[]): Plan => (t) => ({ play: [...at("headbutt", "wire_stringer"), ...GUARD], lay: t <= 4 ? lay : [], keep: 1 });
    beats("a2_wire", [[...rest, "steam_hammer", "steam_hammer", "coal_shovel", "coal_shovel"], plan("coal_shovel", "steam_hammer")], [[...rest, "buckshot", "buckshot", "rivet_gun", "rivet_gun"], plan("buckshot", "rivet_gun")]);
    const guns: CardKey[] = [...many("headbutt", 4), ...many("brace", 3), "buckshot", "buckshot", "steam_hammer", "steam_hammer", "coal_shovel", "coal_shovel"];
    const aimed = (who: FoeKey): Plan => (t) => ({ play: [...at("buckshot", who), ...at("headbutt", who), ...GUARD], lay: t <= 3 ? ["coal_shovel", "steam_hammer"] : [], keep: 1 });
    beats("a2_wire", [guns, aimed("wire_stringer")], [guns, aimed("fence")]);
  });

  it("Repossession: what is your Block for this turn? On the turns the Bailiff has his bag out, your money", () => {
    const deck: CardKey[] = [...many("headbutt", 6), ...many("brace", 5), "steam_hammer", "coal_shovel", "steam_hammer"];
    const guard = (odd: number): Plan => (t) => ({ play: t % 2 === odd ? [...GUARD, ...HIT] : HIT, lay: ["coal_shovel", "steam_hammer"], keep: 1 });
    const kept = (plan: Plan): number => SHUFFLES.reduce((n, seed) => n + played("a2_repo", deck, plan, seed, 1).money, 0) / SHUFFLES.length;
    expect(kept(guard(1))).toBeGreaterThan(kept(guard(0)) + 4);
  });

  it("The Slag Run: what do you do with the last of a burning carriage? Highball while it does its work twice", () => {
    const deck: CardKey[] = [...many("headbutt", 5), ...many("brace", 4), "steam_hammer", "coal_shovel", "steam_hammer", "coal_shovel", "kerosene"];
    const pull = (burning: boolean): Plan => (_t, s) => ({ play: HIT, lay: ["coal_shovel", "steam_hammer"], keep: 2, lever: Object.keys(trainOf(s)!.alight).length > 0 === burning ? "highball" : "end" });
    beats("a2_slag", [deck, pull(true)], [deck, pull(false)]);
  });

  it("The Company Band: which one first? The Drum, which has less health and makes both hit harder", () => {
    const deck: CardKey[] = [...many("headbutt", 6), ...many("brace", 4), "steam_hammer", "coal_shovel", "steam_hammer"];
    const first = (who: FoeKey): Plan => () => ({ play: [...HIT.map((c) => [c, who] as const), ...GUARD], lay: ["coal_shovel", "steam_hammer"], keep: 1 });
    beats("a2_band", [deck, first("drum")], [deck, first("tuba")]);
  });

  it("The Ice Car: what do you spend before it halves your Heat?", () => {
    const deck: CardKey[] = [...many("headbutt", 4), ...many("brace", 4), ...many("coal_shovel", 3), "steam_hammer", "steam_hammer", "firebox_blast", "firebox_blast"];
    const spends = (turn: number): Plan => (t) => ({ play: t % 3 === turn ? ["firebox_blast", "firebox_blast", ...HIT] : [...HIT, ...GUARD], lay: ["coal_shovel", "steam_hammer"], keep: 1 });
    beats("a2_cold", [deck, spends(1)], [deck, spends(2)]);
  });

  it("Model Two: what stands at the front of your train as it rolls out? Braces, not Hammers", () => {
    const deck: CardKey[] = [...HIT, ...GUARD, "steam_hammer", "steam_hammer", "coal_shovel", "coal_shovel"];
    const stand = (...lay: (readonly [CardKey, number])[]): Plan => (t) => ({ play: t % 3 === 2 ? [...GUARD, ...HIT] : HIT, lay, keep: 2 });
    beats("a2_second", [deck, stand(["steam_hammer", 3], ["coal_shovel", 4], ["steam_hammer", 5], ["brace", 1], ["brace", 2], ["coal_shovel", 3])], [deck, stand(["steam_hammer", 1], ["coal_shovel", 2], ["steam_hammer", 3], ["brace", 4], ["brace", 5], ["coal_shovel", 1])]);
  });

  it("The Auditor: how long a train can you pay for? One that hits 2 costs more on his bills than it brings", () => {
    const deck: CardKey[] = [...HIT, ...GUARD, "steam_hammer", "steam_hammer", "coal_shovel", "coal_shovel", "firebox_blast", "firebox_blast"];
    const train = (...more: CardKey[]): Plan => (t) => ({ play: t % 3 === 2 ? [...GUARD, ...HIT] : [...HIT, ...GUARD], lay: ["steam_hammer", "coal_shovel", "steam_hammer", ...more], keep: 2 });
    beats("a2_sums", [deck, train()], [deck, train("headbutt", "headbutt", "headbutt")], 1);
  });

  it("The Turntable: does your train work both ways round? One with a carriage to repeat on each side of the Double Shift does", () => {
    const deck: CardKey[] = [...HIT, "brace", "brace", "steam_hammer", "steam_hammer", "coal_shovel", "coal_shovel", "double_shift"];
    const stand = (...lay: (readonly [CardKey, number])[]): Plan => (t) => ({ play: [...HIT, ...GUARD], lay: [...lay, ["coal_shovel", 1], ["coal_shovel", 5]], keep: t <= 3 ? 3 : 1 });
    beats("a2_table", [deck, stand(["steam_hammer", 2], ["double_shift", 3], ["steam_hammer", 4])], [deck, stand(["steam_hammer", 2], ["steam_hammer", 3], ["double_shift", 4])]);
  });

  it("The Company Town: what stands at the back of your train? It shells that carriage every turn: a Brace, not a Hammer", () => {
    const deck: CardKey[] = [...many("headbutt", 5), ...many("brace", 5), "scalding_jet", "coal_shovel", "coal_shovel", "steam_hammer", "steam_hammer"];
    const stand = (...lay: (readonly [CardKey, number])[]): Plan => () => ({ play: ["scalding_jet", ...HIT, ...GUARD], lay, lever: "highball", keep: 2 });
    beats("a2_town", [deck, stand(["brace", 5], ["steam_hammer", 2], ["coal_shovel", 1], ["steam_hammer", 4], ["coal_shovel", 3])], [deck, stand(["steam_hammer", 5], ["coal_shovel", 4], ["steam_hammer", 3], ["coal_shovel", 2], ["brace", 1])], 1);
  });
});
