// From the Top, Crumple Zone, One of These Days and You're Doing Great, each played on a real fight: the line that is the next
// hand, the points that take the hits, the fall that makes a card better for the rest of the run, and the foe who only makes
// his weakest hit; On the Nose, whose landing keeps the next lot out where it fits the room; and High Five, by which the
// golden hand fixes the trick before it.

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState } from "../../../packages/core/src/index.ts";
import { cardTextAt, endTurnPlan, observe } from "../../../packages/core/src/index.ts";
import { game as pack } from "../content/index.ts";
import type { CardKey, FIGHTS, PartKey } from "../content/keys.ts";
import { STARTER, card, fight, part } from "../content/keys.ts";
import { lineRunOf } from "../mechanics/state.ts";
import type { LineState, LineView } from "../mechanics/types.ts";
import { LINE, LINE_EV } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, flat, inHand, lineIn, mechEvents, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";
import { testFight, withTestFoes } from "./helpers/foes.ts";

const game: Game = withTestFoes(pack);

/** Cards a test puts in her hand later on. */
const SPARE: readonly CardKey[] = ["lap_of_honour", "one_of_these_days"];
/** The cards played at somebody. */
const AIMED: readonly CardKey[] = ["stomp", "doing_great"];
type Set = { readonly fixed?: readonly CardKey[]; readonly parts?: readonly PartKey[]; readonly foe?: string; readonly hits?: number };
/** These cards in hand and energy for all of them, against a foe of 999 health who hits for 3 (`dummy`). */
const at = (keys: readonly CardKey[], { fixed = [], parts = [], foe = "dummy" }: Set = {}): GameState =>
  edit(game, plantHand(game, fightOf(game, testFight(foe), [...STARTER, ...STARTER, ...keys, ...SPARE]), keys, 20), (es) => {
    for (const c of Object.values(es.run.deck)) if (fixed.includes(c.card as string as CardKey)) Object.assign(c, { tier: 1 });
    for (const e of es.enc.enemies) Object.assign(e, { hp: 999, maxHp: 999 });
    es.run.relics = parts.map((k) => part(k));
  });
const foes = (s: GameState): readonly number[] => read(game, s).enc.enemies.map((e) => e.uid as number);
const cast = (s: GameState, k: CardKey): GameState => play(game, s, inHand(game, s, k)[0]!, AIMED.includes(k) ? foes(s)[0]! : null).state;
const all = (s: GameState, keys: readonly CardKey[]): GameState => keys.reduce(cast, s);
const played = (keys: readonly CardKey[], set?: Set): GameState => all(at(keys, set), keys);
const line = (s: GameState): LineState => lineIn(game, s);
const ride = (s: GameState) => endTurn(game, s, "ride");
const falls = (events: ReturnType<typeof ride>["events"]): number => mechEvents(events).filter((e) => e.ev === LINE_EV.wipedOut).length;
const land = (s: GameState): GameState => endTurn(game, s, `land:${foes(s)[0]!}`).state;
const hp = (s: GameState): number => read(game, s).run.hp;
const bare = (s: GameState): GameState => edit(game, s, (es) => void (es.enc.player.block = 0));
const viewed = (s: GameState) => {
  const o = observe(game, s).screen;
  if (o.view !== "encounter") throw new Error("no fight");
  return o;
};
const seen = (s: GameState): LineView => viewed(s).mech![LINE] as unknown as LineView;
const handKeys = (s: GameState): string[] => viewed(s).hand.map((c) => c.card as string);
const handText = (s: GameState, k: CardKey): string => viewed(s).hand.find((c) => c.card === card(k))!.text;
const text = (k: CardKey, tier = 0): string => cardTextAt({ game, combat: null }, game.content.cards[card(k)]!, tier);
const points = (s: GameState): number => line(s).trickPoints + line(s).plainPoints;

