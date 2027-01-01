// The proofs of the wiki's answers to a first evening's questions (wiki/questions.ts): what a number on the page is, what is
// multiplied, what a stale card counts for, what a place asks and what a debt wants. How one is written: test/helpers/proof.ts.

import { expect } from "vitest";
import type { ActNo, GameState, MapState, RunState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, SCHEMA, cardLabel, cardTextAt, contentHash, initialRun, makeMap, newRun, opsIn, seed, tierMark } from "../../../../packages/core/src/index.ts";
import { healsBetween } from "../../../../packages/wiki/src/heals.ts";
import { comesTo } from "../../client/bill.ts";
import { ACT1_ROOMS } from "../../content/act1.ts";
import { PEBBLE, game } from "../../content/index.ts";
import type { CardKey, FoeKey } from "../../content/keys.ts";
import { CARD_KEYS, FIGHT_KEYS, FIGHTS, NEWCOMER, STARTER, card, fight, foe } from "../../content/keys.ts";
import { POOL } from "../../mechanics/line/cards.ts";
import { rowOf, spotKeys, spotSign } from "../../mechanics/line/spots.ts";
import { lineTuning } from "../../mechanics/line/tuning.ts";
import { debtRunInit } from "../../mechanics/debt/run.ts";
import { debtRunOf } from "../../mechanics/state.ts";
import type { Bar, BlessingId, DebtRun, Kind } from "../../mechanics/types.ts";
import { KINDS, barSize, emptyBar } from "../../mechanics/types.ts";
import type { FightOpts } from "../helpers/fight.ts";
import { act, debtIn, edit, fightOf, inHand, lineIn, nextFight, plantHand, read } from "../helpers/fight.ts";
import type { Proofs } from "../helpers/proof.ts";
import { AT_PLAIN, barOf, blockIs, closingHits, falls, foeHp, foes, hitsOn, hp, lands, legal, lined, marked, plays, rides, start, timesOf, viewOf, wins } from "../helpers/proof.ts";

// ---- fights and what is read of them ------------------------------------------------------------------------------------------

const PLENTY = 900;
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
/** The health one state has less than another. */
const loses = (a: GameState, b: GameState): number => hp(a) - hp(b);
/** What a landing takes off the first foe. */
const deals = (s: GameState): number => foeHp(s)[0]! - foeHp(lands(s))[0]!;
const blockOf = (s: GameState): number => read(game, s).enc.player.block;
const energyOf = (s: GameState): number => read(game, s).enc.player.energy;
/** Her line's points, and the points of its last card. */
const pointsOf = (s: GameState): number => lineIn(game, s).trickPoints;
const lastPoints = (s: GameState): number => lineIn(game, s).cards.at(-1)!.points;
/** The state with the place's own trick out of the way, and nothing favoured there. */
const bare = (s: GameState): GameState => marked(s, { spot: { ...lineIn(game, s).spot, bonus: false, trick: null } });

/** A fight of the pack with health enough all round, its first `n` foes where told; `keep`: the place's trick stays. */
function at(key: string, deck: readonly CardKey[], o: FightOpts & { readonly n?: number; readonly keep?: true } = {}): GameState {
  const s = edit(game, fightOf(game, fight(key), deck, o), (es) => {
    es.enc.enemies.splice(o.n ?? es.enc.enemies.length);
    for (const e of es.enc.enemies) e.hp = e.maxHp = PLENTY;
    es.run.hp = es.run.maxHp = PLENTY;
    es.enc.player.energy = 9;
  });
  return o.keep === true ? s : bare(s);
}
/** Her first turn of a plain fight against one, with just these cards in her hand, some of them fixed, and Ollies to draw. */
const holding = (hand: readonly CardKey[], o: { readonly fixed?: readonly number[]; readonly n?: number } = {}): GameState =>
  plantHand(game, at(AT_PLAIN, [...hand, ...Array.from({ length: 12 }, () => "ollie" as const)], { n: o.n ?? 1, fixed: o.fixed ?? [] }), hand);
/** Every way to put these in a row. */
const orders = <T,>(xs: readonly T[]): T[][] => (xs.length < 2 ? [[...xs]] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r])));
/** The card with this uid played, wherever it lay. */
const again = (s: GameState, uid: number): GameState => {
  const x = edit(game, s, (es) => {
    const p = es.enc.piles;
    p.window = p.window.filter((u) => u !== uid);
    p.unseen = p.unseen.filter((u) => u !== uid);
    p.discard = p.discard.filter((u) => u !== uid);
    if (!p.hand.some((h) => h.uid === uid)) p.hand.push({ uid: uid as never, paired: false });
    es.enc.player.energy = 9;
  });
  return act(game, x, `play:${uid}`).state;
};
const textOf = (k: CardKey, tier = 0): string => cardTextAt({ game, combat: null }, game.content.cards[card(k)]!, tier);

// ---- the run ------------------------------------------------------------------------------------------------------------------

const SEEDS = Array.from({ length: 12 }, (_, i) => i + 1);
const runOf = (n: number, actNo: ActNo = 1): RunState => ({ ...initialRun(game, { seed: seed(n), difficulty: "regular" }), act: actNo });
const on = (run: RunState, screen: GameState["screen"] = { screen: "board" }): GameState => ({ schema: SCHEMA, contentHash: contentHash(game.content), run, screen });
/** What a won fight gives, each choice taken as it comes, up to the page where the run goes on: the kinds of choice, and the run after. */
function takesAll(s0: GameState): { readonly shown: readonly string[]; readonly after: GameState } {
  let s = s0;
  const shown: string[] = [];
  for (let i = 0; s.screen.screen === "reward" || s.screen.screen === "study"; i++) {
    if (i > 30) throw new Error("the rewards go on");
    shown.push(s.screen.screen === "study" ? (s.screen.does ?? "upgrade") : s.screen.queue[0]!.choice);
    const all = legal(s), pass = all.find((k) => /^(skip|leaveRelic|leave)/.test(k));
    s = act(game, s, s.screen.screen === "study" ? all[0]! : (pass ?? all[0]!)).state;
  }
  return { shown, after: s };
}
const deckOf = (s: GameState): string[] => Object.values(s.run.deck).filter((c) => c.lifetime === "run").map((c) => c.card as string);

// ---- the gods ------------------------------------------------------------------------------------------------------------------

const GIFT: Readonly<Record<Kind, BlessingId>> = { spin: "edge", grind: "regrowth", hands: "loophole", flip: "afterglow" };
/** A debt to each of these gods, oldest first. */
const owing = (kinds: readonly Kind[]) => (r: DebtRun): DebtRun => ({
  ...r,
  blessings: kinds.map((god, i) => ({ id: GIFT[god], god, act: 1, debt: i + 1 })),
  owed: kinds.map((god, i) => ({ id: i + 1, god, blessing: GIFT[god], act: 1, from: "stash" as const })),
  nextId: kinds.length + 1,
});
const owes = (kinds: readonly Kind[], actNo: ActNo = 1): GameState => at(AT_PLAIN, STARTER, { debt: owing(kinds), act: actNo });
const paid = (s: GameState): readonly number[] => (s.screen.screen === "encounter" ? debtIn(game, s).letGo : debtRunOf(s.run)!.letGo);
const his = (s: GameState): number[] => debtIn(game, s).standing.map((b) => b.uid);
const godsOffer = (s: GameState): string[] => legal(s).filter((k) => k.startsWith("mech:debt:take:"));

