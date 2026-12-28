// The proofs of the wiki's answers about one card, Style or rule with another (wiki/questions.ts). How one is
// written: test/helpers/proof.ts.

import { expect } from "vitest";
import type { EncSim, GameState } from "../../../../packages/core/src/index.ts";
import { hesitate, observe } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FIGHTS, PartKey } from "../../content/keys.ts";
import { card, fight, foe } from "../../content/keys.ts";
import { POOL } from "../../mechanics/line/cards.ts";
import { lineTuning } from "../../mechanics/line/tuning.ts";
import { figure } from "../../mechanics/line/say.ts";
import { numberWord } from "../../mechanics/line/words.ts";
import type { Bar, BlessingId, DebtRun, Kind, LineCard } from "../../mechanics/types.ts";
import { barSize, emptyBar } from "../../mechanics/types.ts";
import { act, debtIn, edit, endTurn, fightOf, flat, inHand, lineIn, nextFight, plantHand, play, read } from "../helpers/fight.ts";
import type { Proofs } from "../helpers/proof.ts";
import { AT_PLAIN, barOf, blockIs, falls, foeHp, foes, hitsOn, hp, lands, legal, lined, marked, plays, rides, takes, timesOf, viewOf, wins } from "../helpers/proof.ts";

// ---- a fight with these cards in hand ----------------------------------------------------------------------------------------

type Hold = {
  readonly parts?: readonly PartKey[];
  /** These cards of hers are fixed. */
  readonly fixed?: readonly CardKey[];
  readonly foes?: number;
  /** Each foe's health, plenty unless told. */
  readonly health?: number;
  /** The gods she owes, each for a gift of his; `paid`: she has the gifts and owes nothing. */
  readonly owes?: readonly Kind[];
  readonly paid?: true;
  readonly gift?: Readonly<Partial<Record<Kind, BlessingId>>>;
  readonly energy?: number;
};
const GIFT: Readonly<Record<Kind, BlessingId>> = { spin: "frenzy", grind: "regrowth", hands: "loophole", flip: "afterglow" };
const PLENTY = 900;
/** Block no turn here gets through. */
const WALL = 99;

/** Her first turn of a plain fight with these in hand; an Ollie is the deck's first card, whose `lined` makes its trick. */
function hold(hand: readonly CardKey[], o: Hold = {}): GameState {
  const deck: readonly CardKey[] = ["ollie", ...hand, ...Array.from({ length: 12 }, () => "ollie" as const)];
  const gods = o.owes ?? [];
  const debt = (r: DebtRun): DebtRun => ({
    ...r,
    blessings: gods.map((god, i) => ({ id: o.gift?.[god] ?? GIFT[god], god, act: 1, debt: i + 1 })),
    owed: o.paid === true ? [] : gods.map((god, i) => ({ id: i + 1, god, blessing: o.gift?.[god] ?? GIFT[god], act: 1, from: "stash" as const })),
    letGo: o.paid === true ? gods.map((_, i) => i + 1) : [],
    nextId: gods.length + 1,
  });
  const s = fightOf(game, fight(AT_PLAIN), deck, { parts: o.parts ?? [], fixed: deck.flatMap((k, i) => (o.fixed?.includes(k) === true ? [i] : [])), debt });
  return edit(game, plantHand(game, s, hand, o.energy ?? 9), (es) => {
    es.enc.enemies.splice(o.foes ?? 1);
    for (const e of es.enc.enemies) e.hp = e.maxHp = o.health ?? PLENTY;
    es.run.hp = es.run.maxHp = PLENTY;
    const l = lineIn(game, es.state);
    l.spot = { ...l.spot, bonus: false };
  });
}

// ---- what is read off a state ------------------------------------------------------------------------------------------------

const cards = (s: GameState): readonly LineCard[] => lineIn(game, s).cards;
/** The points of each trick of this kind of card in the line, in order. */
const pointsOf = (s: GameState, k: CardKey): number[] => cards(s).filter((c) => c.key === k).map((c) => c.points);
const last = (s: GameState): LineCard => cards(s).at(-1)!;
const grip = (s: GameState): number => lineIn(game, s).grip;
const withGrip = (s: GameState, n: number): GameState => marked(s, { grip: n });
const energy = (s: GameState): number => read(game, s).enc.player.energy;
const block = (s: GameState): number => read(game, s).enc.player.block;
const handSize = (s: GameState): number => read(game, s).enc.piles.hand.length;
const lost = (before: GameState, after: GameState): number => foeHp(before)[0]! - foeHp(after)[0]!;
const each = (change: (e: { hp: number; maxHp: number; block: number }, i: number) => void) => (s: GameState): GameState => edit(game, s, (es) => es.enc.enemies.forEach(change));
const foesBlock = (s: GameState, n: number): GameState => each((e) => void (e.block = n))(s);
const debts = (s: GameState): string[] => debtIn(game, s).owed.map((d) => d.god);
/** The bar's symbols planted under the line she has. */
const barIs = (s: GameState, bar: Partial<Bar>): GameState => marked(s, { bar: { ...emptyBar(), ...bar } });
/** Every foe's coming move put off, as by a card that makes it lose its turn. */
const still = (s: GameState): GameState => edit(game, s, (es) => es.enc.enemies.forEach((e) => hesitate(es, e.uid)));
/** Where the cards of this kind lie. */
function pileOf(s: GameState, k: CardKey | "pebble"): string[] {
  const { hand, discard, window, unseen, exhausted } = read(game, s).enc.piles;
  const mine = (u: number): boolean => s.run.deck[u as keyof typeof s.run.deck]?.card === card(k as CardKey);
  const at = { hand: hand.map((h) => h.uid), discard, draw: [...window, ...unseen], snapped: exhausted };
  return Object.entries(at).flatMap(([where, uids]) => (uids.some((u) => mine(u as number)) ? [where] : []));
}
/** What happens as her turn ends on a ride, in order, by short names: the foe's loss, each hit on her, her new turn, what the ride took. */
const story = (s: GameState): string[] =>
  flat(endTurn(game, s, "ride").events as never).flatMap((e) => {
    if (e.e === "hp" && e.unit.unit === "enemy") return ["foe hurt"];
    if (e.e === "block" && e.unit.unit === "player" && e.delta > 0) return ["block"];
    if (e.e === "hit" && e.target.unit === "player") return ["hit"];
    if (e.e === "turnStarted") return ["next turn"];
    if (e.e === "mech" && (e.ev === "wipedOut" || e.ev === "grip" || e.ev === "decayed")) return [e.ev];
    return [];
  });
/** The Block she gains as she rides on. */
const blockRiding = (s: GameState): number[] => flat(endTurn(game, s, "ride").events as never).flatMap((e) => (e.e === "block" && e.unit.unit === "player" && e.delta > 0 ? [e.delta] : []));
/** The coin she gets as she lands on the first foe. */
const coinLanding = (s: GameState): number[] => flat(endTurn(game, s, `land:${foes(s)[0]}`).events as never).flatMap((e) => (e.e === "gold" ? [e.delta] : []));
/** What she holds, by name, in the order it was drawn. */
const inHer = (s: GameState): string[] => read(game, s).enc.piles.hand.map((h) => s.run.deck[h.uid]!.card as string);
const canLand = (s: GameState): boolean => legal(s).some((k) => k.startsWith("endTurn:land:"));