describe("their words", () => {
  it("say what happens in a turn", () => {
    expect((["from_the_top", "crumple_zone", "one_of_these_days", "doing_great", "on_the_nose", "high_five"] as const).map((k) => [text(k), text(k, 1)])).toMatchInlineSnapshot(`
      [
        [
          "+3 to the line. A grind. Gain 4 Block. Land: put this line on top of your draw pile.",
          "+3 to the line. A grind. Gain 4 Block. Land: put this line on top of your draw pile, each trick +3 this fight.",
        ],
        [
          "+4 to the line. A grind. Gain 4 Block. Ride: what gets past your Block comes off the line first, not off you.",
          "+4 to the line. A grind. Gain 4 Block. Ride: what gets past your Block is halved and comes off the line first.",
        ],
        [
          "+5 to the line. A spin. In the line: once a fight as you wipe out, this gets +5 for good.",
          "+5 to the line. A spin. In the line: once a fight as you wipe out, this gets +3 for good for each trick in it.",
        ],
        [
          "+4 to the line. A hand trick. In the line: the foe you pick only makes its weakest hit.",
          "+4 to the line. A hand trick. In the line: the foe you pick only makes its weakest hit, and that goes stale.",
        ],
        [
          "+7 to the line. A flip. Land: clear the room with 10 or less to spare, and whoever is next stays out.",
          "Pocket. +7 to the line. A flip. Land: clear the room with 10 or less to spare, and whoever is next stays out.",
        ],
        [
          "+2 to the line. A hand trick. Land: if it's your longest line yet, fix the trick before this for good.",
          "+2 to the line. A hand trick. Land: if it's your longest line yet, fix the two tricks before this for good.",
        ],
      ]
    `);
  });
});

describe("From the Top", () => {
  it("makes the line she lands her next hand, itself among it", () => {
    const next = land(played(["kickflip", "nine_hundred", "from_the_top", "carve"]));
    expect(handKeys(next).slice(0, 4)).toEqual(["from_the_top", "kickflip", "nine_hundred", "carve"]);
    expect(handKeys(next)).toHaveLength(5);
  });

  it("brings the cards of an earlier turn as well, each once, and none that is used up, in her hand or still in the line", () => {
    // Salad Grind Snaps, a fixed Hung Up stays in the line with the trick before it, a fixed Sticky Feet goes back to her hand.
    const s = played(["kickflip", "double_take", "salad_grind", "sticky_feet", "from_the_top", "ollie_flip", "hung_up"], { fixed: ["sticky_feet", "hung_up"] });
    const next = land(s);
    const stayed = line(next).cards.map((c) => c.key);
    expect(stayed).toEqual(["ollie_flip", "hung_up"]);
    const hand = handKeys(next);
    expect(hand.filter((k) => k === "sticky_feet" || k === "from_the_top" || k === "kickflip")).toHaveLength(3);
    expect(hand.filter((k) => k === "salad_grind" || k === "ollie_flip" || k === "hung_up")).toEqual([]);
  });

  it("fixed, makes each trick of the line three points better, for this fight and no longer", () => {
    const next = land(played(["kickflip", "ollie", "from_the_top"], { fixed: ["from_the_top"] }));
    const was = land(played(["kickflip", "ollie", "from_the_top"]));
    const [better, plain] = [plantHand(game, next, ["kickflip", "from_the_top", "ollie"]), plantHand(game, was, ["kickflip", "from_the_top", "ollie"])];
    expect([handText(better, "kickflip"), handText(better, "from_the_top"), handText(better, "ollie")].map((x) => x.split(/[ .]/)[0])).toEqual([9 + 3, 3 + 3, 6].map((n) => `+${n}`));
    expect(points(all(better, ["kickflip", "from_the_top"]))).toBe(points(all(plain, ["kickflip", "from_the_top"])) + 6);
    const won = land(edit(game, all(better, ["kickflip", "from_the_top"]), (es) => es.enc.enemies.forEach((e) => void (e.hp = 1))));
    expect(lineRunOf(won.run)?.notches ?? {}).toEqual({});
  });

  // Regression (2026-12-24, seen on the page): with a trick of the line shuffled back into the draw pile, LAND said "−?" and that their next moves were hidden.
  it("tells what the landing costs her where the line's tricks lie in the draw pile already", () => {
    const s = edit(game, played(["kickflip", "nine_hundred", "from_the_top"]), ({ enc: { piles } }) => void piles.unseen.push(...piles.discard.splice(0)));
    expect(read(game, s).enc.piles.unseen.map((uid) => read(game, s).run.deck[uid]!.card as string)).toEqual(expect.arrayContaining(["kickflip", "nine_hundred", "from_the_top"]));
    expect(endTurnPlan(game, s, `land:${foes(s)[0]!}`)!.unknown).toEqual([]);
    expect(handKeys(land(s)).slice(0, 3)).toEqual(["from_the_top", "kickflip", "nine_hundred"]);
  });

  it("comes on top after a landing in the middle of a turn, where the next draw finds it", () => {
    const s = played(["kickflip", "from_the_top", "stomp"]);
    expect(read(game, s).enc.piles.window.slice(0, 2).map((uid) => read(game, s).run.deck[uid]!.card as string)).toEqual(["from_the_top", "kickflip"]);
  });
});

