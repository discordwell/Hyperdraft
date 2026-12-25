// From the Top, Crumple Zone, One of These Days and You're Doing Great, each played on a real fight: the line that is the next
// hand, the one ride no hit of reaches her, the fall that makes a card better for the rest of the run, and the foe who only makes
// his weakest hit; On the Nose, whose landing keeps the next lot out of a room it wouldn't clear without the card; and High
// Five, which fixes the trick before it and is gone.

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState } from "../../../packages/core/src/index.ts";
import { endTurnPlan, observe } from "../../../packages/core/src/index.ts";
import { game as pack } from "../content/index.ts";
import type { CardKey, FIGHTS, PartKey } from "../content/keys.ts";
import { STARTER, card, fight, part } from "../content/keys.ts";
import { lineOffersCard } from "../mechanics/line/data.ts";
import { lineRunOf } from "../mechanics/state.ts";
import type { LineState, LineView } from "../mechanics/types.ts";
import { LINE, LINE_EV } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, inHand, lineIn, mechEvents, play, read } from "./helpers/fight.ts";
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
const points = (s: GameState): number => line(s).trickPoints + line(s).plainPoints;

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

  // Regression (2026-12-25, somebody new to it): LAND said nothing of where the cards go, and out of Velvet none of them came back.
  it("is told by LAND before she lands: that the line goes back on top, and at Velvet and the Receiver that it is kept", () => {
    const keys = ["kickflip", "from_the_top"] as const, plain = played(keys);
    expect([seen(plain).lands[0]!.pile, handKeys(land(plain)).slice(0, 2)]).toEqual([expect.stringContaining("back on top"), ["from_the_top", "kickflip"]]);
    const last = edit(game, plantHand(game, fightOf(game, fight("a4-park"), [...STARTER, ...STARTER, ...keys]), keys, 20), (es) => es.enc.enemies.forEach((e) => void Object.assign(e, { hp: 1, block: 0 }))), hers = all(last, keys);
    expect(seen(hers).lands[0]).toMatchObject({ brings: true, pile: expect.stringContaining("none goes back") });
    expect(handKeys(land(hers)).filter((k) => (keys as readonly string[]).includes(k))).toEqual([]);
    expect(seen(played(["kickflip"])).lands[0]!.pile).toBeUndefined();
  });

  it("comes on top after a landing in the middle of a turn, where the next draw finds it", () => {
    const s = played(["kickflip", "from_the_top", "stomp"]);
    expect(read(game, s).enc.piles.window.slice(0, 2).map((uid) => read(game, s).run.deck[uid]!.card as string)).toEqual(["from_the_top", "kickflip"]);
  });
});