export const PROOFS: Proofs = {
  // ---- the same card again ------------------------------------------------------------------------------------------------
  "repeat-stale": {
    says: "no",
    shows: "Double Take does a Kickflip again whole, and the Kickflip played after it is at half, not at a quarter; a stale one is done again at its half",
    run: (a) => {
      const s = hold(["kickflip", "double_take"]);
      const whole = POOL.kickflip.points![0];
      const half = Math.round(whole / 2);
      expect(pointsOf(plays(s, ["kickflip", "double_take", "kickflip"]), "kickflip")).toEqual([whole, whole, half]);
      expect(pointsOf(plays(s, ["kickflip", "kickflip", "double_take"]), "kickflip")).toEqual([whole, half, half]);
      expect(a).toContain("a stale one half");
    },
  },
  // ---- No Brakes ------------------------------------------------------------------------------------------------------------
  "no-brakes-wheel": {
    says: "fact",
    shows: "two Kickflips and the first of them again count once, twice, three times, and the wheel says four; a spin after them goes stale as ever; without the part the third play is at half",
    run: (a) => {
      const hand = ["kickflip", "kickflip", "three_sixty"] as const, flips = ["kickflip", "kickflip", "kickflip"] as const;
      const whole = POOL.kickflip.points![0], turn = POOL.three_sixty.points![0];
      const s = plays(hold(hand, { parts: ["no_brakes"] }), flips);
      expect(pointsOf(s, "kickflip")).toEqual([whole, 2 * whole, 3 * whole]);
      expect(viewOf(s).wheel).toMatchObject({ kind: "flip", next: 4 });
      expect(pointsOf(plays(s, ["three_sixty", "three_sixty"]), "three_sixty")).toEqual([turn, Math.round(turn / 2)]);
      expect(pointsOf(plays(hold(hand), flips), "kickflip")).toEqual([whole, whole, Math.round(whole / 2)]);
      expect(a).toContain("The second of that kind counts twice, the third three times");
    },
  },
  "no-brakes-next-turn": {
    says: "no",
    shows: "after two Kickflips and a ride the wheel is bare, the two keep what they counted, and a 360 then says the kind; a Stomp between two flips leaves the count where it was",
    run: () => {
      const s = plays(hold(["kickflip", "kickflip", "stomp", "three_sixty"], { parts: ["no_brakes"] }), ["kickflip", "kickflip"]);
      const next = rides(s);
      expect(viewOf(next).wheel).toMatchObject({ kind: null, next: 1 });
      expect(pointsOf(next, "kickflip")).toEqual(pointsOf(s, "kickflip"));
      expect(viewOf(plays(next, ["three_sixty"])).wheel).toMatchObject({ kind: "spin", next: 2 });
      expect(viewOf(plays(s, ["stomp"])).wheel).toMatchObject({ kind: "flip", next: 3 });
    },
  },
  "no-brakes-coin": {
    says: "no",
    shows: "Salad Grind as the turn's second grind heals what it heals as the first, and its points count twice; Lunch Money, held again after a play, would count its points three times and its coin at half",
    run: () => {
      const s = edit(game, hold(["fifty_fifty", "salad_grind"], { parts: ["no_brakes"] }), (es) => void (es.run.hp = 100));
      const second = plays(s, ["fifty_fifty", "salad_grind"]), first = plays(s, ["salad_grind"]);
      expect(hp(first)).toBeGreaterThan(hp(s));
      expect(hp(second)).toBe(hp(first));
      expect(pointsOf(second, "salad_grind")).toEqual([2 * POOL.salad_grind.points![0]]);
      const money = plays(hold(["kickflip", "lunch_money"], { parts: ["no_brakes"] }), ["kickflip", "lunch_money"]), uid = cards(money).at(-1)!.uid;
      const held = edit(game, money, (es) => {
        const p = es.enc.piles;
        p.discard = p.discard.filter((u) => (u as number) !== uid);
        p.hand.push({ uid: uid as never, paired: false });
      });
      expect([viewOf(held).countsUp[uid], viewOf(held).outlasts[uid]]).toEqual([3, 0.5]);
    },
  },
  "no-brakes-no-end": {
    says: "fact",
    shows: "a Kickflip played forty times in one turn, and the foe unhurt by it",
    run: () => {
      const s = hold(["kickflip"], { parts: ["no_brakes"] });
      const rich = (x: GameState): GameState => edit(game, x, (es) => void (es.enc.player.energy = 9));
      const end = Array.from({ length: 40 }).reduce<GameState>((x) => plays(rich(x), ["kickflip"]), s);
      expect(pointsOf(end, "kickflip")).toHaveLength(40);
      expect(foeHp(end)).toEqual(foeHp(s));
    },
  },
  "stomp-and-stale": {
    says: "no",
    shows: "a Kickflip, a Stomp and the Kickflip again: half; played a turn before the Stomp it is whole at once, and so it is the turn after",
    run: () => {
      const whole = POOL.kickflip.points![0];
      const up = plays(hold(["kickflip", "stomp"]), ["kickflip"]);
      const next = (s: GameState): number => last(plays(s, ["kickflip"])).points;
      expect(next(plays(up, ["stomp"]))).toBe(Math.round(whole / 2));
      expect(next(plays(rides(up), ["stomp"]))).toBe(whole);
      expect(next(rides(plays(up, ["stomp"])))).toBe(whole);
    },
  },
  "stomp-then-ride": {
    says: "no",
    shows: "a ride after a Stomp or a Cannonball brings the foe's own hit alone, with a card played after it too; a ride without one brings the closing-in hit before it; from the turn in the answer it comes after a Stomp as well",
    run: (a) => {
      const s = hold(["kickflip", "stomp", "cannonball", "kickflip"]);
      const [closing, ...own] = hitsOn(plays(s, ["kickflip"]));
      expect(closing).toBe(viewOf(s).closing.next);
      expect(own.length).toBeGreaterThan(0);
      for (const keys of [["kickflip", "stomp"], ["cannonball"], ["kickflip", "stomp", "kickflip"]] as const) expect(hitsOn(plays(s, keys)), keys.join()).toEqual(own);
      expect(legal(plays(s, ["kickflip", "stomp"]))).toContain("endTurn:ride");
      const { enough } = lineTuning(game).closing;
      expect(a).toContain(`From turn ${enough} `);
      const closes = (turn: number): boolean => viewOf(edit(game, plays(s, ["kickflip", "stomp"]), (es) => void (es.enc.turn = turn))).ride.closingHit > 0;
      expect([closes(enough - 1), closes(enough)]).toEqual([false, true]);
    },
  },
  // ---- a trick that happens again -------------------------------------------------------------------------------------------
  "repeat-is-a-trick": {
    says: "yes",
    shows: "with Quick Feet, a Kickflip and a Double Take give the third trick's energy, and two Kickflips do not; a first trick that Déjà Vu doubles is two of the three",
    run: (a) => {
      const s = hold(["quick_feet", "deja_vu", "kickflip", "kickflip", "double_take"]);
      const spent = (styles: readonly CardKey[], keys: readonly CardKey[]): number => ((x) => energy(x) - energy(plays(x, keys)))(plays(s, styles));
      expect(spent(["quick_feet"], ["kickflip", "kickflip"])).toBe(2);
      expect(spent(["quick_feet"], ["kickflip", "double_take"])).toBe(1);
      expect(spent(["quick_feet", "deja_vu"], ["kickflip", "kickflip"])).toBe(1);
      expect(a).toContain(`make ${numberWord(lineIn(game, plays(s, ["kickflip", "double_take"])).tricksThisTurn)} tricks`);
    },
  },
  "copy-a-copy": {
    says: "no",
    shows: "after a Kickflip and any card that repeats, any other that repeats does the Kickflip again; two Double Takes do it twice",
    run: (a) => {
      const copies = ["double_take", "encore", "fingerflip"] as const;
      const s = withGrip(plays(hold(["steeze", "kickflip", "ghost_ride", ...copies, ...copies]), ["steeze"]), 9);
      for (const first of ["ghost_ride", ...copies] as const) for (const then of copies) expect(last(plays(s, ["kickflip", first, then])).key, `${first}, ${then}`).toBe("kickflip");
      expect(pointsOf(plays(s, ["kickflip", "double_take", "double_take"]), "kickflip")).toHaveLength(3);
      expect(a).toContain("three times");
    },
  },
  "repeat-counts-anew": {
    says: "yes",
    shows: "with a spin up, Carve and then Double Take: Carve's points are the answer's two; a Showboat done again counts more flips too",
    run: (a) => {
      const s = hold(["frontside_180", "carve", "double_take", "kickflip", "showboat"]);
      const [once, twice] = pointsOf(plays(s, ["frontside_180", "carve", "double_take"]), "carve");
      expect(a).toContain(`adds ${once} and then ${twice}.`);
      const [boat, again] = pointsOf(plays(s, ["kickflip", "showboat", "double_take"]), "showboat");
      expect(again).toBeGreaterThan(boat!);
    },
  },
  "repeat-the-price": {
    says: "yes",
    shows: "Overrotate takes its health, and with Double Take twice that; Hospital Flip's fall comes twice too; a Kickflip done again costs no energy of its own",
    run: () => {
      const s = hold(["overrotate", "hospital_flip", "kickflip", "double_take"]);
      const pays = (...keys: CardKey[]): number => hp(s) - hp(plays(s, keys));
      expect(pays("overrotate", "double_take")).toBe(2 * pays("overrotate"));
      expect(pays("hospital_flip", "double_take")).toBe(2 * pays("hospital_flip"));
      const costs = (...keys: CardKey[]): number => energy(s) - energy(plays(s, keys));
      expect(costs("kickflip")).toBeGreaterThan(0);
      expect(costs("kickflip", "double_take")).toBe(costs("kickflip") + POOL.double_take.cost[0]);
    },
  },
  "repeat-ride-words": {
    says: "yes",
    shows: "with a Handrail in the line a ride gives its Block once, with it done again twice, on the next ride as well; a Windmill done again lands for two spins",
    run: (a) => {
      const s = hold(["handrail", "double_take", "windmill"]);
      const [n, ...rest] = blockRiding(plays(s, ["handrail"]));
      expect(rest).toEqual([]);
      const twice = plays(s, ["handrail", "double_take"]);
      expect(blockRiding(twice)).toEqual([n, n]);
      expect(blockRiding(rides(blockIs(twice, WALL)))).toEqual([n, n]);
      expect(a).toContain(`its ${n} Block`);
      expect([barOf(lands(plays(s, ["windmill"]))).spin, barOf(lands(plays(s, ["windmill", "double_take"]))).spin]).toEqual([1, 2]);
    },
  },
  "deja-vu-and-twin-tail": {
    says: "fact",
    shows: "a Pop Shove-It played first: once with neither, twice with either, three times with both; a Kickflip, which costs 1, twice with both",
    run: (a) => {
      const hand = ["deja_vu", "pop_shove_it", "kickflip"] as const;
      const times = (parts: readonly PartKey[], styles: readonly CardKey[], k: CardKey = "pop_shove_it"): number => pointsOf(plays(hold(hand, { parts }), [...styles, k]), k).length;
      expect([times([], []), times(["twin_tail"], []), times([], ["deja_vu"])]).toEqual([1, 2, 2]);
      expect(times(["twin_tail"], ["deja_vu"])).toBe(3);
      expect(times(["twin_tail"], ["deja_vu"], "kickflip")).toBe(2);
      expect(a).toMatch(/^Three times, if it costs you 0\./);
    },
  },
  "twin-tail-free-now": {
    says: "yes",
    shows: "a Handrail, which costs 1, happens once; free by Wax, by Razor Tail or by Up the Sleeve, twice; one that is only cheaper, once",
    run: () => {
      const hand = ["wax", "handrail", "handrail", "kickflip", "long_rail"] as const;
      const s = hold(hand, { parts: ["twin_tail"] });
      const times = (x: GameState, k: CardKey): number => cards(plays(x, [k])).length - cards(x).length;
      expect(POOL.handrail.cost[0]).toBe(1);
      expect(times(s, "handrail")).toBe(1);
      const waxed = plays(s, ["wax"]);
      expect(times(waxed, "handrail")).toBe(2);
      expect(times(plays(waxed, ["handrail"]), "handrail"), "the turn's second grind").toBe(1);
      const razor = hold(hand, { parts: ["twin_tail", "razor_tail"] });
      expect([times(razor, "kickflip"), times(razor, "long_rail")]).toEqual([2, 1]);
      const sleeve = hold(hand, { parts: ["twin_tail"], owes: ["hands"], gift: { hands: "upTheSleeve" }, paid: true });
      expect([times(sleeve, "kickflip"), times(plays(sleeve, ["kickflip"]), "handrail")]).toEqual([2, 1]);
    },
  },
  // ---- what a card counts, and when -----------------------------------------------------------------------------------------
  "carve-later-spins": {
    says: "no",
    shows: "Carve, Showboat and Darkslide have the same points once more of their kind is played after them, and more where it was there before; the later spins raise what Carve's points land for",
    run: () => {
      const s = hold(["carve", "three_sixty", "showboat", "kickflip", "darkslide", "long_rail"]);
      for (const [reader, more] of [["carve", "three_sixty"], ["showboat", "kickflip"], ["darkslide", "long_rail"]] as const) {
        const alone = pointsOf(plays(s, [reader]), reader);
        expect(pointsOf(plays(s, [reader, more]), reader), reader).toEqual(alone);
        expect(pointsOf(plays(s, [more, reader]), reader)[0], reader).toBeGreaterThan(alone[0]!);
      }
      const [up, spun] = [plays(s, ["carve"]), plays(s, ["carve", "three_sixty"])];
      expect(lost(spun, lands(spun))).toBe(Math.floor((last(up).points + POOL.three_sixty.points![0]) * timesOf(spun)));
      expect(timesOf(spun)).toBeGreaterThan(timesOf(up));
    },
  },
  "own-symbol": {
    says: "yes",
    shows: "on an empty bar Roast Beef gives the answer's Grip, a fixed Where Am I? draws for its own spin and Flip Out counts itself; the cards that say other have their bare points",
    run: (a) => {
      const others = ["carve", "showboat", "darkslide", "hold_tight"] as const;
      const s = hold(["roast_beef", "where_am_i", "flip_out", ...others], { fixed: ["where_am_i"] });
      expect(a).toContain(`gives you ${grip(plays(s, ["roast_beef"]))} Grip`);
      expect(grip(plays(barIs(s, { hands: 2 }), ["roast_beef"]))).toBe(grip(plays(s, ["roast_beef"])) + 2);
      expect(handSize(plays(s, ["where_am_i"]))).toBe(handSize(s));
      expect(last(plays(s, ["flip_out"])).points).toBeGreaterThan(0);
      for (const k of others) expect(last(plays(s, [k])).points, k).toBe(POOL[k].points![0]);
    },
  },
  "hands-with-grip": {
    says: "fact",
    shows: "Hold Tight's points and Late Grab's Block with none to three hand tricks up and none to three Grip held: each time the smaller of the two is paid for",
    run: (a) => {
      const s = hold(["hold_tight", "late_grab"]);
      const at = (hands: number, held: number): GameState => withGrip(barIs(s, { hands }), held);
      const tight = (hands: number, held: number): number => last(plays(at(hands, held), ["hold_tight"])).points;
      const late = (hands: number, held: number): number => block(plays(at(hands, held), ["late_grab"]));
      const [step, more] = [tight(1, 1) - tight(0, 0), late(1, 1) - late(0, 0)];
      expect(Math.min(step, more)).toBeGreaterThan(0);
      for (const hands of [0, 1, 2, 3])
        for (const held of [0, 1, 2, 3]) {
          const paid = Math.min(hands, held);
          expect([tight(hands, held), late(hands, held)], `${hands} up, ${held} held`).toEqual([tight(0, 0) + step * paid, late(0, 0) + more * paid]);
        }
      expect(a).toContain(`adds ${tight(2, 1)}.`);
    },
  },
  "added-multiplier-lasts": {
    says: "no",
    shows: "what Break a Leg and Caveman add is there after two rides and gone from the line after a landing; Let It Ride's too",
    run: () => {
      const s = blockIs(hold(["break_a_leg", "caveman", "let_it_ride", "kickflip"]), 30);
      const adds = (x: GameState): number => lineIn(game, x).mult;
      for (const k of ["break_a_leg", "caveman"] as const) {
        const up = plays(s, [k]);
        expect(adds(up), k).toBeGreaterThan(0);
        expect(adds(rides(rides(up))), k).toBe(adds(up));
        expect(timesOf(up) - timesOf(marked(up, { mult: 0 })), k).toBe(adds(up));
        expect(adds(plays(lands(rides(up)), ["kickflip"])), k).toBe(0);
      }
      const rode = rides(plays(s, ["let_it_ride"]));
      expect(adds(rode)).toBeGreaterThan(0);
      expect(adds(lands(rode))).toBe(0);
    },
  },
  "to-the-line-multiplied": {
    says: "yes",
    shows: "Count Your Blessings and Pay Them Back with a 360 up and two gifts paid for: what they say goes to the line lands times the multiplier, their damage once",
    run: (a) => {
      const s = plays(hold(["owe_it", "pay_them_back", "three_sixty"], { owes: ["spin", "grind"], paid: true }), ["three_sixty"]);
      const deals = (x: GameState): number => lost(x, lands(x));
      expect(timesOf(s)).toBeGreaterThan(1);
      for (const k of ["owe_it", "pay_them_back"] as const) {
        const up = plays(s, [k]);
        const { trickPoints, plainPoints } = lineIn(game, up);
        const more = trickPoints - lineIn(game, s).trickPoints;
        expect([plainPoints, more], k).toEqual([POOL[k].points![0], 2 * POOL[k].reader!.per[0]]);
        expect(deals(up), k).toBe(Math.floor(trickPoints * timesOf(s)) + plainPoints);
      }
      expect(a).toContain(`Its ${lineIn(game, plays(s, ["owe_it"])).plainPoints} damage`);
    },
  },
  "halo-three-spins": {
    says: "yes",
    shows: "three spins under Grip Tape Halo are a 720 at the figure four have without it, and pay the Carver's debt; without it they are none and pay nothing; three grinds ride as four, and a Carve on two spins has the points of one on three",
    run: (a) => {
      const at = (spin: number, parts: readonly PartKey[]): GameState => lined(hold(["ollie"], { parts, owes: ["spin"] }), 9, { spin });
      const [three, bare, four] = [at(3, ["grip_tape_halo"]), at(3, []), at(4, [])];
      const is720 = (s: GameState): boolean => viewOf(s).lands[0]!.landing.seven20;
      expect([is720(three), is720(bare), is720(four)]).toEqual([true, false, true]);
      expect(timesOf(three)).toBe(timesOf(four));
      expect(a).toContain(`three spins hit at ×${figure(timesOf(three))}`);
      expect([debts(lands(three)), debts(lands(bare)), debts(lands(four))]).toEqual([[], ["spin"], []]);
      const rail = (grind: number, parts: readonly PartKey[]) => viewOf(lined(hold(["ollie"], { parts }), 9, { grind })).ride.godTrick;
      expect([rail(3, ["grip_tape_halo"]), rail(3, []), rail(4, [])]).toEqual(["lastRail", null, "lastRail"]);
      const carve = (spin: number, parts: readonly PartKey[]): number => pointsOf(plays(lined(hold(["carve"], { parts }), 9, { spin }), ["carve"]), "carve")[0]!;
      expect(carve(2, ["grip_tape_halo"])).toBe(carve(3, []));
      expect(carve(3, [])).toBeGreaterThan(carve(2, []));
    },
  },
  "same-style-twice": {
    says: "yes",
    shows: "each Both Hands adds as much again for the same Grip, two Vertigos put up twice the spins and two Hot to the Touch hit twice; a second Wax makes no second grind free",
    run: () => {
      const s = hold(["ambidextrous", "ambidextrous", "vertigo", "vertigo", "sparks", "sparks", "wax", "wax", "handrail", "handrail"]);
      const up = lined(withGrip(s, 2), 9);
      const [none, one, two] = [[], ["ambidextrous"], ["ambidextrous", "ambidextrous"]].map((ks) => timesOf(plays(up, ks as CardKey[]))) as [number, number, number];
      expect(one).toBeGreaterThan(none);
      expect(two - one).toBe(one - none);
      const spins = (...ks: CardKey[]): number => barOf(rides(plays(s, ks))).spin;
      expect(spins("vertigo", "vertigo")).toBe(2 * spins("vertigo"));
      const back = (...ks: CardKey[]): number => ((x) => lost(x, rides(x)))(plays(s, ks));
      expect(back("sparks", "sparks")).toBe(2 * back("sparks"));
      const grinds = (...ks: CardKey[]): number => ((x) => energy(x) - energy(plays(x, ["handrail", "handrail"])))(plays(s, ks));
      expect([grinds(), grinds("wax"), grinds("wax", "wax")]).toEqual([2, 1, 1]);
    },
  },
  "each-turn-starts": {
    says: "no",
    shows: "Vertigo, Crowd Surf and Too Easy put nothing on the bar as they are played, and do as the next turn starts",
    run: (a) => {
      for (const k of ["vertigo", "crowd_surf", "too_easy"] as const) {
        const up = blockIs(plays(hold([k]), [k]), WALL);
        expect(barSize(barOf(up)), k).toBe(0);
        expect(barSize(barOf(rides(up))), k).toBeGreaterThan(0);
        if (k === "vertigo") expect(a).toContain(`the first ${numberWord(barOf(rides(up)).spin)} spins`);
      }
    },
  },
  // ---- Grip and the wipe-out ------------------------------------------------------------------------------------------------
  "own-grip-spent": {
    says: "yes",
    shows: "Let Go with no Grip held adds the answer's points and leaves none; White Knuckles draws its cards with one held, and with none does not",
    run: (a) => {
      const s = hold(["let_go", "white_knuckles"]);
      const went = plays(s, ["let_go"]);
      expect(grip(s)).toBe(0);
      expect(a).toContain(`adds ${last(went).points}.`);
      expect(grip(went)).toBe(0);
      const drew = (held: number): number => handSize(plays(withGrip(s, held), ["white_knuckles"])) - handSize(s) + 1;
      expect([drew(0), drew(1)]).toEqual([0, 2]);
    },
  },
  "tear-loose-spends-grip": {
    says: "yes",
    shows: "grabbed, a ride with nothing getting through takes the answer's Grip and adds Grudge's points for each, and Layback's Block; not grabbed, the same ride adds none",
    run: (a) => {
      const s = withGrip(blockIs(plays(hold(["grudge", "layback"]), ["grudge", "layback"]), WALL), 5);
      const held = marked(s, { grabbedBy: foes(s)[0]! });
      const added = (x: GameState): number => lineIn(game, rides(x)).trickPoints - lineIn(game, x).trickPoints;
      const spent = grip(held) - grip(rides(held));
      expect([grip(s) - grip(rides(s)), added(s), blockRiding(s)]).toEqual([0, 0, []]);
      expect(spent).toBeGreaterThan(1);
      expect(a).toContain(`spends ${spent} Grip, and Grudge adds its ${added(held) / spent} for each`);
      expect(blockRiding(held)).toHaveLength(spent);
    },
  },
  "own-health-no-fall": {
    says: "no",
    shows: "behind Block for every hit, Rail Burn takes its health on a ride and she neither falls nor spends a Grip; with no Block their hits do it; Overrotate takes no Grip",
    run: (a) => {
      const s = plays(hold(["rail_burn", "overrotate"]), ["rail_burn"]);
      const walled = blockIs(s, WALL);
      expect(a).toContain(`takes its ${hp(walled) - hp(rides(walled))} health`);
      expect(hp(walled)).toBeGreaterThan(hp(rides(walled)));
      expect([falls(walled), falls(blockIs(s, 0))]).toEqual([false, true]);
      const held = withGrip(walled, 2);
      expect(grip(rides(held))).toBe(2);
      expect(grip(plays(held, ["overrotate"]))).toBe(2);
      expect(hp(plays(held, ["overrotate"]))).toBeLessThan(hp(held));
    },
  },
  "crash-test-in-time": {
    says: "yes",
    shows: "no Grip and one hit that gets through: with Crash Test in play she stays up and has all it gave but one, without it she wipes out",
    run: (a) => {
      const s = hold(["crash_test", "kickflip"]);
      const hits = hitsOn(plays(s, ["kickflip"]));
      // Block for all of it but one point of the last hit.
      const bare = (x: GameState): GameState => blockIs(x, hits.reduce((n, h) => n + h, 0) - 1);
      const up = bare(plays(s, ["crash_test", "kickflip"]));
      expect([grip(up), falls(up), falls(bare(plays(s, ["kickflip"])))]).toEqual([0, false, true]);
      expect(a).toContain(`the ${grip(rides(up)) + 1} Grip as the hit lands`);
    },
  },
  "grip-for-put-hands": {
    says: "yes",
    shows: "Kitchen Sink gives one Grip, All at Once one for each hand trick it adds, and Crowd Surf one for each foe as the turn starts",
    run: () => {
      const s = hold(["kitchen_sink", "hang_on", "everything_at_once", "crowd_surf"], { foes: 2 });
      expect([barOf(plays(s, ["kitchen_sink"])).hands, grip(plays(s, ["kitchen_sink"]))]).toEqual([1, 1]);
      const up = plays(s, ["hang_on"]);
      const doubled = plays(up, ["everything_at_once"]);
      expect(barOf(doubled).hands - barOf(up).hands).toBeGreaterThan(1);
      expect(grip(doubled) - grip(up)).toBe(barOf(doubled).hands - barOf(up).hands);
      const surf = rides(blockIs(plays(s, ["crowd_surf"]), WALL));
      expect([barOf(surf).hands, grip(surf)]).toEqual([2, 2]);
    },
  },
  "chicken-closing-in": {
    says: "no",
    shows: "with the Grip it asks, a ride with Chicken brings no hit at all, and the next one without it is twice as dear; with too little everything comes; from the turn they have had enough they close in on it too",
    run: () => {
      const s = plays(hold(["chicken"]), ["chicken"]);
      const paid = withGrip(s, 2), after = rides(paid);
      expect([hitsOn(paid), falls(paid)]).toEqual([[], false]);
      expect(viewOf(withGrip(after, 0)).closing.next).toBe(2 * viewOf(withGrip(s, 1)).closing.next);
      expect(hitsOn(withGrip(s, 1)).length).toBeGreaterThan(1);
      const { hp: was } = paid.run, late = edit(game, paid, (es) => void (es.enc.turn = lineTuning(game).closing.enough));
      expect(rides(late).run.hp).toBeLessThan(was);
    },
  },
  // ---- their hits, and their Block --------------------------------------------------------------------------------------------
  "closing-in-is-no-foe": {
    says: "no",
    shows: "a turn whose only hit is the closing-in one costs the foe nothing by Hot to the Touch, lands no Kick Out and repeats no trick by Stunt Double; a turn with the foe's own hit does all three",
    run: () => {
      const s = hold(["sparks", "kick_out", "stunt_double", "kickflip"]);
      expect(hitsOn(still(s))).toHaveLength(1);
      expect(hitsOn(s).length).toBeGreaterThan(1);
      const did = (quiet: boolean) => {
        const ride = (...ks: CardKey[]): readonly [GameState, GameState] => ((x) => [x, rides(x)] as const)(quiet ? still(withGrip(plays(s, ks), 9)) : withGrip(plays(s, ks), 9));
        const doubled = ride("stunt_double", "kickflip");
        return [lost(...ride("sparks")) > 0, lineIn(game, ride("kick_out")[1]).landings > 0, cards(doubled[1]).length > cards(doubled[0]).length];
      };
      expect(did(true)).toEqual([false, false, false]);
      expect(did(false)).toEqual([true, true, true]);
    },
  },
  "blocked-hit-counts": {
    says: "yes",
    shows: "behind Block that lets nothing through, the foe that hits her loses as much to Hot to the Touch as with no Block; Stunt Double does its trick again all the same",
    run: () => {
      const s = plays(hold(["sparks", "stunt_double", "kickflip"]), ["sparks"]);
      const [walled, open] = [blockIs(s, WALL), blockIs(s, 0)];
      expect([hp(rides(walled)) === hp(walled), hp(rides(open)) < hp(open)]).toEqual([true, true]);
      expect(lost(open, rides(open))).toBeGreaterThan(0);
      expect(lost(walled, rides(walled))).toBe(lost(open, rides(open)));
      const up = blockIs(plays(s, ["stunt_double", "kickflip"]), WALL);
      expect(cards(rides(up))).toHaveLength(cards(up).length + 1);
    },
  },
  "block-and-rot": {
    says: "no",
    shows: "a foe behind Block loses as much health to Rot, Timber and Noise Complaint as one with none; Shrapnel and Loose Board, which say it takes so much, do nothing to it",
    run: () => {
      const s = hold(["rot", "timber", "noise_complaint", "shrapnel", "loose_board", "three_sixty", "powerslide", "hospital_flip"]);
      const both = (x: GameState, then: (y: GameState) => GameState): readonly [bare: number, blocked: number] => [lost(x, then(x)), ((y) => lost(y, then(y)))(foesBlock(x, 50))];
      const up = plays(s, ["three_sixty"]);
      const loses = [both(plays(up, ["rot"]), rides), both(plays(up, ["noise_complaint"]), rides), both(up, (x) => plays(x, ["timber"]))];
      for (const [bare, blocked] of loses) expect([bare > 0, blocked]).toEqual([true, bare]);
      const takes = [both(plays(up, ["shrapnel"]), (x) => plays(x, ["powerslide"])), both(plays(up, ["loose_board"]), (x) => plays(x, ["hospital_flip"]))];
      for (const [bare, blocked] of takes) expect([bare > 0, blocked]).toEqual([true, 0]);
    },
  },
  "dead-weight-keeps-block": {
    says: "no",
    shows: "from 10 Block she has that and the card's own after Dead Weight, and as many points; Timber, which spends it, leaves none",
    run: (a) => {
      const s = blockIs(hold(["dead_weight", "timber"]), 10);
      const up = plays(s, ["dead_weight"]);
      expect(a).toContain(`The ${block(up) - block(s)} Block the card gives`);
      expect(block(up)).toBeGreaterThan(block(s));
      expect(last(up).points).toBe(block(up));
      expect(block(plays(s, ["timber"]))).toBe(0);
    },
  },
  // ---- landing ----------------------------------------------------------------------------------------------------------------
  "land-what-stayed": {
    says: "no",
    shows: "what Broken Record, Hung Up and Run It Back leave in the line does not land, and she may ride on; a card that joins no line changes nothing, and one that does lets it land",
    run: () => {
      for (const keys of [["broken_record"], ["hung_up"], ["kickflip", "run_it_back"]] as const) {
        const s = hold([...keys, "scout"]);
        const up = plays(s, keys);
        expect(canLand(up)).toBe(true);
        const stayed = lands(up);
        expect(cards(stayed), keys.join()).toHaveLength(1);
        expect(legal(stayed).filter((k) => k.startsWith("endTurn")), keys.join()).toEqual(["endTurn:ride"]);
        expect(canLand(plays(stayed, ["scout"]))).toBe(false);
        expect(canLand(plays(stayed, ["ollie"]))).toBe(true);
      }
    },
  },
  "card-landing-counts": {
    says: "yes",
    shows: "after a Stomp Big Spin costs one less, On a Roll puts up one more spin, and four hand tricks have paid the Catch; Cannonball on three foes hits them all and is one landing, and Hair Trigger's counts too",
    run: () => {
      const s = hold(["kickflip", "stomp", "cannonball", "big_spin", "on_a_roll", "hair_trigger", "pop_shove_it", "one_foot"], { foes: 3 });
      const down = plays(s, ["kickflip", "stomp"]);
      const costs = (x: GameState): number => energy(x) - energy(plays(x, ["big_spin"]));
      expect([costs(s), costs(down)]).toEqual([POOL.big_spin.cost[0], POOL.big_spin.cost[0] - 1]);
      const rolls = (x: GameState): number => barOf(plays(x, ["on_a_roll"])).spin;
      expect([rolls(s), rolls(down)]).toEqual([1, 2]);
      expect(rolls(plays(s, ["hair_trigger", "kickflip", "pop_shove_it", "one_foot"]))).toBe(2);
      const hit = plays(barIs(plays(s, ["kickflip"]), { spin: 4 }), ["cannonball"]);
      expect(foeHp(hit).every((n, i) => n < foeHp(s)[i]!)).toBe(true);
      expect(lineIn(game, hit).landings).toBe(1);
      const owes = hold(["stomp", "hang_on", "cannonball"], { owes: ["hands"] });
      const four = lined(owes, 9, { hands: 4 });
      expect([debts(four), debts(plays(four, ["stomp"])), debts(plays(owes, ["hang_on", "cannonball"])), debts(plays(lined(owes, 9, { hands: 3 }), ["stomp"]))]).toEqual([["hands"], [], [], ["hands"]]);
    },
  },
  "kick-out-no-fall": {
    says: "no",
    shows: "no Block and no Grip: the closing-in hit and the foe's both get through, Kick Out lands and she does not fall, and with Grip none goes; the same ride with another trick up, or with Kick Out and no foe's hit, is a fall",
    run: () => {
      const s = hold(["kick_out", "kickflip"]);
      const out = withGrip(plays(s, ["kick_out"]), 0);
      const after = rides(out);
      expect(hp(out) - hp(after)).toBe(hitsOn(out).reduce((n, h) => n + h, 0));
      expect(hitsOn(out).length).toBeGreaterThan(1);
      expect([lineIn(game, after).landings, cards(after).length, falls(out)]).toEqual([1, 0, false]);
      expect(grip(rides(withGrip(out, 2)))).toBe(2);
      expect([falls(plays(s, ["kickflip"])), falls(still(out))]).toEqual([true, true]);
    },
  },
  "kick-out-pays": {
    says: "yes",
    shows: "Kick Out and Hang On up as she is hit: four hand tricks land in their turn, the Catch is owed nothing and his Bailiff is gone; with three it is owed still",
    run: () => {
      const s = hold(["kick_out", "hang_on", "nose_grab"], { owes: ["hands"], foes: 9 });
      const bailiffs = (x: GameState): number => read(game, x).enc.enemies.filter((e) => e.enemy === foe("bailiff_hands")).length;
      const [four, three] = [plays(s, ["kick_out", "hang_on"]), plays(s, ["kick_out", "nose_grab"])];
      expect([barOf(four).hands, barOf(three).hands]).toEqual([4, 3]);
      expect([debts(four), bailiffs(four)]).toEqual([["hands"], 1]);
      expect([debts(rides(four)), bailiffs(rides(four))]).toEqual([[], 0]);
      expect([debts(rides(three)), bailiffs(rides(three))]).toEqual([["hands"], 1]);
    },
  },
  "what-is-coming": {
    says: "fact",
    shows: "over a line with the closing-in hit and a foe's about to come: the Block Duck! gives is the sum of the ride's hits, and the ride behind it takes nothing; Come At Me adds as much; what hangs over her is in it as it comes down, and so is the move a Long Mask hides, of which the card says “? now”; from the turn in the answer both leave the closing-in hit out",
    run: (a) => {
      const s = plays(hold(["kickflip", "duck", "come_at_me"]), ["kickflip"]);
      const sum = (x: GameState): number => hitsOn(x).reduce((n, h) => n + h, 0);
      const gives = (x: GameState): number => block(plays(x, ["duck"])) - block(x);
      expect(hitsOn(s)).toHaveLength(2);
      expect([gives(s), last(plays(s, ["come_at_me"])).points]).toEqual([sum(s), sum(s)]);
      expect(hp(s) - hp(rides(plays(s, ["duck"])))).toBe(0);
      const hangs = marked(s, { held: 14 });
      expect([gives(hangs), sum(hangs)]).toEqual([sum(s) + 14, sum(s) + 14]);
      expect(hp(hangs) - hp(rides(plays(hangs, ["duck"])))).toBe(0);
      // Long Masks, ridden past with a trick up: they hide what they do next.
      const masks = edit(game, fightOf(game, fight("a3-masks"), ["kickflip", "duck", ...Array.from({ length: 12 }, () => "ollie" as const)], { act: 3 }), (es) => void (es.run.hp = es.run.maxHp = PLENTY));
      const hides = blockIs(plantHand(game, rides(plays(masks, ["kickflip"])), ["duck"]), 0), seen = observe(game, hides).screen;
      expect(seen.view === "encounter" ? [seen.enemies.some((e) => e.intentHidden), seen.hand[0]!.text] : []).toEqual([true, expect.stringContaining("(? now)")]);
      expect(a).toContain("“? now”");
      expect(gives(hides)).toBe(sum(hides));
      expect(sum(hides)).toBeGreaterThan(viewOf(hides).closing.next);
      expect(hp(hides) - hp(rides(plays(hides, ["duck"])))).toBe(0);
      const { enough } = lineTuning(game).closing;
      expect(a).toContain(`From turn ${enough} `);
      const late = edit(game, s, (es) => void (es.enc.turn = enough));
      expect(hitsOn(late)).toEqual(hitsOn(s).slice(1));
      expect([gives(late), last(plays(late, ["come_at_me"])).points]).toEqual([sum(late), sum(late)]);
      expect(hp(late) - hp(rides(plays(late, ["duck"])))).toBeGreaterThan(0);
    },
  },
  "coin-for-each-foe": {
    says: "yes",
    shows: "a line with Lunch Money in it that drops the first foe pays once; one whose leftover damage drops the second as well pays twice, with an Ollie doing most of it",
    run: (a) => {
      const s = plays(hold(["lunch_money", "ollie", "ollie"], { foes: 3 }), ["lunch_money", "ollie", "ollie"]);
      const at = (...health: number[]): GameState => each((e, i) => void (e.hp = e.maxHp = health[i]!))(s);
      const paid = (x: GameState): number[] => coinLanding(x).filter((n) => a.includes(`${n} coin`));
      expect(paid(at(2, PLENTY, PLENTY))).toHaveLength(1);
      expect(foeHp(lands(at(15, 2, PLENTY)))).toHaveLength(1);
      expect(paid(at(15, 2, PLENTY))).toHaveLength(2);
      expect(paid(at(PLENTY, PLENTY, PLENTY))).toHaveLength(0);
    },
  },
  "landing-loses-no-symbol": {
    says: "no",
    shows: "with Shrapnel out a landing deals what it does without it, and Easy Come draws no card more; a ride that takes a spin, a flip spent to save one and a Powerslide each set it off, once a symbol",
    run: () => {
      const s = hold(["shrapnel", "easy_come", "three_sixty", "kickflip", "powerslide"]);
      const [bare, up] = [plays(s, ["three_sixty"]), plays(s, ["shrapnel", "easy_come", "three_sixty"])];
      expect(lost(up, lands(up))).toBe(lost(bare, lands(bare)));
      expect(handSize(lands(up))).toBe(handSize(lands(bare)));
      const one = lost(up, rides(up));
      expect(one).toBeGreaterThan(0);
      expect(handSize(rides(up))).toBe(handSize(rides(bare)) + 1);
      const saved = plays(up, ["kickflip"]);
      expect([barOf(rides(saved)).spin, barOf(rides(saved)).flip, lost(saved, rides(saved))]).toEqual([barOf(up).spin, 0, one]);
      expect(lost(up, plays(up, ["powerslide"]))).toBe(one * barOf(up).spin);
    },
  },
  "paid-and-the-bar-stays": {
    says: "yes",
    shows: "with No Comply in the line, Powerslide, Push and All In pay as much for the same bar as without it, and the bar is as it was; without it, it is empty",
    run: (a) => {
      const s = hold(["no_comply", "kickflip", "kickflip", "powerslide", "push", "push", "bank_it"]);
      const [guarded, bare] = [plays(s, ["no_comply", "kickflip"]), plays(s, ["kickflip", "kickflip"])];
      expect(barOf(guarded)).toEqual(barOf(bare));
      const got = (x: GameState, k: CardKey): number[] => ((y) => [block(y) - block(x), energy(y) - energy(x), lineIn(game, y).trickPoints - lineIn(game, x).trickPoints])(plays(x, [k]));
      for (const k of ["powerslide", "push", "bank_it"] as const) {
        expect(got(guarded, k), k).toEqual(got(bare, k));
        expect([barOf(plays(guarded, [k])), barSize(barOf(plays(bare, [k])))], k).toEqual([barOf(guarded), 0]);
      }
      expect(a).toContain(`its ${got(guarded, "powerslide")[0]! / barSize(barOf(guarded))} Block`);
      expect(got(plays(guarded, ["push"]), "push")).toEqual(got(guarded, "push"));
    },
  },
  // ---- a ride -----------------------------------------------------------------------------------------------------------------
  "ride-order": {
    says: "fact",
    shows: "with Rot out and a Handrail and a 360 up: the Block and the foe's loss, the closing-in hit, the foe's own, the next turn, the wipe-out or the Grip, the symbols; a Grip of that ride is in time, and a foe dropped by Rot does not hit",
    run: () => {
      const hand = ["rot", "handrail", "three_sixty", "death_grip"] as const;
      const s = plays(hold(hand), ["rot", "three_sixty"]);
      const does = (x: GameState): string[] => story(x).filter((w, i, all) => w !== all[i - 1]);
      expect(does(s)).toEqual(["foe hurt", "hit", "next turn", "wipedOut", "decayed"]);
      expect(does(withGrip(s, 1))).toEqual(["foe hurt", "hit", "next turn", "grip", "decayed"]);
      expect(hitsOn(s)[0]).toBe(viewOf(s).closing.next);
      expect(does(blockIs(plays(s, ["handrail"]), 0)).slice(0, 3)).toEqual(["block", "foe hurt", "hit"]);
      const held = withGrip(plays(hold(hand), ["death_grip"]), 0);
      expect([falls(held), grip(rides(held)) > 0]).toEqual([false, true]);
      // Their place has a trick for a fight's first ride of two foes, so this is the second.
      const next = rides(plays(hold(hand, { foes: 2 }), ["rot", "three_sixty"]));
      const dropped = each((e, i) => void (e.hp = i === 0 ? 1 : e.hp))(next);
      expect(hitsOn(dropped).length).toBe(hitsOn(next).length - 1);
      expect(hitsOn(dropped)[0]).toBe(hitsOn(next)[0]);
    },
  },
  "ride-every-time": {
    says: "yes",
    shows: "Slow Grind's points before a ride, after one and after two are the answer's; Let It Ride adds on each ride, more every time; landed, neither does anything on the next ride",
    run: (a) => {
      const s = hold(["slow_grind", "let_it_ride", "kickflip"]);
      const up = plays(s, ["slow_grind"]);
      const [none, one, two] = [up, rides(up), rides(rides(up))].map((x) => last(x).points);
      expect(a).toContain(`${none} points are ${one} after one ride and ${two} after two.`);
      const [first, second, third] = [rides, (x: GameState) => rides(rides(x)), (x: GameState) => rides(rides(rides(x)))].map((f) => lineIn(game, f(plays(s, ["let_it_ride"]))).mult) as [number, number, number];
      expect(first).toBeGreaterThan(0);
      expect(second - first).toBeGreaterThan(first);
      expect(third - second).toBeGreaterThan(second - first);
      const later = plays(lands(plays(s, ["slow_grind", "let_it_ride"])), ["kickflip"]);
      expect([lineIn(game, rides(later)).trickPoints, lineIn(game, rides(later)).mult]).toEqual([lineIn(game, later).trickPoints, 0]);
    },
  },
  "lap-and-ride": {
    says: "no",
    shows: "a lap triples Slow Grind and gives Let It Ride's as a ride does, they close in once and the next hit is twice that; it is the same turn, with the bar and her Grip as they were, and she lands or rides on after it",
    run: () => {
      const s = blockIs(hold(["slow_grind", "let_it_ride", "lap_of_honour", "kickflip"], { foes: 2 }), WALL), up = withGrip(plays(s, ["slow_grind", "let_it_ride"]), 2);
      const lap = plays(up, ["lap_of_honour"]), rode = rides(up), at = (x: GameState) => lineIn(game, x);
      expect([pointsOf(lap, "slow_grind"), at(lap).mult, at(lap).closing]).toEqual([pointsOf(rode, "slow_grind"), at(rode).mult, at(rode).closing]);
      const [near, next] = [up, lap].map((x) => viewOf(x).closing.next) as [number, number];
      expect(block(up) - block(lap)).toBe(near);
      expect(next).toBe(2 * near);
      expect([read(game, lap).enc.turn, at(lap).bar, grip(lap)]).toEqual([read(game, up).enc.turn, at(up).bar, 2]);
      expect(legal(lap).some((k) => k.startsWith("play:"))).toBe(true);
      expect(foeHp(lands(lap))[0]!).toBeLessThan(foeHp(lands(up))[0]!);
      expect(pointsOf(rides(lap), "slow_grind")[0]).toBe(3 * pointsOf(lap, "slow_grind")[0]!);
    },
  },
  "lap-counts-as-ride": {
    says: "yes",
    shows: "Let It Ride gives as much for a lap as for a ride, and nothing with neither; with the Velvet Rope a ride brings no closing-in hit and a lap brings it whole",
    run: () => {
      const up = (parts: readonly PartKey[] = []): GameState => withGrip(blockIs(plays(hold(["let_it_ride", "lap_of_honour", "kickflip"], { parts }), ["let_it_ride"]), WALL), 2);
      const [s, roped] = [up(), up(["velvet_rope"])], mult = (x: GameState): number => lineIn(game, x).mult;
      expect(mult(plays(s, ["lap_of_honour"]))).toBe(mult(rides(s)));
      expect(mult(rides(s))).toBeGreaterThan(mult(s));
      const near = viewOf(s).closing.next!;
      expect(near).toBeGreaterThan(0);
      expect(block(roped) - block(plays(roped, ["lap_of_honour"]))).toBe(near);
      expect([hitsOn(s).includes(near), hitsOn(roped)]).toEqual([true, []]);
    },
  },
  "which-closing-in": {
    says: "fact",
    shows: "Any Second Now adds the hit the view says is next, before a ride and after each; landed, the hit is the smallest again",
    run: () => {
      const adds = (x: GameState): number => viewOf(x).times.parts.find((p) => p.what === "closing")!.adds;
      const s = blockIs(plays(hold(["any_second_now", "kickflip"]), ["any_second_now"]), WALL);
      const hits = [s, rides(s), rides(rides(s))].map((x) => { const { next } = viewOf(x).closing; expect(adds(x)).toBe(next); return next; });
      expect(hits).toEqual([hits[0], 2 * hits[0]!, 4 * hits[0]!]);
      expect(viewOf(lands(rides(s))).closing.next).toBe(hits[0]);
    },
  },
  "which-are-plain": {
    says: "fact",
    shows: "with a 360 up, an Ollie before Back to Basics and one after it are multiplied, and so is it, once however many lie there; landed, an Ollie is damage again",
    run: () => {
      const s = plays(hold(["three_sixty", "ollie", "back_to_basics", "back_to_basics", "ollie"]), ["three_sixty", "ollie"]);
      const split = (x: GameState) => viewOf(x).points;
      expect(split(s).plain).toBeGreaterThan(0);
      const up = plays(s, ["back_to_basics"]), more = plays(up, ["ollie"]), twice = plays(more, ["back_to_basics"]);
      for (const x of [up, more, twice]) expect(split(x)).toEqual({ plain: 0, tricks: cards(x).reduce((n, c) => n + c.points, 0) });
      expect(timesOf(twice)).toBe(timesOf(s));
      expect(split(plays(lands(more), ["back_to_basics"])).plain).toBe(0);
      expect(split(plays(hold(["ollie"]), ["ollie"])).plain).toBeGreaterThan(0);
    },
  },
  "which-come-back": {
    says: "fact",
    shows: "a line of two turns landed comes back as the next hand, From the Top before the rest in the order they were played; of six the sixth lies on top of the pile; a Salad Grind, which Snaps, does not come",
    run: () => {
      const was = rides(blockIs(plays(hold(["kickflip", "salad_grind", "carve", "smith", "from_the_top"]), ["kickflip", "salad_grind", "carve"]), WALL));
      expect(inHer(lands(plays(was, ["smith", "from_the_top"]))).slice(0, 5)).toEqual(["from_the_top", "kickflip", "carve", "smith", "ollie"]);
      const six = ["kickflip", "carve", "smith", "nosebone", "three_sixty", "from_the_top"] as const, next = lands(plays(hold(six), six));
      expect(inHer(next)).toEqual(["from_the_top", "kickflip", "carve", "smith", "nosebone"]);
      expect(next.run.deck[read(game, next).enc.piles.window[0]!]!.card).toBe("three_sixty");
    },
  },
  "one-ride": {
    says: "fact",
    shows: "with two Crumple Zones in the line no hit of a ride reaches her, on a line with fewer points than the hits as well; what her Block lets through is off the points, one of the two is out of the line and the rest lie as they were; so it is for the next ride, and the one after hurts; landed, the hits are hers",
    run: () => {
      const s = blockIs(plays(hold(["nine_hundred", "crumple_zone", "crumple_zone"], { foes: 2 }), ["nine_hundred", "crumple_zone", "crumple_zone"]), 1);
      const one = blockIs(rides(s), 0), two = blockIs(rides(one), 0), keys = (x: GameState): string[] => cards(x).map((c) => c.key);
      expect([hp(one), hp(two), hp(rides(two)) < hp(two), hp(lands(s)) < hp(s)]).toEqual([hp(s), hp(s), true, true]);
      expect([keys(one), keys(two)]).toEqual([["nine_hundred", "crumple_zone"], ["nine_hundred"]]);
      expect(cards(one)[0]!.put).toEqual(cards(s)[0]!.put);
      expect(cards(one)[0]!.points).toBeLessThan(cards(s)[0]!.points);
      const small = blockIs(plays(hold(["crumple_zone"], { foes: 2 }), ["crumple_zone"]), 0);
      expect([viewOf(small).points.tricks < takes(blockIs(plays(hold(["rail_ride"], { foes: 2 }), ["rail_ride"]), 0)), hp(rides(small))]).toEqual([true, hp(small)]);
    },
  },
  "which-fall-counts": {
    says: "fact",
    shows: "a fall without One of These Days leaves the next one to it; the first fall with two in the line gives each its points, a second gives neither any; the points are on the card in the next fight",
    run: () => {
      const at = (x: GameState): number[] => pointsOf(x, "one_of_these_days");
      const two = plays(hold(["hospital_flip", "one_of_these_days", "one_of_these_days"]), ["hospital_flip", "one_of_these_days", "one_of_these_days"]), dealt = POOL.one_of_these_days.points![0];
      expect(at(two)).toEqual([dealt, dealt]);
      const fell = plays(two, ["hospital_flip"]), more = at(fell)[0]! - dealt;
      expect(more).toBeGreaterThan(0);
      expect(at(plays(fell, ["hospital_flip"]))).toEqual([dealt + more, dealt + more]);
      const next = nextFight(game, lands(each((e) => void (e.hp = 1))(fell)), fight(AT_PLAIN));
      expect(at(plays(next, ["one_of_these_days"]))).toEqual([dealt + more]);
    },
  },
  "weakest-hit": {
    says: "fact",
    shows: "the Unbending Captain, about to strike, shows his Plate Wall once You're Doing Great is at him, puts up its Block and hits for its number; a Greedygut of three moves, one of them no hit, only grabs while he is held",
    run: () => {
      const at = (k: keyof typeof FIGHTS, turns: number): GameState => {
        const s = fightOf(game, fight(k), Array.from({ length: 24 }, (_, i) => (i % 4 === 0 ? "doing_great" : "ollie")));
        return Array.from({ length: turns }).reduce<GameState>((x) => rides(edit(game, x, (es) => void (es.run.hp = es.run.maxHp = PLENTY))), s);
      };
      const shown = (s: GameState): string => ((o) => (o.view === "encounter" ? o.enemies[0]!.intent!.text! : ""))(observe(game, s).screen);
      const praise = (s: GameState): GameState => ((x) => play(game, x, inHand(game, x, "doing_great")[0]!, read(game, x).enc.enemies[0]!.uid as number).state)(plantHand(game, s, ["doing_great"], 9));
      const captain = [1, 2, 3].map((n) => at("a1-orders", n)).find((s) => !shown(s).startsWith("Plate Wall"))!, held = praise(captain);
      expect(shown(held)).toMatch(/^Plate Wall: gains \d+ Block/);
      expect(read(game, rides(edit(game, held, (es) => void (es.enc.enemies[0]!.block = 0)))).enc.enemies[0]!.block).toBeGreaterThan(0);
      // Greedygut grabs, bites and puts his bib up; held, he only grabs.
      const does = (s: GameState): Set<string> => new Set(Array.from({ length: 5 }).reduce<GameState[]>((all) => [...all, rides(edit(game, all.at(-1)!, (es) => void (es.run.hp = es.run.maxHp = PLENTY)))], [s]).map((x) => shown(x).split(":")[0]!));
      expect([[...does(praise(at("a2-boss", 0)))], [...does(at("a2-boss", 0))].sort()]).toEqual([["Grab"], ["Bib Up", "Grab", "Take a Bite"]]);
    },
  },
  "who-stays-out": {
    says: "fact",
    shows: "On the Nose in a landing the room wouldn't clear without keeps out one lot and LAND says so; in one it would clear without, none; two in the line keep out two, and the last lot kept out is the fight won",
    run: () => {
      const deck: readonly CardKey[] = Array.from({ length: 24 }, (_, i) => (["kickflip", "on_the_nose", "double_take"] as const)[i % 3]!);
      const tall = (keys: readonly CardKey[]): GameState => keys.reduce((x, k) => play(game, x, inHand(game, x, k)[0]!).state, edit(game, plantHand(game, fightOf(game, fight("a3-oath"), deck), keys, 20), (es) => es.enc.enemies.forEach((e) => Object.assign(e, { hp: PLENTY, maxHp: PLENTY, block: 0 }))));
      const land = (s: GameState) => viewOf(s).lands[0]!, deals = (keys: readonly CardKey[]): number => land(tall(keys)).landing.deals;
      const room = (keys: readonly CardKey[], health: number, how: (es: EncSim) => void = () => undefined): GameState => edit(game, tall(keys), (es) => (Object.assign(es.enc.enemies[0]!, { hp: health }), how(es)));
      const come = (s: GameState): number => read(game, s).enc.waves.filter((w) => w.came === 0).length;
      // One lot steps in as the room empties; whoever stays out is off the list as well.
      const out = (s: GameState): number => come(s) - come(lands(s)) - 1, alone = deals(["kickflip"]), nose = ["kickflip", "on_the_nose"] as const;
      expect([room(["kickflip"], alone), room(nose, alone), room(nose, alone + 1), room([...nose, "double_take"], deals([...nose, "double_take"]))].map(out)).toEqual([0, 0, 1, 2]);
      expect(land(room(nose, alone + 1)).words).toContain("stays out");
      const last = room(nose, alone + 1, (es) => es.enc.waves.forEach((w, i) => void (w.came = i === es.enc.waves.length - 1 ? 0 : 1)));
      expect(lands(last).screen.screen).not.toBe("encounter");
    },
  },
  "what-it-fixes": {
    says: "fact",
    shows: "a Kickflip before High Five is Fixed as she lands and High Five is no more hers for the run; a Kickflip that is Fixed has 4 more points; High Five alone in the line stays hers",
    run: () => {
      const uid = (s: GameState, k: CardKey) => Object.values(s.run.deck).find((c) => c.card === card(k))!.uid, hers = (s: GameState): boolean => Object.values(s.run.deck).some((c) => c.card === card("high_five") && c.lifetime === "run");
      const s = hold(["kickflip", "high_five"]), next = lands(plays(s, ["kickflip", "high_five"])), kickflip = uid(s, "kickflip");
      expect([s, next].map((x) => [x.run.deck[kickflip]!.tier, hers(x)])).toEqual([[0, true], [1, false]]);
      expect(lineIn(game, lands(plays(hold(["kickflip", "high_five"], { fixed: ["kickflip"] }), ["kickflip", "high_five"]))).notches[kickflip as number]).toBe(4);
      expect(hers(lands(plays(hold(["high_five"]), ["high_five"])))).toBe(true);
    },
  },
  // ---- the hand, and the gods ---------------------------------------------------------------------------------------------------
  "pocket-and-blindside": {
    says: "no",
    shows: "a Come At Me with Pocket stays in hand over a ride where a Kickflip goes; Blindside, Curl Up and Call It a Night discard both, and Blindside puts up a spin for each",
    run: () => {
      const s = hold(["blindside", "come_at_me", "kickflip", "curl_up", "call_it_a_night"], { fixed: ["come_at_me"] });
      expect([pileOf(rides(s), "come_at_me"), pileOf(rides(s), "kickflip")]).toEqual([["hand"], ["discard"]]);
      for (const k of ["blindside", "curl_up", "call_it_a_night"] as const) expect(pileOf(plays(s, [k]), "come_at_me"), k).toEqual(["discard"]);
      expect(barOf(plays(s, ["blindside"])).spin).toBe(1 + handSize(s) - 1);
    },
  },
  "snap-the-pebble": {
    says: "yes",
    shows: "the Pebble can be picked for Sweep the Spot, is not in a pile it could be drawn from after that, and is in the draw pile or the hand of the next fight",
    run: () => {
      const deck = ["ollie", "sweep_the_spot", "pebble", ...Array.from({ length: 12 }, () => "ollie")];
      const s = edit(game, plantHand(game, fightOf(game, fight(AT_PLAIN), deck, { difficulty: "hard" }), ["sweep_the_spot", "pebble"]), (es) => void (es.run.hp = es.run.maxHp = PLENTY));
      const pebble = inHand(game, s, "pebble")[0]!;
      const swept = act(game, plays(s, ["sweep_the_spot"]), `chooseCard:${pebble}`).state;
      expect([pileOf(s, "pebble"), pileOf(swept, "pebble")]).toEqual([["hand"], ["snapped"]]);
      const later = pileOf(nextFight(game, wins(swept), fight(AT_PLAIN)), "pebble");
      expect(later).toHaveLength(1);
      expect(["hand", "draw"]).toContain(later[0]);
    },
  },
  "two-debts-one-landing": {
    says: "yes",
    shows: "in Act 1 four spins and four hand tricks pay the Carver and the Catch in one landing; four spins alone pay one, and so do one each of three kinds, though both gods would take it",
    run: () => {
      const left = (bar: Partial<Bar>): string[] => debts(lands(lined(hold(["ollie"], { owes: ["spin", "hands"] }), 9, bar)));
      expect(left({ spin: 4, hands: 4 })).toEqual([]);
      expect(left({ spin: 4 })).toEqual(["hands"]);
      const trick = { spin: 1, hands: 1, flip: 1 };
      expect(left(trick)).toHaveLength(1);
      for (const god of ["spin", "hands"] as const) expect(debts(lands(lined(hold(["ollie"], { owes: [god] }), 9, trick))), god).toEqual([]);
    },
  },
};