describe("Crumple Zone", () => {
  it("lets their hits take her line's points and not her health, and she needs no Grip for it", () => {
    const s = bare(played(["kickflip", "crumple_zone"], { foe: "seer" }));
    const { state, events } = ride(s);
    // They close in for 2 and the foe hits for 6.
    expect([hp(s) - hp(state), points(s) - points(state), falls(events)]).toEqual([0, 8, 0]);
    expect(mechEvents(events).filter((e) => e.ev === LINE_EV.crumpled).map((e) => e.n)).toEqual([2, 6]);
    expect(line(state).cards.reduce((n, c) => n + c.points, 0)).toBe(points(state));
    expect(line(state).crumples).toBeUndefined();
    expect(seen(s).ride).toMatchObject({ takes: 0, offLine: 8, wipeOut: false });
    expect(seen(s).ride.words).toContain("Their hits take 8 points off your line.");
  });

  it("asks her Block first, and hands on to her what the line has no points for", () => {
    const s = edit(game, played(["crumple_zone"], { foe: "seer" }), (es) => void (es.enc.player.block = 3));
    const { state, events } = ride(s);
    // 2 and 6, less 3 of Block: 5 for a line of 4 points, and a fall for the one that reaches her.
    expect([hp(s) - hp(state), points(state), falls(events)]).toEqual([1 + 4, 0, 1]);
  });

  it("halves it first where it is fixed", () => {
    const s = bare(played(["kickflip", "crumple_zone"], { foe: "seer", fixed: ["crumple_zone"] }));
    expect(points(s) - points(ride(s).state)).toBe(1 + 3);
  });

  it("does so for a lap's closing in, and for nobody once she has landed", () => {
    const s = bare(played(["kickflip", "crumple_zone"], { foe: "seer" }));
    const lapped = cast(plantHand(game, s, ["lap_of_honour"], 3), "lap_of_honour");
    expect([hp(lapped), points(s) - points(lapped)]).toEqual([hp(s), 2]);
    expect(hp(lapped) - hp(land(bare(lapped)))).toBe(6);
  });

  it("does not hide from Duck! what is coming at her", () => {
    const [with_, without] = [["crumple_zone", "duck"], ["rail_burn", "duck"]].map((keys) => at(keys as CardKey[], { foe: "seer" }));
    const block = (s: GameState, first: CardKey): number => read(game, cast(bare(cast(s, first)), "duck")).enc.player.block;
    expect(block(with_!, "crumple_zone")).toBe(block(without!, "rail_burn"));
  });
});