describe("Crumple Zone", () => {
  // Regression (2026-12-25): it lay in the line for as long as she rode, so beside Slow Grind and Let It Ride riding on was all there was to do.
  it("keeps every hit of one ride off her, the last of the line's points gone or not, and of the ride after that none", () => {
    for (const keys of [["crumple_zone"], ["kickflip", "slow_grind", "let_it_ride", "crumple_zone"]] as const) {
      const s = bare(played(keys, { foe: "seer" })), { state: once, events } = ride(s);
      expect([hp(once), falls(events), seen(s).ride.takes, line(once).cards.some((c) => c.key === "crumple_zone")]).toEqual([hp(s), 0, 0, false]);
      expect(seen(s).ride.onLine).toContain("Crumple Zone leaves");
      expect(hp(ride(bare(once)).state)).toBeLessThan(hp(once));
    }
  });

  it("is used up by a lap's closing in, and guards nobody who has landed", () => {
    const s = bare(played(["kickflip", "crumple_zone"], { foe: "seer" }));
    const lapped = cast(plantHand(game, s, ["lap_of_honour"], 3), "lap_of_honour");
    expect([hp(lapped), line(lapped).cards.some((c) => c.key === "crumple_zone")]).toEqual([hp(s), false]);
    expect(hp(land(s))).toBeLessThan(hp(s));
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

  it("keeps whoever is next in out of a room that wouldn't clear without it, and LAND says who comes", () => {
    const most = seen(room(["kickflip", "on_the_nose"], 0)).lands[0]!.landing.deals - seen(room(["kickflip"], 0)).lands[0]!.landing.deals;
    const [needed, anyway, short] = [room(["kickflip", "on_the_nose"], most - 1), room(["kickflip", "on_the_nose"], most), room(["kickflip", "on_the_nose"], -1)] as const, lots = come(needed);
    expect([needed, anyway, short].map((s) => price(s).door?.shuts)).toEqual([1, 0, undefined]);
    // The one after the next steps into the empty room.
    expect([needed, anyway, short].map((s) => come(land(s)))).toEqual([lots - 2, lots - 1, lots]);
    for (const s of [needed, anyway]) expect(seen(s).lands[0]!.words).toContain(price(s).door!.says);
  });

  // Regression (2026-12-25): it was offered all through Act 1, whose rooms hold one lot each.
  it("is offered in no act whose fights bring nobody in after the first", () => {
    const run = read(game, at([])).run, offered = (act: number): boolean => lineOffersCard(game, { ...run, act } as typeof run, card("on_the_nose"));
    expect([1, 2, 3].map(offered)).toEqual([false, true, true]);
  });

  it("wins the fight where nobody comes after them, and the landing says so before", () => {
    const last = edit(game, room(["on_the_nose"], 0), (es) => es.enc.waves.forEach((w, i) => void (w.came = i === es.enc.waves.length - 1 ? 0 : 1)));
    expect([price(last).door?.shuts, price(last).endsFight]).toEqual([1, true]);
    expect(land(last).screen.screen).not.toBe("encounter");
  });

  it("does it once for each of them in the line, a copy too, and for a landing on everybody", () => {
    expect(come(land(room(["on_the_nose", "double_take"], 3)))).toBe(0);
    const s = plantHand(game, room(["on_the_nose"], 0), ["cannonball"], 20);
    expect(come(cast(s, "cannonball"))).toBe(come(s) - 2);
  });
});

describe("High Five", () => {
  const uids = (s: GameState, keys: readonly CardKey[]): number[] => keys.map((k) => Object.values(read(game, s).run.deck).find((c) => c.card === card(k))!.uid as number);
  const tiers = (s: GameState, of: readonly number[]): number[] => of.map((uid) => read(game, s).run.deck[uid as CardUid]!.tier);
  const has = (s: GameState): boolean => Object.values(read(game, s).run.deck).some((c) => c.card === card("high_five") && c.lifetime === "run");

  // The owner's rule (2026-12-25): a card gives nobody who plays well a reason to hold a trick back or wait a turn. It used to ask for the longest line yet.
  it("fixes the trick before it there and then, however short or late the line, and leaves the deck with it", () => {
    const short = played(["smith", "high_five"]), long = played(["kickflip", "salad_grind", "five_o", "nose_grab", "smith", "high_five"]);
    const late = edit(game, short, (es) => void Object.assign(lineIn(game, es.state), { longest: 9, closing: 3 }));
    for (const s of [short, long, late]) {
      const of = uids(s, ["smith"]), next = land(s);
      expect(seen(s).lands[0]!.fixes?.of).toEqual(of);
      expect([tiers(s, of), tiers(next, of), has(next)]).toEqual([[0], [1], false]);
      expect(handText(plantHand(game, next, ["smith"]), "smith")).toContain("Two grinds and a spin.");
    }
  });

  it("stays in the deck where no trick is before it", () => {
    const s = played(["high_five"]);
    expect([seen(s).lands[0]!.fixes, has(land(s))]).toEqual([undefined, true]);
  });

  it("gives a trick that is Fixed 4 more points for good", () => {
    const s = played(["smith", "high_five"], { fixed: ["smith"] }), [uid] = uids(s, ["smith"]), after = land(s);
    expect([seen(s).lands[0]!.fixes!.says, line(after).notches[uid!], has(after)]).toEqual(["Smith+ has 4 more points for good.", 4, false]);
  });

  // Regression (dealt, 2026-12-25): for each hit of whoever her landing lets in, Stunt Double did High Five again: the landing said "Caveman is Fixed
  // for good", and gave it 8 more points besides.
  it("says all of it where Stunt Double does it again for those who come up", () => {
    const hand: readonly CardKey[] = ["stunt_double", "kickflip", "salad_grind", "smith", "high_five"], set = plantHand(game, fightOf(game, fight("a2-first-swarm"), [...STARTER, ...hand], { act: 2 }), hand, 20);
    const s = edit(game, hand.reduce((x, k) => play(game, x, inHand(game, x, k)[0]!).state, set), (es) => void es.enc.enemies.forEach((e) => Object.assign(e, { hp: 1 })));
    const of = uids(s, ["smith"]), says = seen(s).lands[0]!.fixes!.says, after = land(s), more = line(after).notches[of[0]!] ?? 0;
    expect([tiers(after, of), has(after)]).toEqual([[1], false]);
    expect(says).toBe(more === 0 ? "Smith is Fixed for good." : `Smith is Fixed for good, and Smith has ${more} more points for good.`);
  });
});