/** A run standing at a stop of its act's map, `won` the fights of the act behind it. */
function standsAt(n: number, actNo: ActNo, stop: string, change: (r: RunState) => void = () => {}): GameState {
  const run = runOf(n, actNo), map: MapState = makeMap(game, run, actNo), p = map.stops.find((x) => x.id === stop)!;
  const it: RunState = { ...run, day: p.row + 2, map: { ...map, at: stop, taken: [stop] }, closed: p.case === undefined || p.case === null ? [] : [p.case] };
  change(it);
  return on(it);
}
/** A run come to a Rest of this act by the road. */
function atRest(n: number, actNo: ActNo, change: (r: RunState) => void = () => {}): GameState {
  const map = makeMap(game, runOf(n, actNo), actNo), rest = map.stops.find((x) => x.kind === "rest" && x.detour !== true)!;
  const from = map.stops.find((x) => x.to.includes(rest.id))!;
  const s = standsAt(n, actNo, from.id, (r) => ((r.closed = []), change(r)));
  return act(game, s, `travel:${rest.id}`).state;
}

export const PROOFS: Proofs = {
  // ---- what the buttons say ---------------------------------------------------------------------------------------------------
  "number-on-land": {
    says: "no",
    shows: "a landing of 3 and one of 40 cost her the same health: their blows less her Block, by the page's own sum (client/bill.ts); three Block more is three less; that the button and the bar say these is client/test/bill.test.tsx's and would.test.tsx's",
    run: () => {
      const s = blockIs(bare(start({ foes: 2 })), 2);
      const of = (points: number, x = s) => ({ hit: deals(lined(x, points)), costs: loses(x, lands(lined(x, points))) });
      expect([of(3).hit, of(40).hit]).toEqual([3, 40]);
      expect(of(3).costs).toBe(of(40).costs);
      expect(of(3).costs).toBeGreaterThan(0);
      const up = lined(s, 3), blows = hitsOn(up, `land:${foes(up)[0]}`).map((n, uid) => ({ uid, n }));
      expect(comesTo({ blows, parts: [] }, 2)).toBe(of(3).costs);
      expect(of(3, blockIs(s, 5)).costs).toBe(of(3).costs - 3);
    },
  },
  "number-on-ride-on": {
    says: "yes",
    shows: "with none, some and all of it blocked, with a Grip and without, the ride's price is what she then loses; the closing-in hit is in it, and a wipe-out's health",
    run: (a) => {
      const up = plays(bare(start({ foes: 2 })), ["kickflip"]);
      const says = (block: number, grip: number, closing = 0): number => {
        const s = marked(blockIs(up, block), { grip, closing });
        const n = viewOf(s).ride.takes;
        expect(n, `${block} Block, ${grip} Grip`).toBe(loses(s, rides(s)));
        return n;
      };
      expect(says(0, 1) - says(3, 1)).toBe(3);
      expect(says(99, 0)).toBe(0);
      expect(says(0, 1, 1) - says(0, 1, 0)).toBe(closingHits(start(), 2)[1]! - closingHits(start(), 1)[0]!);
      expect(a).toContain(`the ${says(0, 0) - says(0, 1)} for that`);
    },
  },
  "damage-rounds-down": {
    says: "fact",
    shows: "a Kickflip landed alone; four of them come to a whole number, which four rounded one by one would not",
    run: (a) => {
      const up = plays(start(), ["kickflip"]), exact = pointsOf(up) * timesOf(up);
      expect(Number.isInteger(exact)).toBe(false);
      expect(deals(up)).toBe(Math.floor(exact));
      expect(a).toContain(`${pointsOf(up)} points at ×${timesOf(up)} come to ${exact}, and the landing hits for ${deals(up)}.`);
      expect(deals(lined(start(), pointsOf(up) * 4, { flip: 1 }))).toBeGreaterThan(deals(up) * 4);
      expect(deals(lined(start(), 3, { flip: 1 }))).toBe(3);
    },
  },
  "hits-after-landing": {
    says: "yes",
    shows: "two foes left standing hit her once each after a landing and nobody closes in, where a ride has one hit more and a fall; one felled does not hit; from the turn in the answer they close in after a landing too, and she doesn't fall",
    run: (a) => {
      const up = plays(bare(start({ foes: 2 })), ["kickflip"]), land = `land:${foes(up)[0]}`;
      expect(hitsOn(up, land)).toHaveLength(2);
      expect(hitsOn(up)).toHaveLength(3);
      expect(hitsOn(up).slice(1)).toEqual(hitsOn(up, land));
      expect([falls(up, land), falls(up)]).toEqual([false, true]);
      const weak = edit(game, up, (es) => void (es.enc.enemies[0]!.hp = 1));
      expect(hitsOn(edit(game, weak, (es) => void (es.enc.enemies[1]!.block = 99)), land)).toHaveLength(1);
      const { enough } = lineTuning(game).closing;
      expect(a).toContain(`before turn ${enough} `);
      const past = (turn: number): number => { const s = edit(game, up, (es) => void (es.enc.turn = turn)); return hp(s) - hp(lands(s)) - hitsOn(s, land).reduce((n, h) => n + h, 0); };
      expect([past(enough - 1), past(enough) > 0]).toEqual([0, true]);
      expect(falls(edit(game, up, (es) => void (es.enc.turn = enough)), land)).toBe(false);
    },
  },
  // ---- what is multiplied ------------------------------------------------------------------------------------------------------
  "damage-or-to-the-line": {
    says: "fact",
    shows: "over a line at ×2: so many points more in it count twice, an Ollie's once; and the two cards say so",
    run: (a) => {
      const s = lined(holding(["ollie", "ollie_flip"]), 20, { spin: 2 });
      expect(timesOf(s)).toBe(2);
      const more = POOL.ollie_flip.points![0], plain = POOL.ollie.points![0];
      expect([textOf("ollie"), textOf("ollie_flip")]).toEqual([expect.stringContaining(`+${plain} damage`), expect.stringContaining(`+${more} to the line`)]);
      expect(pointsOf(plays(s, ["ollie_flip"]))).toBe(20 + more);
      const line = deals(lined(s, 20 + more, { spin: 2 })) - deals(s), damage = deals(plays(s, ["ollie"])) - deals(s);
      expect(a).toContain(`at ×2, +${more} to the line hits for ${line}, and +${plain} damage for ${damage}.`);
    },
  },
  "spin-and-a-flip": {
    says: "yes",
    shows: "an Ollie 180 and an Ollie Flip against two Ollie 180s: the multiplier of each, and what the same points then land for",
    run: (a) => {
      const both = plays(holding(["ollie_180", "ollie_flip"]), ["ollie_180", "ollie_flip"]), two = plays(holding(["ollie_180", "ollie_180"]), ["ollie_180", "ollie_180"]);
      expect([barOf(both), barOf(two)]).toEqual([{ ...emptyBar(), spin: 1, flip: 1 }, { ...emptyBar(), spin: 2 }]);
      expect(a).toContain(`land at ×${timesOf(both)}, two spins at ×${timesOf(two)}:`);
      expect(deals(lined(start(), 100, { spin: 1, flip: 1 }))).toBeGreaterThan(deals(lined(start(), 100, { spin: 2 })));
    },
  },
  "order-of-cards": {
    says: "no",
    shows: "the first deck's six cards that join a line, in each of their 720 orders, land for one number; Carve after a 360 is worth more than before it, and Double Take does nothing with no trick before it",
    run: () => {
      const cards = ["ollie", "ollie_180", "ollie_flip", "five_o", "nose_grab", "boneless"] as const;
      const s = holding(cards), all = new Set(orders(cards).map((o) => viewOf(plays(s, o)).lands[0]!.landing.deals));
      expect([...all]).toEqual([deals(plays(s, cards))]);
      const carve = holding(["three_sixty", "carve"]);
      expect(deals(plays(carve, ["three_sixty", "carve"]))).toBeGreaterThan(deals(plays(carve, ["carve", "three_sixty"])));
      const twice = holding(["kickflip", "double_take"]);
      expect(deals(plays(twice, ["kickflip", "double_take"]))).toBeGreaterThan(deals(plays(twice, ["double_take", "kickflip"])));
    },
  },
  "spin-on-old-points": {
    says: "yes",
    shows: "a Kickflip ridden on has the points it had; a 360 the turn after multiplies them with its own, once; played in the same turn the two land for one number whichever comes first",
    run: () => {
      const s = marked(blockIs(plays(start(), ["kickflip"]), 99), { grip: 1 }), next = rides(s);
      expect(pointsOf(next)).toBe(pointsOf(s));
      const up = plays(next, ["three_sixty"]), own = POOL.three_sixty.points![0];
      expect(pointsOf(up)).toBe(pointsOf(s) + own);
      expect(deals(up)).toBe(Math.floor((pointsOf(s) + own) * timesOf(up)));
      expect(deals(up)).toBeGreaterThan(pointsOf(s) + Math.floor(own * timesOf(up)));
      expect(deals(plays(start(), ["kickflip", "three_sixty"]))).toBe(deals(plays(start(), ["three_sixty", "kickflip"])));
    },
  },
  "four-grinds-or-spins": {
    says: "no",
    shows: "the same ten points with four of each kind on the bar",
    run: (a) => {
      const [spin, ...others] = (["spin", "grind", "flip", "hands"] as const).map((k) => lined(start(), 10, { [k]: 4 }));
      expect(a).toContain(`Four spins land at ×${timesOf(spin!)}.`);
      for (const s of others) expect(a).toContain(`land at ×${timesOf(s)}.`);
      expect([spin!, ...others].map((s) => deals(s) / 10)).toEqual([spin!, ...others].map(timesOf));
      expect(deals(spin!)).toBeGreaterThan(deals(others[0]!));
    },
  },
  // ---- Block, closing in and the wipe-out ---------------------------------------------------------------------------------------
  "block-when-i-land": {
    says: "yes",
    shows: "landing with Block for all of it costs nothing, with three of it three less; and none is there next turn",
    run: () => {
      const up = plays(start(), ["kickflip"]), costs = (block: number): number => loses(up, lands(blockIs(up, block)));
      expect(costs(0)).toBeGreaterThan(2);
      expect(costs(0) - costs(2)).toBe(2);
      expect(costs(99)).toBe(0);
      expect(blockOf(lands(blockIs(up, 99)))).toBe(0);
    },
  },
  "block-again-on-a-ride": {
    says: "no",
    shows: "a Five-O gives its Block as it is played and lies in the line next turn with none; a Handrail's after its Ride: comes on two rides running",
    run: () => {
      const s = holding(["five_o", "handrail"], { n: 3 }), up = plays(s, ["five_o"]);
      expect(blockOf(up)).toBe(POOL.five_o.block![0]);
      const next = rides(marked(up, { grip: 9 }));
      expect([lineIn(game, next).cards.length, blockOf(next)]).toEqual([1, 0]);
      expect(textOf("handrail")).toMatch(/Ride: gain \d+ Block/);
      // What two rides in a row cost with nothing but the one card in the line, whatever Block it gave as it was played taken off.
      const costs = (k: CardKey): number[] => {
        const first = marked(blockIs(plays(s, [k]), 0), { grip: 9, closing: 1 }), second = rides(first);
        return [loses(first, second), loses(second, rides(second))];
      };
      const [five, rail] = [costs("five_o"), costs("handrail")];
      expect(five.map((n, i) => n - rail[i]!)).toEqual([8, 8]);
      expect(textOf("handrail")).toContain("Ride: gain 8 Block");
    },
  },
  "small-landing": {
    says: "yes",
    shows: "after two rides, a landing of one point that a foe's Block stops: he has all his health, and the next closing-in hit is the first again",
    run: (a) => {
      const s = edit(game, rides(rides(start())), (es) => void (es.enc.enemies[0]!.block = 50));
      expect(closingHits(s, 1)[0]).toBeGreaterThan(closingHits(start(), 1)[0]!);
      const after = lands(lined(s, 1));
      expect(foeHp(after)).toEqual(foeHp(s));
      expect(a).toContain(`back to ${closingHits(after, 1)[0]},`);
      expect(closingHits(after, 1)).toEqual(closingHits(start(), 1));
    },
  },
  "empty-turn": {
    says: "yes",
    shows: "three turns with nothing played: the hits are the same as over a line that rides, doubling, and she never falls where the line would have her fall",
    run: () => {
      const s = start(), up = plays(s, ["kickflip"]);
      const [one, two, three] = closingHits(s, 3) as [number, number, number];
      expect([two, three]).toEqual([one * 2, one * 4]);
      expect(closingHits(up, 3)).toEqual([one, two, three]);
      expect([falls(s), falls(rides(s)), falls(up)]).toEqual([false, false, true]);
      expect(closingHits(blockIs(s, 99), 1)).toEqual([one]);
    },
  },
  "closing-in-makes-me-fall": {
    says: "yes",
    shows: "The Morning Bell, second turn: the Sisters kneel, the closing-in hit is the only one, and she falls; a Grip is spent in its place, and Block for all of it saves both; the same on the turn from which no Block stops it, behind any wall",
    run: () => {
      const s = lands(lined(at("a1-first-bell", STARTER, { keep: true }), 1));
      expect(read(game, s).enc.turn).toBe(2);
      const up = lined(s, 5);
      expect(hitsOn(up)).toEqual(closingHits(start(), 1));
      expect(falls(up)).toBe(true);
      const held = marked(up, { grip: 1 });
      expect([falls(held), lineIn(game, rides(held)).grip]).toEqual([false, 0]);
      expect([falls(blockIs(up, 9)), lineIn(game, rides(blockIs(held, 9))).grip]).toEqual([false, 1]);
      // They kneel on every second turn, and the first turn they've had enough is one.
      const late = (x: GameState): GameState => edit(game, blockIs(x, 9999), (es) => void (es.enc.turn = lineTuning(game).closing.enough));
      expect(hitsOn(late(up))).toEqual([]);
      expect([falls(late(up)), falls(late(held)), lineIn(game, rides(late(held))).grip]).toEqual([true, false, 0]);
    },
  },
  "grip-and-a-card-that-falls": {
    says: "no",
    shows: "Hospital Flip and Learn the Hard Way with two Grips and Block to spare: the health goes at once, the energy next turn, and the Grips stay; on a ride one of them answers a hit",
    run: (a) => {
      for (const k of ["hospital_flip", "drop_in"] as const) {
        const s = marked(blockIs(holding([k]), 50), { grip: 2 }), after = plays(s, [k]);
        expect(a).toContain(`for ${loses(s, after)} health and one energy less next turn`);
        expect(lineIn(game, after).grip).toBe(2);
        expect(energyOf(rides(s)) - energyOf(rides(after))).toBe(1);
      }
      const hit = marked(lined(start(), 5), { grip: 2 });
      expect([falls(hit), lineIn(game, rides(hit)).grip]).toEqual([false, 1]);
    },
  },
  "stop-my-own-wipe-out": {
    says: "yes",
    shows: "Hospital Flip and Learn the Hard Way cost health with Grip and Block to spare, and none with No Comply in the line",
    run: () => {
      for (const k of ["hospital_flip", "drop_in"] as const) {
        const s = marked(blockIs(holding([k]), 50), { grip: 2 }), guarded = plays(holding(["no_comply", k]), ["no_comply"]);
        expect(loses(s, plays(s, [k])), k).toBeGreaterThan(0);
        expect(loses(guarded, plays(guarded, [k])), k).toBe(0);
      }
    },
  },
  "block-and-a-card-that-costs-health": {
    says: "no",
    shows: "Overrotate with none and with 50 Block takes the same, and the Block is all there",
    run: (a) => {
      const s = holding(["overrotate"]);
      for (const block of [0, 50]) {
        const from = blockIs(s, block), after = plays(from, ["overrotate"]);
        expect(a).toContain(`takes its ${loses(from, after)} health however`);
        expect(blockOf(after)).toBe(block);
      }
    },
  },
  "decay-with-everything-blocked": {
    says: "yes",
    shows: "nothing gets through and Grips are there: a spin and a grind come off all the same, and with two flips up none does",
    run: () => {
      const ride = (bar: Partial<Bar>): GameState => rides(marked(blockIs(lined(start(), 9, bar), 99), { grip: 5 }));
      const s = ride({ spin: 2, grind: 1 });
      expect([hp(s), lineIn(game, s).grip]).toEqual([hp(start()), 5]);
      expect(barOf(s)).toEqual({ ...emptyBar(), spin: 1 });
      expect(barOf(ride({ spin: 2, grind: 1, flip: 2 }))).toEqual({ ...emptyBar(), spin: 2, grind: 1 });
    },
  },
  "only-flips-on-the-bar": {
    says: "no",
    shows: "one, two and three flips ride and are all there; beside a spin one goes, and the spin stays",
    run: () => {
      for (const flip of [1, 2, 3]) expect(barOf(rides(lined(start(), 9, { flip })))).toEqual({ ...emptyBar(), flip });
      expect(barOf(rides(lined(start(), 9, { flip: 2, spin: 1 })))).toEqual({ ...emptyBar(), flip: 1, spin: 1 });
    },
  },
  // ---- the same card again -------------------------------------------------------------------------------------------------------
  "why-half": {
    says: "fact",
    shows: "one Kickflip played four times into a line, and again in the turn a Stomp has landed it",
    run: (a) => {
      let s = holding(["kickflip", "stomp"]);
      const uid = inHand(game, s, "kickflip")[0]!, whole = POOL.kickflip.points![0], got: number[] = [];
      for (let i = 0; i < 4; i++) got.push(lastPoints((s = again(s, uid))));
      expect(got).toEqual([whole, Math.round(whole / 2), Math.round(whole / 4), 0]);
      expect(a).toContain("It counts half, then a quarter, then nothing.");
      const stomped = plays(again(holding(["kickflip", "stomp"]), uid), ["stomp"]);
      expect(lineIn(game, stomped).cards).toHaveLength(0);
      expect(lastPoints(again(stomped, uid))).toBe(got[1]);
    },
  },
  "two-of-a-name": {
    says: "no",
    shows: "two Ollie Flips each add all their points; the first of them played again adds half",
    run: () => {
      const s = holding(["ollie_flip", "ollie_flip"]), [first, second] = inHand(game, s, "ollie_flip") as [number, number], whole = POOL.ollie_flip.points![0];
      const one = again(s, first), two = again(one, second);
      expect([lastPoints(one), lastPoints(two)]).toEqual([whole, whole]);
      expect(lastPoints(again(two, first))).toBe(Math.round(whole / 2));
    },
  },
  "fresh-after-a-ride": {
    says: "no",
    shows: "a Kickflip played, ridden on twice and played again adds half; landed, it adds all of it the turn after",
    run: () => {
      const s = holding(["kickflip"]), uid = inHand(game, s, "kickflip")[0]!, whole = POOL.kickflip.points![0];
      const up = marked(again(s, uid), { grip: 9 }), rode = rides(rides(up));
      expect(lastPoints(again(rode, uid))).toBe(Math.round(whole / 2));
      expect(lastPoints(again(lands(rode), uid))).toBe(whole);
    },
  },
  "half-of-one-symbol": {
    says: "yes",
    shows: "a Stalefish, one hand trick and one card, three times: twice it puts up the symbol, gives the Grip and draws; the third time none of it",
    run: () => {
      let s = holding(["stalefish"]);
      const uid = inHand(game, s, "stalefish")[0]!;
      const got = [1, 2, 3].map(() => {
        // Brought back to her hand, so that the count is of what it draws.
        const before = s, held = read(game, s).enc.piles.hand.filter((h) => (h.uid as number) !== uid).length;
        s = again(s, uid);
        return [barOf(s).hands - barOf(before).hands, lineIn(game, s).grip - lineIn(game, before).grip, read(game, s).enc.piles.hand.length - held];
      });
      expect(got).toEqual([[1, 1, 1], [1, 1, 1], [0, 0, 0]]);
    },
  },
  // ---- cards that are asked about ------------------------------------------------------------------------------------------------
  "board-up-and-the-line": {
    says: "fact",
    shows: "Board Up played alone: its Block, nothing in the line, nobody to land on; after an Ollie she may land",
    run: (a) => {
      const s = holding(["brace", "ollie"]), up = plays(s, ["brace"]), landings = (x: GameState): number => legal(x).filter((k) => k.startsWith("endTurn:land:")).length;
      expect(a).toContain(`gives its ${blockOf(up)} Block at once`);
      expect([lineIn(game, up).cards.length, barSize(barOf(up)), landings(up)]).toEqual([0, 0, 0]);
      expect(landings(plays(up, ["ollie"]))).toBe(1);
    },
  },
  "is-boneless-a-trick": {
    says: "no",
    shows: "over a line at ×2 its 4 add 4; fixed, they join the points and a hand trick is up, with its Grip",
    run: (a) => {
      const s = lined(holding(["boneless"]), 10, { spin: 2 }), up = plays(s, ["boneless"]);
      expect(barOf(up)).toEqual(barOf(s));
      expect(a).toContain(`its ${deals(up) - deals(s)} damage isn't multiplied`);
      const f = lined(holding(["boneless"], { fixed: [0] }), 10, { spin: 2 }), fixed = plays(f, ["boneless"]);
      expect([barOf(fixed).hands, lineIn(game, fixed).grip]).toEqual([1, 1]);
      expect(a).toContain(`its ${pointsOf(fixed) - pointsOf(f)} go to the line`);
      expect(deals(fixed)).toBe(Math.floor(pointsOf(fixed) * timesOf(fixed)));
    },
  },
  "points-when-the-bar-is-emptied": {
    says: "no",
    shows: "Powerslide and All In over two tricks: the cards and their points are there, the bar is empty and the line lands at ×1; a 360 after it multiplies them again",
    run: () => {
      const s = holding(["kickflip", "three_sixty", "powerslide", "bank_it", "frontside_180"]), up = plays(s, ["kickflip", "three_sixty"]);
      for (const k of ["powerslide", "bank_it"] as const) {
        const after = plays(up, [k]);
        expect(barSize(barOf(after))).toBe(0);
        expect(lineIn(game, after).cards.map((c) => c.key), k).toEqual(["kickflip", "three_sixty"]);
        expect(lineIn(game, after).cards.every((c, i) => c.points >= lineIn(game, up).cards[i]!.points), k).toBe(true);
        expect(pointsOf(after)).toBeGreaterThanOrEqual(pointsOf(up));
        expect([timesOf(up) > 1, timesOf(after)]).toEqual([true, 1]);
      }
      const slid = plays(up, ["powerslide"]);
      expect(deals(slid)).toBe(pointsOf(up));
      expect(deals(plays(slid, ["frontside_180"]))).toBeGreaterThan(pointsOf(up) + POOL.frontside_180.points![0]);
    },
  },
  "plus-by-a-name": {
    says: "fact",
    shows: "every card has a + by its name fixed and none plain; each then costs less or says something else, and none costs more or has less of anything printed; and it is fixed still in the next fight",
    run: () => {
      expect(game.words?.upgrade?.done).toBe("fixed");
      for (const k of CARD_KEYS) {
        const def = game.content.cards[card(k)]!, c = POOL[k], label = (tier: number): string => cardLabel({ name: def.name, tierMark: tierMark(game, def, tier) });
        expect([label(0), label(1)], k).toEqual([def.name, `${def.name}+`]);
        expect(c.cost[1] < c.cost[0] || textOf(k, 1) !== textOf(k, 0), k).toBe(true);
        expect(c.cost[1], k).toBeLessThanOrEqual(c.cost[0]);
        for (const n of [c.points, c.block, c.draw, c.energy, c.energyNext, c.scry]) if (n !== undefined) expect(n[1], k).toBeGreaterThanOrEqual(n[0]);
        for (const kind of KINDS) expect(c.symbols?.[1][kind] ?? 0, k).toBeGreaterThanOrEqual(c.symbols?.[0][kind] ?? 0);
      }
      const next = nextFight(game, wins(holding(["kickflip"], { fixed: [0] })), fight(AT_PLAIN));
      expect(Object.values(next.run.deck).filter((c) => c.tier > 0).map((c) => c.card)).toEqual([card("kickflip")]);
    },
  },
  // ---- foes --------------------------------------------------------------------------------------------------------------------------
  "nobody-hit-me-on-turn-one": {
    says: "fact",
    shows: "a new player's first run opens on the two who watch: turn 1 costs nothing and turn 2 does; each of the act's other first fights costs her on turn 1",
    run: () => {
      expect(newRun(game, { seed: seed(3), difficulty: "regular", profile: NEW_PROFILE }).run.coldOpen).toBe(fight(NEWCOMER));
      expect(newRun(game, { seed: seed(3), difficulty: "regular", profile: { ...NEW_PROFILE, runsPlayed: 1 } }).run.coldOpen).not.toBe(fight(NEWCOMER));
      expect(ACT1_ROOMS[NEWCOMER]).toEqual(["trooper", "trooper"]);
      const cost = (s: GameState): number => loses(s, rides(s)), first = at(NEWCOMER, STARTER, { keep: true });
      expect(cost(first)).toBe(0);
      expect(cost(rides(first))).toBeGreaterThan(0);
      for (const k of FIGHT_KEYS.filter((x) => FIGHTS[x]!.act === 1 && FIGHTS[x]!.first)) expect(hitsOn(at(k, STARTER, { keep: true })).length, k).toBeGreaterThan(1);
    },
  },
  "where-did-my-coin-go": {
    says: "fact",
    shows: "a Trooper's first move on a turn she lands: what gets past none, one and all of her Block goes in health and in coin alike; a Privateer's fee comes through any Block",
    run: (a) => {
      const s = edit(game, start({ foes: 1 }), (es) => void (es.run.gold = 99));
      const [him] = read(game, s).enc.enemies, move = game.content.enemies[him!.enemy]!.pattern.actions.find((x) => x.id === him!.intent!.action)!;
      expect([him!.enemy, a.includes(`as a Trooper's ${move.name} does`)]).toEqual([foe("trooper"), true]);
      const costs = (block: number): [number, number] => ((from) => ((to) => [loses(from, to), from.run.gold - to.run.gold])(lands(from)))(blockIs(lined(s, 1), block));
      const [health, coin] = costs(0);
      expect(health).toBeGreaterThan(1);
      expect(coin).toBe(health);
      expect(costs(1)).toEqual([health - 1, health - 1]);
      expect(costs(99)).toEqual([0, 0]);
      const seal = at("a2-seal", STARTER, { act: 2, gold: 99 }), walled = blockIs(lined(seal, 1), 999);
      expect(read(game, walled).enc.enemies.some((e) => e.enemy === foe("privateer"))).toBe(true);
      const charged = [1, 2].map((n) => Array.from({ length: n }).reduce<GameState>((x) => rides(blockIs(x, 999)), walled)).map((x) => [loses(walled, x), 99 - x.run.gold] as const);
      expect(charged.map(([health]) => health)).toEqual([0, 0]);
      expect(charged.at(-1)![1]).toBeGreaterThan(0);
    },
  },
  "a-seized-card": {
    says: "yes",
    shows: "a Wright takes a trick out of her discard pile; he falls, and it is in her discard pile as the next turn starts; won while he has it, it is in the next fight's deck",
    run: () => {
      const s = at("a1-hung", STARTER), up = plays(s, ["ollie_180", "ollie_flip"]), taken = lands(up);
      const held = lineIn(game, taken).seized;
      expect(held).toHaveLength(2);
      const { by, uid } = held[0]!, out = (x: GameState): boolean => read(game, x).enc.piles.exhausted.some((u) => (u as number) === uid);
      expect(out(taken)).toBe(true);
      expect(out(lands(lined(taken, 1), foes(taken).findIndex((f) => f !== by)))).toBe(true);
      const felled = lands(lined(edit(game, taken, (es) => void (es.enc.enemies.find((e) => (e.uid as number) === by)!.hp = 1)), 1), foes(taken).indexOf(by));
      expect([foes(felled).includes(by), out(felled)]).toEqual([false, false]);
      const { discard, unseen, window, hand } = read(game, felled).enc.piles;
      expect([...discard, ...unseen, ...window, ...hand.map((h) => h.uid)].map(Number)).toContain(uid);
      expect(deckOf(nextFight(game, wins(taken), fight(AT_PLAIN))).sort()).toEqual(deckOf(s).sort());
    },
  },
  "last-trick-wiped": {
    says: "fact",
    shows: "a Kickflip, a 360 and an Ollie ride past one Attendant's first move: the 360 is gone with its points and spins, the Ollie stays, and the deck has all three; landed, he takes nothing",
    run: (a) => {
      const deck = ["kickflip", "three_sixty", "ollie", "ollie", "ollie", "ollie"] as const, s = at("a1-marble", deck, { n: 1 });
      const [him] = read(game, s).enc.enemies, move = game.content.enemies[him!.enemy]!.pattern.actions.find((x) => x.id === him!.intent!.action)!;
      expect(a).toContain(`An Attendant's ${move.name} took it`);
      const up = marked(plays(s, ["kickflip", "three_sixty", "ollie"]), { grip: 9 }), next = rides(blockIs(up, 99));
      expect(lineIn(game, next).cards.map((c) => c.key)).toEqual(["kickflip", "ollie"]);
      expect(pointsOf(up) - pointsOf(next)).toBe(POOL.three_sixty.points![0]);
      expect(barOf(next).spin).toBe(0);
      expect(deckOf(next)).toEqual(deckOf(s));
      expect(read(game, next).enc.piles.exhausted).toEqual([]);
    },
  },
  "penance-counts": {
    says: "no",
    shows: "one Sister's first move after a landing: two Ollies and a Board Up add nothing to it, a trick one, two tricks two",
    run: (a) => {
      const s = plantHand(game, at("a1-first-bell", [...STARTER, "ollie_180", "ollie_flip"], { n: 1 }), ["ollie", "ollie", "brace", "ollie_180", "ollie_flip"]);
      const move = game.content.enemies[foe("sister")]!.pattern.actions[0]!;
      expect(move.name).toBe("Penance");
      const hit = (...keys: CardKey[]): number => ((up) => sum(hitsOn(up, `land:${foes(up)[0]}`)))(plays(s, keys));
      const least = hit("ollie");
      expect(hit("ollie", "ollie", "brace")).toBe(least);
      expect([hit("ollie", "ollie_180"), hit("ollie_180", "ollie_flip")]).toEqual([least + 1, least + 2]);
      expect(a).toContain("It hits you 1 more for each trick");
    },
  },
  "sergeant-down": {
    says: "no",
    shows: "in every room of Act 1 with a Sergeant a landing fells him alone: at one the fight is won, at the others both Troopers stand and hit",
    run: (a) => {
      const rooms = Object.keys(ACT1_ROOMS).filter((k) => ACT1_ROOMS[k]!.includes("sergeant" as FoeKey));
      const over = rooms.filter((k) => {
        const s = at(k, STARTER, { keep: true }), i = read(game, s).enc.enemies.findIndex((e) => e.enemy === foe("sergeant"));
        const up = lined(edit(game, s, (es) => void (es.enc.enemies[i]!.hp = 1)), 1), after = lands(up, i);
        if (after.screen.screen !== "encounter") return true;
        expect(foes(after), k).toHaveLength(2);
        expect(hitsOn(up, `land:${foes(up)[i]}`).length, k).toBeGreaterThanOrEqual(2);
        return false;
      });
      expect(rooms.length).toBeGreaterThan(1);
      expect(over).toEqual(["a1-sacks"]);
      expect(a).toContain(`Only at ${game.content.cases[fight("a1-sacks")]!.name} do`);
    },
  },
  // ---- the place's sign --------------------------------------------------------------------------------------------------------------
  "sign-not-done": {
    says: "fact",
    shows: "at each spot of Act 1 with a trick that pays, a plain landing that does none of it costs her no more health, coin or cards than with the sign gone, and hits as hard; at the Licensed of Act 2 each landing takes health until she has done what the sign says, and none after; and wherever landing takes health, the sign has its mark; from turn 2 the Gatehouse Clock takes health whether she did a trick or not, and the Reading Room a card that is left in her hand",
    run: () => {
      const clock = blockIs(rides(at("a1-clock", STARTER, { keep: true })), 900);
      for (const x of [clock, plays(clock, ["ollie"])]) expect(hp(x) - hp(rides(x))).toBeGreaterThan(0);
      const room = at("a1-under-hush", STARTER, { keep: true }), gone = (x: GameState): number => read(game, x).enc.piles.exhausted.length;
      expect(gone(rides(room))).toBe(gone(room) + 1);
      const paying = spotKeys().filter((k) => FIGHTS[k]!.act === 1 && rowOf(k)!.place !== true && rowOf(k)!.pays.length > 0);
      expect(paying.length).toBeGreaterThan(5);
      for (const k of paying) {
        const s = at(k, STARTER, { keep: true, gold: 50 }), at_ = foes(s).length - 1;
        const [here, gone] = [s, bare(s)].map((x) => lands(plays(marked(x, { spot: { ...lineIn(game, x).spot, bonus: false } }), ["ollie"]), at_)) as [GameState, GameState];
        expect(hp(here), k).toBeGreaterThanOrEqual(hp(gone));
        expect([here.run.gold, foeHp(here), deckOf(here)], k).toEqual([gone.run.gold, foeHp(gone), deckOf(gone)]);
      }
      const costly = spotKeys().filter((k) => rowOf(k)!.landCosts !== undefined);
      expect(costly.length).toBeGreaterThan(5);
      expect(costly.filter((k) => FIGHTS[k]!.act === 1)).toEqual([]);
      for (const k of costly) {
        // By the button, or hung beside what stands there: tags of the place's own, or the room's price tag.
        const { marks, tags = [], priced } = spotSign(k, true)!.figure;
        expect([...marks, ...tags.map((t) => t.mark), ...(priced === undefined ? [] : [{ does: "costs" }])].some((m) => m.does === "costs" || m.does === "hits"), k).toBe(true);
      }
      const s = at("a2-seal", STARTER, { act: 2, keep: true }), [him, other] = ["privateer", "front_trooper"].map((k) => read(game, s).enc.enemies.findIndex((e) => e.enemy === foe(k as FoeKey))) as [number, number];
      // What a landing on the trooper costs by the place alone: with the place's rule, less without it.
      const price = (x: GameState): number => loses(x, lands(lined(x, 1), other)) - loses(x, lands(lined(bare(x), 1), other));
      const again = lands(lined(s, 1), other), done = lands(lined(s, 1), him);
      expect([price(s) > 0, price(again) > 0, price(done), price(lands(lined(done, 1), other))]).toEqual([true, true, 0, 0]);
    },
  },
  "sign-went-dark": {
    says: "no",
    shows: "The Stair's one-trick landing with both Sisters up pays, and a second one does not; with one of them felled first it pays nothing; and of all the tricks of the first three acts a good many end like that",
    run: () => {
      const s = at("a1-pilgrims", STARTER, { keep: true }), state = (x: GameState): string => lineIn(game, x).spot.trick!.state, owed = (x: GameState): number => read(game, x).enc.bonusRewards.length;
      const one = (x: GameState): GameState => plays(edit(game, x, (es) => void (es.enc.player.energy = 9)), ["ollie_180"]);
      const did = lands(one(s));
      expect([state(did), owed(did)]).toEqual(["done", 1]);
      expect(owed(lands(one(did)))).toBe(1);
      // The first of them is felled by a plain card, for a landing of one trick is the trick itself.
      const felled = lands(plays(edit(game, s, (es) => void (es.enc.enemies[0]!.hp = 1)), ["ollie"]));
      expect([state(felled), owed(felled)]).toEqual(["gone", 0]);
      expect(owed(lands(one(felled)))).toBe(0);
      const tricks = spotKeys().filter((k) => rowOf(k)!.place !== true);
      expect(tricks.filter((k) => rowOf(k)!.allFight !== true).length).toBeGreaterThan(tricks.length / 4);
    },
  },
  "throw-and-double": {
    says: "fact",
    shows: "three landings, each the bigger, at the Sisters' stair: with the fight won a card goes out of the deck and no coin with it; the nave's reflection makes a second one of a card",
    run: () => {
      const stair = [1, 2, 3].reduce((x, n) => lands(lined(x, n)), at("a1-knees", STARTER, { keep: true }));
      expect(rowOf("a1-knees")!.pays).toEqual([{ pays: "throw" }]);
      expect(deckOf(stair)).toHaveLength(STARTER.length);
      const won = wins(stair), thrown = takesAll(won);
      expect(thrown.shown).toContain("remove");
      expect([thrown.after.run.gold, deckOf(thrown.after).length]).toEqual([won.run.gold, STARTER.length - 1]);
      const nave = rides(marked(plays(at("a1-marble", STARTER, { keep: true }), ["ollie_180", "ollie_flip", "five_o"]), { grip: 9 }));
      expect(rowOf("a1-marble")!.pays).toEqual([{ pays: "double" }]);
      const doubled = takesAll(wins(nave));
      expect(doubled.shown).toContain("copy");
      expect(deckOf(doubled.after).filter((c) => c === card("ollie_180"))).toHaveLength(2);
    },
  },
  "who-waits-at-the-gate": {
    says: "fact",
    shows: "two men sent home, on both settings: whichever boss of the act stands there with the answer's health off for each, and no other fight's foe has any off",
    run: (a) => {
      for (const difficulty of ["regular", "hard"] as const) {
        const s = fightOf(game, fight("a1-sacks"), STARTER, { difficulty }), i = read(game, s).enc.enemies.findIndex((e) => e.enemy === foe("sergeant"));
        const home = lands(lined(edit(game, s, (es) => void (es.enc.enemies[i]!.hp = 1)), 1), i);
        for (const boss of ["a1-boss", "a1-clock", "a1-giant"]) {
          const him = (x: GameState): number => Math.max(...foeHp(nextFight(game, x, fight(boss)))), off = him(fightOf(game, fight(AT_PLAIN), STARTER, { difficulty })) - him(home);
          expect(off % 2, boss).toBe(0);
          expect(a, `${boss} ${difficulty}`).toContain(difficulty === "hard" ? `or ${off / 2} on Hard` : `takes ${off / 2} health off him`);
        }
        expect(foeHp(nextFight(game, home, fight("a1-bridge")))).toEqual(foeHp(nextFight(game, s, fight("a1-bridge"))));
      }
    },
  },
  "no-way-back": {
    says: "no",
    shows: "over many maps of three acts every road goes on to a later row, and from a stop the ways open are its own roads alone",
    run: () => {
      for (const n of SEEDS)
        for (const actNo of [1, 2, 3] as const) {
          const { stops } = makeMap(game, runOf(n, actNo), actNo), by = new Map(stops.map((x) => [x.id, x]));
          for (const p of stops) for (const to of p.to) if (by.has(to)) expect(by.get(to)!.row, `seed ${n}, ${p.id} to ${to}`).toBeGreaterThan(p.row);
          const p = stops.find((x) => x.row === 2 && x.detour !== true)!;
          const open = legal(standsAt(n, actNo, p.id)).filter((k) => k.startsWith("travel:")).map((k) => k.slice(7));
          expect(open.sort()).toEqual([...p.to].sort());
        }
    },
  },
  // ---- the dark gods -------------------------------------------------------------------------------------------------------------------
  "any-four-pays": {
    says: "no",
    shows: "each of the four kinds, four of it landed, against a debt to each of the four gods in Act 1: it pays him whose kind it is and no other; owing one god twice, four of his pay one debt and the same again pay nothing",
    run: (a) => {
      for (const god of KINDS) {
        const s = owes([god]);
        expect(KINDS.filter((k) => paid(lands(lined(s, 1, { [k]: 4 }))).length > 0), god).toEqual([god]);
        expect(paid(lands(lined(s, 1, { [god]: 3 })))).toEqual([]);
      }
      const once = lands(lined(owes(["spin", "spin"]), 1, { spin: 4 }));
      expect([paid(once).length, paid(lands(lined(once, 1, { spin: 4 }))).length]).toEqual([1, 1]);
      expect(a).toMatch(/spins for the Carver, .*hand tricks for the Catch/);
    },
  },
  "second-hat-trick": {
    says: "fact",
    shows: "owing two gods, three kinds with both of theirs among them pay one; the same again pays nothing, in this fight and the next; four of the other's kind do; and it would have paid him the first time; in Act 2 those four pay nobody",
    run: () => {
      const s = owes(["spin", "flip"]), three: Partial<Bar> = { spin: 1, flip: 1, hands: 1 };
      const once = lands(lined(s, 1, three));
      expect(paid(once)).toHaveLength(1);
      expect(paid(lands(lined(once, 1, three)))).toHaveLength(1);
      const next = nextFight(game, wins(once), fight(AT_PLAIN));
      expect(paid(lands(lined(next, 1, three)))).toHaveLength(1);
      const left = debtIn(game, once).owed[0]!.god;
      expect(paid(lands(lined(once, 1, { [left]: 4 })))).toHaveLength(2);
      expect(paid(lands(lined(owes([left]), 1, three)))).toHaveLength(1);
      expect(paid(lands(lined(owes([left], 2), 1, { [left]: 4 })))).toEqual([]);
    },
  },
  "bailiff-and-winning": {
    says: "yes",
    shows: "everybody down but him and the fight goes on; felled, or paid, it is won; at either boss of Act 1 the boss falls and it is won with him standing",
    run: () => {
      const s = owes(["grind"]), [him] = his(s);
      const alone = lands(lined(edit(game, s, (es) => es.enc.enemies.forEach((e) => (e.hp = (e.uid as number) === him ? PLENTY : 1))), 20), foes(s).findIndex((f) => f !== him));
      expect([alone.screen.screen, foes(alone)]).toEqual(["encounter", [him]]);
      expect(lands(lined(alone, 1, { grind: 4 })).screen.screen).not.toBe("encounter");
      expect(lands(lined(alone, PLENTY * 2)).screen.screen).not.toBe("encounter");
      for (const [key, boss] of [["a1-boss", "pay_wagon"], ["a1-clock", "town_clock"], ["a1-giant", "giant"]] as const) {
        const up = at(key, STARTER, { debt: owing(["grind"]), keep: true }), men = read(game, up).enc.enemies.filter((e) => e.enemy === foe("unpaid")).map((e) => e.uid as number);
        // Nobody before the Wagon, so that a landing reaches it.
        const clear = edit(game, up, (es) => void ((es.enc.enemies = es.enc.enemies.filter((e) => !men.includes(e.uid))), (es.enc.enemies.find((e) => e.enemy === foe(boss))!.hp = 1)));
        const i = read(game, clear).enc.enemies.findIndex((e) => e.enemy === foe(boss)), over = lands(lined(clear, 1), i);
        expect(foes(clear), key).toContain(his(clear)[0]);
        expect([over.screen.screen === "encounter", debtRunOf(over.run)!.owed.length], key).toEqual([false, 1]);
      }
    },
  },
  "debt-into-the-next-act": {
    says: "fact",
    shows: "Act 1's boss beaten with a debt open, and it is there in Act 2; there four grinds do not pay it and one of each other beside them do; in Act 3 those do not and four of every kind do; his Bailiff's health in both acts",
    run: (a) => {
      const { stops } = makeMap(game, runOf(3), 1), last = stops.find((x) => x.to.length === 0)!, before = stops.find((x) => x.to.includes(last.id))!;
      let s = act(game, standsAt(3, 1, before.id, (r) => void (r.mech = { ...r.mech, debt: owing(["grind"])({ blessings: [], owed: [], letGo: [], seen: [], nextId: 1, offer: null, offers: [] }) as never })), `travel:${last.id}`).state;
      expect(his(s)).toHaveLength(1);
      s = wins(s);
      for (let i = 0; s.run.act === 1; i++) {
        if (i > 20) throw new Error("the act goes on");
        s = act(game, s, legal(s).find((k) => /^(skip|leave)/.test(k)) ?? legal(s)[0]!).state;
      }
      expect(debtRunOf(s.run)!.owed.map((x) => x.god)).toEqual(["grind"]);
      const two = owes(["grind"], 2);
      expect(paid(lands(lined(two, 1, { grind: 4 })))).toEqual([]);
      expect(paid(lands(lined(two, 1, { grind: 1, spin: 1, flip: 1 })))).toEqual([]);
      expect(paid(lands(lined(two, 1, { grind: 4, spin: 1, flip: 1, hands: 1 })))).toEqual([1]);
      expect([{ grind: 4, spin: 1, flip: 1, hands: 1 }, { grind: 4, spin: 4, flip: 4, hands: 4 }].map((bar) => paid(lands(lined(owes(["grind"], 3), 1, bar))))).toEqual([[], [1]]);
      const health = (actNo: ActNo): number => ((x) => read(game, x).enc.enemies.find((e) => (e.uid as number) === his(x)[0])!.hp)(fightOf(game, fight(AT_PLAIN), STARTER, { debt: owing(["grind"]), act: actNo }));
      expect(a).toContain(`${health(1)} health in Act 1, ${health(2)} in Act 2.`);
    },
  },
  "both-gifts": {
    says: "yes",
    shows: "at a Rest she takes one and then the other: two gifts, two debts, and in the next fights a Bailiff for each; at another Rest of the act none is offered, nor with eight held",
    run: (a) => {
      const s = atRest(3, 1), [first] = godsOffer(s);
      expect(godsOffer(s)).toHaveLength(2);
      const one = act(game, s, first!).state, [second] = godsOffer(one), both = act(game, one, second!).state, r = debtRunOf(both.run)!;
      expect([r.blessings.length, r.owed.length]).toEqual([2, 2]);
      expect(a).toContain("You can take two in an act and eight in a run.");
      expect(godsOffer(atRest(5, 1, (run) => void (run.mech = both.run.mech!)))).toEqual([]);
      const into = nextFight(game, on({ ...both.run, hp: 400, maxHp: 400 }), fight(AT_PLAIN));
      expect(new Set([...his(into), ...his(rides(into))]).size).toBe(2);
      const held = (n: number) => (run: RunState): void => void (run.mech = { ...run.mech, debt: { ...debtRunOf(both.run)!, blessings: Array.from({ length: n }, (_, i) => ({ id: ALL[i]!, god: "spin", act: 1, debt: i + 1 })), owed: [], offer: null, offers: [] } as never });
      expect([godsOffer(atRest(3, 3, held(8))).length, godsOffer(atRest(3, 3, held(7))).length > 0]).toEqual([0, true]);
    },
  },
  "gods-take-health": {
    says: "fact",
    shows: "in Act 4's Rest a blessing costs the health the answer says and no debt, and no Bailiff stands in the last fight for it; with six held it is a debt, with a Bailiff there",
    run: (a) => {
      const held = (n: number) => (run: RunState): void => void (run.mech = { ...run.mech, debt: { ...debtRunInit(game, run), blessings: Array.from({ length: n }, (_, i) => ({ id: ALL[i]!, god: "spin", act: 1 + Math.floor(i / 2), debt: i + 1 })), nextId: n + 1 } as never });
      const takes = (n: number): readonly [number, number] => {
        const s = standsAt(3, 4, makeMap(game, runOf(3, 4), 4).stops.find((x) => x.kind === "rest")!.id, held(n)), after = act(game, s, godsOffer(s)[0]!).state;
        return [s.run.hp - after.run.hp, debtRunOf(after.run)!.owed.length];
      };
      expect([takes(0), takes(5), takes(6)]).toEqual([[10, 0], [10, 0], [0, 1]]);
      expect(a).toContain("take 10 health for each blessing");
      expect(a).toContain("all eight");
    },
  },
  "gods-ask-again": {
    says: "yes",
    shows: "she walks on at a Rest and is asked at another; every Rest of three acts has an offer; so has the map after the first fight of Acts 2 and 3, and not after Act 1's",
    run: () => {
      const s = atRest(3, 1), walked = act(game, s, "mech:debt:walk").state;
      expect(godsOffer(walked)).toEqual([]);
      expect(godsOffer(atRest(5, 1, (run) => void (run.mech = walked.run.mech!)))).toHaveLength(2);
      for (const n of SEEDS) for (const actNo of [1, 2, 3] as const) {
        expect(godsOffer(atRest(n, actNo)), `seed ${n}, Act ${actNo}`).toHaveLength(2);
        const { stops } = makeMap(game, runOf(n, actNo), actNo), first = stops.find((x) => x.row === 0)!;
        expect(godsOffer(standsAt(n, actNo, first.id)).length, `seed ${n}, Act ${actNo}`).toBe(actNo === 1 ? 0 : 2);
      }
    },
  },
  "easier-on-regular": {
    says: "fact",
    shows: "every fight of the first three acts on both settings: the health standing there and all the hits of their first two turns; the share of her lost health each act's end gives back; and Hard's deck has the one card more",
    run: (a) => {
      const all = (difficulty: "regular" | "hard", acts: readonly number[]) => FIGHT_KEYS.filter((k) => acts.includes(FIGHTS[k]!.act)).map((k) => {
        const s = edit(game, fightOf(game, fight(k), STARTER, { difficulty, act: FIGHTS[k]!.act }), (es) => void (es.run.hp = es.run.maxHp = 9000));
        const foesHit = (x: GameState): number => sum(hitsOn(x).slice(1));
        return [sum(foeHp(s)), foesHit(bare(s)) + foesHit(bare(rides(s)))] as const;
      });
      const share = (i: 0 | 1, ...acts: readonly number[]): number => sum(all("regular", acts).map((x) => x[i])) / sum(all("hard", acts).map((x) => x[i]));
      expect(a).toContain("about two thirds of the health");
      expect(share(0, 1, 2, 3)).toBeGreaterThan(0.6);
      expect(share(0, 1, 2, 3)).toBeLessThan(0.7);
      expect(a).toContain("in Act 1 they hit about half as hard");
      // Its bosses hit by what she does, the same on both (`GUN`, `HAMMERS` and the hour, mechanics/line/spots-bosses.ts).
      expect(share(1, 1)).toBeGreaterThan(0.42);
      expect(share(1, 1)).toBeLessThan(0.58);
      expect(a).toContain("In Acts 2 and 3 their own hits are as hard as there");
      const theirs = Object.values(game.content.cases).filter((c) => c.act === 2 || c.act === 3).flatMap((c) => [c, ...c.waves].flatMap((w) => w.enemies.map((x) => game.content.enemies[x.enemy]!)));
      expect(theirs.length).toBeGreaterThan(60);
      const attacks = (e: Parameters<typeof opsIn>[0]) => [...opsIn(e)].filter((o) => o.op === "attack");
      for (const e of theirs) for (const m of e.pattern.actions) expect(attacks(m.effect), `${e.id}: ${m.name}`).toEqual(attacks(m.hardEffect ?? m.effect));
      for (const { into, share } of healsBetween(game)) expect(share.regular, `into Act ${into}`).toBeGreaterThan(share.hard);
      const pebbles = (difficulty: "regular" | "hard"): number => Object.values(newRun(game, { seed: seed(1), difficulty, profile: NEW_PROFILE }).run.deck).filter((c) => c.card === PEBBLE.id).length;
      expect([pebbles("regular"), pebbles("hard")]).toEqual([0, 1]);
    },
  },
};

const ALL = ["frenzy", "edge", "bloodIn", "callus", "overgrowth", "regrowth", "more", "again"] as const satisfies readonly BlessingId[];