describe("One of These Days", () => {
  const fallen = (keys: readonly CardKey[], set?: Set): GameState => ride(bare(played(keys, { foe: "seer", ...set }))).state;

  it("has five more points for good from her first fall with it in the line, and from no other of that fight", () => {
    const s = bare(played(["one_of_these_days"], { foe: "seer" })), { state: once, events } = ride(s);
    expect([falls(events), points(once), line(once).learned?.length]).toEqual([1, 10, 1]);
    expect(seen(s).ride.better).toEqual([{ uid: line(s).cards[0]!.uid, n: 5 }]);
    expect(seen(s).ride.words).toContain("One of These Days has 5 more points for good.");
    const { state: twice, events: again } = ride(bare(once));
    expect([falls(again), points(twice)]).toEqual([1, 10]);
    expect(seen(bare(once)).ride.better).toBeUndefined();
    const won = land(edit(game, twice, (es) => es.enc.enemies.forEach((e) => void (e.hp = 1))));
    expect(Object.values(lineRunOf(won.run)!.notches)).toEqual([5]);
  });

  it("fixed, has three for each trick in the line", () => {
    const s = fallen(["kickflip", "ollie", "ollie_flip", "one_of_these_days"], { fixed: ["one_of_these_days"] });
    expect(line(s).cards.find((c) => c.key === "one_of_these_days")!.points).toBe(5 + 3 * 3);
  });

  it("learns nothing from a fall it is not there for, and keeps its turn for the next", () => {
    const without = fallen(["kickflip"]);
    const s = bare(cast(plantHand(game, without, ["one_of_these_days"], 3), "one_of_these_days"));
    expect(points(ride(s).state) - points(s)).toBe(5);
  });

  it("pays each card its own, and a trick done again no more than the once", () => {
    const s = fallen(["one_of_these_days", "one_of_these_days"]);
    expect(Object.values(line(s).notches)).toEqual([5, 5]);
    expect(Object.values(line(fallen(["one_of_these_days", "double_take"])).notches)).toEqual([5]);
  });
});

describe("You're Doing Great", () => {
  /** A fight of the game's own with these cards in hand, everybody with 999 health and she with as much. */
  const fighting = (key: keyof typeof FIGHTS, keys: readonly CardKey[], fixed: readonly CardKey[] = []): GameState =>
    edit(game, plantHand(game, fightOf(game, fight(key), [...STARTER, ...STARTER, ...keys, "doing_great", "stomp"]), keys, 20), (es) => {
      for (const c of Object.values(es.run.deck)) if (fixed.includes(c.card as string as CardKey)) Object.assign(c, { tier: 1 });
      for (const e of es.enc.enemies) Object.assign(e, { hp: 999, maxHp: 999 });
      es.run.hp = 999;
    });
  const shows = (s: GameState, i = 0): string => viewed(s).enemies[i]!.intent!.text!;
  const held = (s: GameState, i = 0): boolean => viewed(s).enemies[i]!.traits?.some((t) => t.id === "weakest") === true;
  /** Her hand is these cards again. */
  const hands = (s: GameState, keys: readonly CardKey[]): GameState => plantHand(game, s, keys, 20);
  const on = (s: GameState, k: CardKey, i: number): GameState => play(game, s, inHand(game, s, k)[0]!, foes(s)[i]!).state;

  it("turns him to his weakest hit at once and holds him to it while it lies in the line, and he goes back to his own order after she lands", () => {
    const own = [0, 1, 2, 3].reduce<GameState[]>((all) => [...all, ride(all.at(-1)!).state], [fighting("a2-hunt", [])]).map((s) => shows(s));
    const blow = own.findIndex((x) => x.includes("Knife")), before = own.slice(0, blow).reduce((s) => ride(s).state, fighting("a2-hunt", []));
    expect(shows(before)).toBe(own[blow]);
    const s = cast(hands(before, ["doing_great"]), "doing_great");
    expect([shows(s), held(s)]).toEqual([own[0], true]);
    const next = ride(ride(ride(s).state).state).state;
    expect([shows(next), held(next)]).toEqual([own[0], true]);
    const after = land(next);
    expect(held(after)).toBe(false);
    expect([0, 1, 2].reduce<GameState[]>((all) => [...all, ride(all.at(-1)!).state], [after]).some((x) => shows(x).includes("Knife"))).toBe(true);
  });

  it("fixed, that hit is whole, then a half, a quarter and nothing, and whole again once she lands", () => {
    const s = cast(fighting("a1-orders", ["doing_great", "hung_up"], ["doing_great", "hung_up"]), "doing_great");
    const seenOn = (x: GameState): number => Number(/(\d+) damage/.exec(shows(x))![1]);
    const [a, b, c, d] = [0, 1, 2].reduce<GameState[]>((all) => [...all, ride(all.at(-1)!).state], [s]).map(seenOn);
    expect([b, c, d]).toEqual([Math.round(a! / 2), Math.round(a! / 4), 0]);
    const kept = land(ride(cast(s, "hung_up")).state);
    expect([held(kept), seenOn(kept)]).toEqual([true, Math.round(a! / 2)]);
  });

  it("goes to anybody who stands, and a card that lands goes to the one who holds her", () => {
    const s = cast(hands(ride(fighting("a2-boss", [])).state, ["ollie_180", "doing_great", "stomp"]), "ollie_180");
    const goes = (k: CardKey): number => observe(game, s).legal.filter((l) => l.action.t === "play" && l.action.card === inHand(game, s, k)[0]).length;
    expect([goes("doing_great"), goes("stomp")]).toEqual([foes(s).length, 1]);
  });

  it("done again it has the same foe, and nobody else is held", () => {
    const s = cast(on(fighting("a1-pilgrims", ["doing_great", "double_take"]), "doing_great", 1), "double_take");
    expect([line(s).cards.map((c) => c.key), held(s, 0), held(s, 1)]).toEqual([["doing_great", "double_take", "doing_great"], false, true]);
  });
});

describe("On the Nose", () => {
  /** The Oathless, who step in one after another, with these played and the first of them left so much less than the line lands for. */
  const room = (keys: readonly CardKey[], spare: number, fixed: readonly CardKey[] = []): GameState => {
    const s = all(edit(game, plantHand(game, fightOf(game, fight("a3-oath"), [...STARTER, ...STARTER, ...keys, "cannonball"]), keys, 20), (es) => {
      for (const c of Object.values(es.run.deck)) if (fixed.includes(c.card as string as CardKey)) Object.assign(c, { tier: 1 });
      for (const e of es.enc.enemies) Object.assign(e, { hp: 99999, maxHp: 99999, block: 0 });
    }), keys);
    const deals = seen(s).lands[0]!.landing.deals;
    return edit(game, s, (es) => void Object.assign(es.enc.enemies[0]!, { hp: deals - spare }));
  };
  const price = (s: GameState) => seen(s).lands[0]!.landing;
  const come = (s: GameState): number => read(game, s).enc.waves.filter((w) => w.came === 0).length;

  it("keeps whoever is next in out where the landing fits, and lets them in where it is one too much", () => {
    const [fits, over, short] = [room(["kickflip", "on_the_nose"], 10), room(["kickflip", "on_the_nose"], 11), room(["kickflip", "on_the_nose"], -1)] as const, lots = come(fits);
    expect(lots).toBe(3);
    expect([fits, over, short].map((s) => [price(s).door?.spare ?? null, price(s).door?.shuts ?? 0])).toEqual([[10, 1], [11, 0], [null, 0]]);
    // The one after the next steps into the empty room.
    expect([fits, over, short].map((s) => come(land(s)))).toEqual([lots - 2, lots - 1, lots]);
  });

  it("wins the fight where nobody comes after them, and the landing says so before", () => {
    const last = edit(game, room(["on_the_nose"], 0), (es) => es.enc.waves.forEach((w, i) => void (w.came = i === es.enc.waves.length - 1 ? 0 : 1)));
    expect([price(last).door?.shuts, price(last).endsFight]).toEqual([1, true]);
    expect(land(last).screen.screen).not.toBe("encounter");
  });

  it("does it once for each of them in the line, a copy too, and never for a landing on everybody", () => {
    expect(come(land(room(["on_the_nose", "double_take"], 3)))).toBe(0);
    const s = plantHand(game, room(["on_the_nose"], 0), ["cannonball"], 20);
    expect(come(cast(s, "cannonball"))).toBe(come(s) - 1);
  });
});

describe("High Five", () => {
  const FIVE = ["kickflip", "salad_grind", "five_o", "nose_grab", "smith", "high_five"] as const;
  const uid = (s: GameState, k: CardKey): number => Object.values(read(game, s).run.deck).find((c) => c.card === card(k))!.uid as number;
  /** The cards that wait after the fight to be Fixed, each alone. */
  const offered = (s: GameState): readonly number[] => read(game, s).enc.bonusRewards.flatMap((g) => (g.grant === "deck" && g.does === "upgrade" ? (g.of as readonly number[]) : []));
  const uids = (s: GameState, keys: readonly CardKey[]): number[] => keys.map((k) => uid(s, k));

  it("has the golden hand fix the trick before it, better the two before it, and nothing where no hand comes", () => {
    const s = played(FIVE), better = played(FIVE, { fixed: ["high_five"] }), short = played(FIVE.slice(2));
    expect(offered(land(s))).toEqual(uids(s, ["smith"]));
    expect(offered(land(better))).toEqual(uids(better, ["smith", "nose_grab"]));
    expect([short.screen.screen, offered(land(short))]).toEqual(["encounter", []]);
    // The landing says it before, and for as long as it is so the page can light them.
    expect(seen(better).lands[0]!.fixes).toEqual({ of: uids(better, ["smith", "nose_grab"]), says: "Smith and Nose Grab are Fixed for good." });
    expect([seen(short).lands[0]!.fixes, seen(s).lands[0]!.words.includes("Smith is Fixed for good.")]).toEqual([undefined, true]);
    // And what it did is told as it does it, after the hand has come.
    const told = (x: GameState): string[] => flat(endTurn(game, x, `land:${foes(x)[0]!}`).events).flatMap((e) => (e.e === "gold" ? [`${e.delta}`] : e.e === "mech" && (e.ev === LINE_EV.hand || e.ev === LINE_EV.fixed) ? [e.told ?? ""] : []));
    expect([told(better), told(short)]).toEqual([["A golden hand comes down: a fist bump.", "20", "Smith and Nose Grab are Fixed for good."], []]);
  });

  it("does it where the landing wins the fight, on a page after it", () => {
    const s = edit(game, played(FIVE), (es) => void es.enc.enemies.forEach((e) => Object.assign(e, { hp: 1 }))), won = land(s);
    expect(won.screen.screen).toBe("reward");
    expect(JSON.stringify(won.screen)).toContain(`"choice":"deck","does":"upgrade","n":1,"of":[${uid(s, "smith")}]`);
  });

  it("gives a trick that is Fixed 4 more points for good", () => {
    const s = played(FIVE, { fixed: ["smith"] }), after = land(s);
    expect([offered(after), line(after).notches[uid(s, "smith")]]).toEqual([[], 4]);
    expect(seen(s).lands[0]!.fixes!.says).toBe("Smith+ has 4 more points for good.");
    // And one whose Fix of this fight waits for its end, which it said was Fixed once more.
    const waits = edit(game, played(FIVE), (es) => void es.enc.bonusRewards.push({ grant: "deck", does: "upgrade", n: 1, of: [uid(s, "smith") as CardUid] })), then = land(waits);
    expect([seen(waits).lands[0]!.fixes!.says, offered(then).length, line(then).notches[uid(s, "smith")]]).toEqual(["Smith has 4 more points for good.", 1, 4]);
  });

  // Regression (dealt, 2026-12-25): whoever her landing lets in hits her before the hand comes down, and for each hit Stunt Double did High Five
  // again: the landing said "Caveman is Fixed for good", and gave it 8 more points besides.
  it("says all of it where Stunt Double does it again for those who come up", () => {
    const hand: readonly CardKey[] = ["stunt_double", ...FIVE], set = plantHand(game, fightOf(game, fight("a2-first-swarm"), [...STARTER, ...hand], { act: 2 }), hand, 20);
    const s = edit(game, hand.reduce((x, k) => play(game, x, inHand(game, x, k)[0]!).state, set), (es) => void es.enc.enemies.forEach((e) => Object.assign(e, { hp: 1 })));
    const says = seen(s).lands[0]!.fixes!.says, after = land(s), more = line(after).notches[uid(s, "smith")]!;
    expect([offered(after), more > 0]).toEqual([[uid(s, "smith")], true]);
    expect(says).toBe(`Smith is Fixed for good, and Smith has ${more} more points for good.`);
  });

  it("says in her hand how many tricks the next hand asks for", () => {
    const s = at(["high_five"]);
    expect(handText(s, "high_five")).toContain("if it's your longest line yet (5 tricks), fix");
    expect(handText(edit(game, s, (es) => void (lineIn(game, es.state).longest = 8)), "high_five")).toContain("(9 tricks)");
  });
});
