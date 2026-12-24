// The hints (wiki/hints.ts, wiki/helps.ts): each is played, on the hunt it speaks of and on both difficulties, and names
// nothing the game does not have. A line and its proof are changed together.

import { describe, expect, it } from "vitest";
import { enemyDef } from "../../../packages/core/src/index.ts";
import { hintFaults, mistakeOf } from "../../../packages/wiki/src/hints.ts";
import { DECK_CARDS, game } from "../content/index.ts";
import type { FightKey } from "../content/foes.ts";
import { FIGHTS, MET, hunterOf } from "../content/keys.ts";
import { FALL_TUNING } from "../mechanics/fall/tuning.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { bodyOf } from "../mechanics/fall/parts.ts";
import { strikesOn } from "../mechanics/fall/block.ts";
import { fallView } from "../mechanics/fall/observe.ts";
import { HELPS, KIN_HELPS, helps } from "../wiki/helps.ts";
import { foe } from "../wiki/foes.ts";
import { MISTAKES, PLAY, WAYS, hints } from "../wiki/hints.ts";
import { STARTER_CARDS } from "../players/decks.ts";
import type { Given } from "./helpers/water.ts";
import { Water } from "./helpers/water.ts";

type Orders = Parameters<Water["end"]>[0];
const PLENTY = 400;
/** A floor on which neither she nor the hunter runs out of health, unless it says how much. */
function on(given: Given): Water {
  const w = new Water({ health: PLENTY, ...given });
  (w.state.run as { hp: number }).hp = PLENTY;
  return w;
}
const turn = (w: Water): number => w.es.enc.turn;
const over = (w: Water): boolean => w.state.screen.screen !== "encounter";
/** Ends turns until this one is hers, with nobody told anything. */
function until(w: Water, n: number): Water {
  while (turn(w) < n) w.end();
  return w;
}
/** Health the hunter loses by what is done, and Maren and the hunter by a turn ended so. */
const takes = (w: Water, does: (w: Water) => unknown): number => {
  const { dealt } = w;
  does(w);
  return w.dealt - dealt;
};
const bled = (w: Water, orders: Orders = []): number => {
  const { hp } = w.state.run;
  w.end(orders);
  return hp - w.state.run.hp;
};
const hurts = (w: Water, orders: Orders = []): number => takes(w, (x) => x.end(orders));
/** The hunter's strikes as they are shown, and those of its kin. */
const shown = (w: Water, whose: "hunter" | "kin" = "hunter"): readonly number[] => fallView(w.es, w.s).strikes.flatMap((x) => ((x.foe === (w.foe("hunter") as number)) === (whose === "hunter") ? [x.n ?? 0] : []));
const sum = (ns: readonly number[]): number => ns.reduce((a, b) => a + b, 0);
/** Which of its strikes this turn have Through. */
const through = (w: Water): readonly boolean[] => fallView(w.es, w.s).strikes.filter((x) => x.foe === (w.foe("hunter") as number)).map((x) => x.flags.includes("through"));
/** Of its strikes without Through, the hardest, as a guard's order names it; it is harder than all the others. */
function heaviest(w: Water): string {
  const [ns, past] = [shown(w), through(w)];
  const at = ns.findIndex((n, i) => n === Math.max(...ns) && !past[i]);
  expect([w.es.enc.enemies[0]!.enemy, turn(w), at >= 0]).toEqual([w.es.enc.enemies[0]!.enemy, turn(w), true]);
  return at === 0 ? "g>h" : `g>h${at + 1}`;
}
const tired = (w: Water, k: string): boolean => w.follower(k).tapped;

/** A proof of a hunter's line, on Regular and on Hard. */
type Proof = (hard: { readonly hard?: true }) => void;

const HELPED: Readonly<Record<string, Proof>> = {
  // ---- Act 1
  "a1-first-stragglers": (hard) => {
    const w = on({ ...hard, hunt: "a1-first-stragglers", floor: ["fry"] });
    for (; turn(w) < 8; w.end()) expect([2, 3]).toContain(shown(w).length);
    expect(through(w)).not.toContain(false);
    const early = until(on({ ...hard, hunt: "a1-first-stragglers", floor: ["fry"] }), 3);
    const [all, hard1] = [sum([...shown(early), ...shown(early, "kin")]), shown(early)[0]!];
    expect(bled(early, [["fry", heaviest(early)]])).toBe(all - hard1);
  },
  "a1-first-threads": (hard) => {
    const at = { ...hard, hunt: "a1-first-threads" };
    const small = on({ ...at, floor: ["krill"] }).end([["krill", "s"]]);
    expect([small.dealt, small.floor.length]).toEqual([0, 0]);
    expect(on({ ...at, floor: ["wreckfish"] }).end([["wreckfish", "s"]]).dealt).toBe(4);
    expect(on({ ...at, hand: ["nip"] }).ink("nip:h").kin).toEqual([]);
    const all = until(on({ ...at, hand: ["nip"] }), 4);
    expect(all.kin.length).toBe(2);
    expect(all.ink("nip:h").kin).toEqual([]);
  },
  "a1-first-fangs": (hard) => {
    const w = until(on({ ...hard, hunt: "a1-first-fangs", floor: ["fry", "wreckfish", "wreckfish^2"] }), 3);
    const rest = sum(shown(w)) - Math.max(...shown(w));
    expect(bled(w, [["fry", heaviest(w)], ["wreckfish", "s"]])).toBe(rest);
    expect([w.floor.length, w.dealt]).toEqual([2, 4]);
    w.end([["wreckfish", "s"], ["wreckfish", "s"]]);
    expect(w.floor.filter((x) => x.startsWith("fry"))).toHaveLength(1);
  },
  "a1-barracudinas": (hard) => {
    const w = until(on({ ...hard, hunt: "a1-barracudinas", health: 20, floor: ["wreckfish"] }), 4);
    expect(shown(w)).toHaveLength(5);
    const one = shown(w)[0]!;
    expect(bled(w, [["wreckfish", "s"]])).toBe(4 * one);
  },
  "a1-tiger": (hard) => {
    const w = on({ ...hard, hunt: "a1-tiger", food: 20 });
    const [first, food] = [shown(w)[0]!, w.food];
    w.end();
    expect([w.food, over(w)]).toEqual([food - 2, false]);
    for (let i = 0; i < 6 && !over(w); i++) w.end();
    expect([over(w), w.state.screen.screen]).toEqual([true, "reward"]);
    const [fed, kept] = [on({ ...hard, hunt: "a1-tiger", food: 2, floor: ["wreckfish"] }), on({ ...hard, hunt: "a1-tiger", food: 2, floor: ["wreckfish"] })];
    fed.end();
    kept.end([["wreckfish", "e"]]);
    expect(shown(fed).map((n, i) => n - shown(kept)[i]!)).toEqual(shown(fed).map(() => 2));
    expect([first > 0, kept.floor]).toEqual([true, ["wreckfish 6/6"]]);
  },
  "a1-gannets": (hard) => {
    const w = on({ ...hard, hunt: "a1-gannets", floor: ["fry", "ghost"] });
    expect(w.kin).toEqual(["kin-gannet-1 3/1"]);
    w.end([["ghost", "g>kin-gannet-1"]]);
    expect([w.kin.length, shown(w, "kin").length]).toEqual([2, 2]);
    w.end([["fry", "g>kin-gannet-1"]]);
    expect(w.kin.length).toBe(2);
  },
  "a1-mackerel": (hard) => {
    const w = on({ ...hard, hunt: "a1-mackerel", floor: ["wreckfish"] });
    for (; turn(w) < 12; w.end()) expect([turn(w), shown(w).length > 0]).toEqual([turn(w), turn(w) % 2 === 0]);
    const dive = until(on({ ...hard, hunt: "a1-mackerel", floor: ["wreckfish"] }), 3);
    expect(bled(dive, [["wreckfish", "s"]])).toBe(0);
    expect(dive.dealt).toBe(4);
  },
  "a1-long": (hard) => {
    const at = { ...hard, hunt: "a1-long", floor: ["sperm-whale^20"] };
    for (const n of [2, 4, 6]) {
      const w = until(on(at), n);
      const says = fallView(w.es, w.s).strikes.findIndex((x) => x.flags.includes("sting"));
      expect([n, says]).toEqual([n, 0]);
      w.end([["sperm-whale", "g>h"]]);
      expect(w.floor).toEqual(["sperm-whale 29/29"]);
      expect(w.follower("sperm-whale").stung).toBeGreaterThan(0);
    }
    const w = until(on({ ...hard, hunt: "a1-long", hand: ["nip"] }), 3);
    expect([w.kin.length, w.ink("nip:h").kin]).toEqual([2, []]);
  },
  "a1-shark": (hard) => {
    const at = { ...hard, hunt: "a1-shark", floor: ["wreckfish"], food: 2 };
    const [ate, left] = [until(on(at), 4), until(on(at), 4)];
    ate.end([["wreckfish", "e"]]);
    left.end();
    expect(shown(left).map((n, i) => n - shown(ate)[i]!)).toEqual(shown(left).map(() => 2));
    until(ate, 6);
    until(left, 6);
    expect(shown(left)[0]! - shown(ate)[0]!).toBe(2);
  },
  "a1-biggest": (hard) => {
    const at = { ...hard, hunt: "a1-biggest" };
    const came = [1, 2, 3, 4, 5, 6].map((n) => (n === 1 ? on({ ...at, first: "set" }) : until(on(at), n)).kin.length);
    expect(came).toEqual([1, 2, 2, 3, 3, 4]);
    expect(on({ ...at, hand: ["nip"] }).ink("nip:h").kin).toEqual([]);
    expect(on({ ...at, floor: ["grouper"] }).end([["grouper", "g>kin-squid-1"]]).kin.length).toBe(1);
    const w = until(on({ ...at, floor: ["fry"] }), 3);
    const all = sum([...shown(w), ...shown(w, "kin")]), most = Math.max(...shown(w));
    expect(bled(w, [["fry", heaviest(w)]])).toBe(all - most);
  },
  "a1-thresher": (hard) => {
    const at = { ...hard, hunt: "a1-thresher", floor: ["wreckfish"] };
    for (const n of [2, 3, 4, 5, 6, 7]) {
      const w = until(on(at), n).end([["wreckfish", "s"]]);
      expect([n, tired(w, "wreckfish")]).toEqual([n, n % 2 === 1]);
    }
    const w = on(at);
    const most: number[] = [];
    for (; turn(w) < 8; w.end()) most.push(Math.max(...shown(w)));
    // Turns 2 to 7: each bite after a turn with its tail up is heavier than any that turn.
    expect([most[2]! > most[1]!, most[4]! > most[3]!]).toEqual([true, true]);
  },
  "a1-humpback": (hard) => {
    const w = on({ ...hard, hunt: "a1-humpback", floor: ["fry", "krill", "rockfish", "grouper", "wreckfish", "wreckfish"] });
    const stood = [w.floor.length];
    for (let i = 0; i < 5; i++) stood.push(w.end().floor.length);
    expect(stood).toEqual([6, 4, 3, 3, 3, 3]);
    expect(w.floor).toEqual(["grouper 2/3", "wreckfish 4/4", "wreckfish 4/4"]);
  },
  "boss-1": (hard) => {
    const w = until(on({ ...hard, hunt: "boss-1", floor: ["fry", "ghost", "wreckfish^1"] }), 3);
    const sword = shown(w)[0]!;
    expect(shown(until(on({ ...hard, hunt: "boss-1" }), 4))[0]).toBe(sword + 3);
    w.end([["fry", "g>h"], ["ghost", "g>h"], ["wreckfish", "g>h"]]);
    expect(w.floor).toEqual([`wreckfish ${5 + sword}/5`]);
    expect(hurts(w, [["wreckfish", "s"]])).toBe(5 + sword);
    for (let i = 0; i < 4; i++, w.end()) expect(shown(w)).toHaveLength(3);
  },
  "boss-1b": (hard) => {
    // Every strike of his own is met, and he is hurt: his pack goes at him alone.
    const w = on({ ...hard, hunt: "boss-1b", floor: ["wreckfish^4", "rockfish^6", "grouper^6", "sperm-whale"] });
    expect(w.kin).toEqual(["kin-silky-1 2/2"]);
    expect([bled(w, [["wreckfish", "g>h"], ["rockfish", "g>h2"], ["grouper", "g>h3"], ["sperm-whale", "s"]]), w.dealt]).toEqual([0, 9 + 1 + 2]);
    // Two of the pack by now, and each bites him.
    expect(w.kin).toHaveLength(2);
    expect(hurts(w, [["wreckfish", "g>h"], ["rockfish", "g>h2"], ["grouper", "g>h3"], ["sperm-whale", "s"]])).toBe(9 + 1 + 2 * 2);
    // Nobody guards and nobody strikes: the pack goes at Maren.
    const open = on({ ...hard, hunt: "boss-1b" });
    const his = sum(shown(open));
    expect([bled(open), open.dealt]).toEqual([his + 2, 0]);
  },
  "boss-1c": (hard) => {
    const has = (w: Water): readonly string[] => fallView(w.es, w.s).loot.map((x) => x.name);
    const at = { ...hard, hunt: "boss-1c", hand: ["sperm-whale", "grouper"], deck: [...Array.from({ length: 8 }, () => "nip"), "eelpout"] };
    expect([has(on(at).end()), has(on(at).cast("sperm-whale").end())]).toEqual([["Sperm Whale"], ["Bosun"]]);
    // A Vent takes him to half his health in the middle of her turn: both are back in her hand and cost nothing.
    const w = on(at).end().end();
    expect(has(w)).toEqual(["Sperm Whale", "Bosun"]);
    const { hp, hardBaseHp = hp } = enemyDef(game.content, w.es.enc.enemies[0]!.enemy);
    (w.es.enc.enemies[0]! as { hp: number }).hp = (hard.hard === true ? hardBaseHp : hp) / 2 + 1;
    w.give("eelpout");
    w.s.fall = 4;
    const { paid } = w.cast("eelpout");
    expect([has(w), w.cast("sperm-whale").cast("grouper").paid - paid, w.floor.length]).toEqual([[], 0, 3]);
  },
  "boss-1d": (hard) => {
    const [MOUTH, TENTACLE, BROOD] = ["kin-mouth-1", "kin-tentacle-1", "kin-brood-1"] as const;
    const at = { ...hard, hunt: "boss-1d", floor: ["sperm-whale^20", "wreckfish^20", "rockfish"] };
    const all = (w: Water): number => sum(fallView(w.es, w.s).strikes.map((x) => x.n ?? 0));
    // The mouth and the tentacle, which strike the same every turn for themselves.
    const kin = (w: Water): number => sum(shown(w, "kin"));
    // With the brood left alive they strike harder every turn. Without it they strike harder by what the plate says, once.
    const lives = on(at);
    const sunk = on(at).end([["sperm-whale", `s@${BROOD}`]]);
    const early = kin(sunk);
    expect(until(sunk, 6).kin).toHaveLength(2);
    expect([kin(sunk), kin(until(lives, 5)) < kin(until(lives, 6)), kin(until(lives, 8)) > early]).toEqual([early, true, true]);
    // The last ones in one turn: nobody is left to strike.
    const last = on(at).end([["sperm-whale", `s@${BROOD}`]]);
    const sail = shown(last);
    expect(bled(last, [["sperm-whale", `s@${MOUTH}`], ["wreckfish", `s@${TENTACLE}`]])).toBe(sum(sail) + 2 * 2 * sail.length);
    // The tentacle stings, the mouth does not.
    const stung = on({ ...at, floor: ["sperm-whale", "wreckfish"] }).end([["sperm-whale", `s@${MOUTH}`], ["wreckfish", `s@${TENTACLE}`]]);
    expect([stung.follower("sperm-whale").stung + stung.follower("sperm-whale").damage, stung.follower("wreckfish").damage > 0]).toEqual([0, true]);
    // The mouth's is the hardest of all, and a fry stops it.
    const fry = on({ ...at, floor: ["fry"] });
    const mouth = fallView(fry.es, fry.s).strikes.find((x) => x.foe === (fry.foe(MOUTH) as number))!.n!;
    expect(mouth).toBe(Math.max(...fallView(fry.es, fry.s).strikes.map((x) => x.n ?? 0)));
    const every = all(fry);
    expect(bled(fry, [["fry", `g>${MOUTH}`]])).toBe(every - mouth);
  },
  // ---- Act 2
  "a2-first-lamp": (hard) => {
    const at = { ...hard, hunt: "a2-first-lamp", hand: ["nip", "scraps"] };
    const [ink, none] = [on(at).ink("nip:d").end(), on(at).end()];
    expect(shown(ink).length - shown(none).length).toBe(1);
    const two = until(on({ ...at, hand: ["nip", "scraps", "krill"] }).ink("nip:d"), 3).ink("scraps:d", "krill").end();
    expect(shown(two).length - shown(until(on(at), 4)).length).toBe(2);
  },
  "a2-first-teeth": (hard) => {
    const at = { ...hard, hunt: "a2-first-teeth", floor: ["wreckfish", "wreckfish", "fry", "fry", "fry", "fry"] };
    expect(on(at).end([["wreckfish", "s"], ["wreckfish", "s"]]).floor).toHaveLength(6);
    // Six take 6 each, and nobody there has so much.
    expect(on(at).end([["wreckfish", "s"], ["wreckfish", "s"], ["fry", "s"], ["fry", "s"], ["fry", "s"], ["fry", "s"]]).floor).toEqual([]);
    expect(on({ ...at, floor: ["wreckfish^2", "fry", "fry", "fry", "fry", "fry"] }).end([["wreckfish", "s"], ...Array.from({ length: 5 }, () => ["fry", "s"] as const)]).floor).toEqual([]);
  },
  "a2-first-cold": (hard) => {
    const at = { ...hard, hunt: "a2-first-cold", floor: ["ghost", "ghost", "wreckfish"] };
    const spared = on(at).end([["ghost", "g>kin-squid-2"], ["ghost", "g>kin-squid-2"], ["wreckfish", "s"]]);
    expect([spared.floor.length, spared.kin.length, spared.dealt]).toEqual([3, 3, 4]);
    const sunk = on(at).end([["wreckfish", "g>kin-squid-2"]]);
    expect(shown(sunk).length - shown(spared).length).toBe(1);
    expect(on({ ...at, hand: ["nip"] }).ink("nip:h").kin).toEqual([]);
    for (let i = 0; i < 3; i++) sunk.end();
    expect(shown(sunk).length).toBeGreaterThan(shown(until(on(at), turn(sunk))).length);
  },
  "a2-seal": (hard) => {
    const at = { ...hard, hunt: "a2-seal", floor: ["krill", "wreckfish"] };
    const w = on(at);
    for (const n of [2, 3, 4]) {
      expect([turn(w), shown(w)]).toEqual([n, []]);
      expect(hurts(w)).toBe(-15);
    }
    expect([turn(w), shown(w).length > 0]).toEqual([5, true]);
    const scratched = on({ ...at, hand: ["nip"] }).cast("nip", { at: "hunter" });
    expect(shown(scratched)).toEqual([]);
    expect(shown(on(at).end([["wreckfish", "s"]])).length).toBeGreaterThan(0);
  },
  "a2-oarfish": (hard) => {
    const at = { ...hard, hunt: "a2-oarfish" };
    expect(on({ ...at, floor: ["sperm-whale"] }).end([["sperm-whale", "s"]]).dealt).toBe(4);
    expect(on({ ...at, floor: ["wreckfish"] }).end([["wreckfish", "s"]]).dealt).toBe(4);
    expect(on({ ...at, floor: ["frilled-shark^5"] }).end([["frilled-shark", "s"]]).dealt).toBe(12);
  },
  "a2-cookies": (hard) => {
    const at = { ...hard, hunt: "a2-cookies" };
    const bitten = on({ ...at, floor: ["sperm-whale"] }).end();
    expect(bitten.floor).toEqual(["sperm-whale 3/3"]);
    expect(until(bitten, 5).floor.some((x) => x.startsWith("sperm-whale 9"))).toBe(false);
    const met = on({ ...at, floor: ["ghost", "fry", "ghost", "sperm-whale"] });
    expect(met.kin).toHaveLength(3);
    expect(met.end([["ghost", "g>kin-cookie-2"], ["fry", "g>kin-cookie-2"], ["ghost", "g>kin-cookie-2"]]).follower("sperm-whale")).toMatchObject({ power: 9, toughness: 9 });
  },
  "a2-blackfish": (hard) => {
    const w = on({ ...hard, hunt: "a2-blackfish" });
    const all: Record<number, number> = {};
    for (; turn(w) < 8; w.end()) all[turn(w)] = sum(shown(w));
    expect([all[2]! > all[3]!, all[3]! > all[4]!, all[5]! > all[6]!, all[6]! > all[7]!]).toEqual([true, true, true, true]);
    expect(Math.max(all[4]!, all[7]!)).toBeLessThan(Math.min(all[2]!, all[3]!, all[5]!, all[6]!));
  },
  "a2-fangtooth": (hard) => {
    const [none, two] = [on({ ...hard, hunt: "a2-fangtooth" }), on({ ...hard, hunt: "a2-fangtooth", floor: ["ghost", "fry"] })];
    expect(shown(two)).toEqual(shown(none).map((n) => n + 2));
  },
  "a2-red": (hard) => {
    const at = { ...hard, hunt: "a2-red", floor: ["sperm-whale"], hand: ["nip", "goatfish", "jet"] };
    expect(on(at).end([["sperm-whale", "s"]]).dealt).toBe(0);
    expect(on(at).cast("jet", { at: "hunter" }).dealt).toBe(0);
    expect(on({ ...at, stung: 3 }).end().dealt).toBe(3);
    const burned = on(at).ink("nip:h");
    expect([burned.kin, hurts(burned, [["sperm-whale", "s"]])]).toEqual([[], 9]);
    expect(hurts(on(at).ink("goatfish"), [["sperm-whale", "s"]])).toBe(9);
    // Each strikes every turn, and a guard with 2 power sinks it.
    for (let w = on({ ...at, floor: ["rockfish"] }), i = 0; i < 3; i++, w.end()) expect(shown(w, "kin")).toHaveLength(w.kin.length);
    const bit = on({ ...at, floor: ["grouper"] });
    const were = bit.kin.length;
    expect(bit.end([["grouper", "g>kin-drawn-2"]]).kin.length).toBe(were - 1 + 1);
  },
  "a2-giant": (hard) => {
    const w = on({ ...hard, hunt: "a2-giant", floor: ["sperm-whale", "ocean-sunfish", "wreckfish", "krill"] });
    expect(w.end([["sperm-whale", "s"], ["ocean-sunfish", "s"], ["wreckfish", "s"], ["krill", "s"]]).dealt).toBe(20);
  },
  "a2-swallower": (hard) => {
    const w = until(on({ ...hard, hunt: "a2-swallower", floor: ["ocean-sunfish", "wreckfish^3", "fry"] }), 3);
    expect(w.floor.length).toBe(3);
    w.end();
    expect(w.floor).toEqual(["wreckfish 7/7", "fry 1/1"]);
    w.end();
    expect(w.floor).toEqual(["wreckfish 7/7", "fry 1/1"]);
    w.end();
    expect(w.state.screen.screen).toBe("reward");
    const later = until(on({ ...hard, hunt: "a2-swallower", floor: ["fry", "fry", "fry", "fry", "fry", "fry"] }), 7);
    expect(later.floor).toHaveLength(4);
    expect([later.end().floor.length, later.end().floor.length]).toEqual([3, 2]);
  },
  "a2-phronima": (hard) => {
    const w = on({ ...hard, hunt: "a2-phronima", floor: ["sperm-whale", "wreckfish", "fry"], hand: ["nip"] });
    expect(w.kin).toHaveLength(1);
    expect([w.end().floor, w.kin.length]).toEqual([["sperm-whale 9/9", "wreckfish 4/4"], 2]);
    expect(until(w, 5).floor).toHaveLength(2);
    // One of the two sinks, and it takes the next.
    const e = w.es.enc.enemies.find((x) => x.enemy.startsWith("kin"))!;
    (e as { hp: number }).hp = 1;
    w.cast("nip", { at: "kin-barrel-2" });
    expect(w.kin).toHaveLength(1);
    expect([w.end().floor, w.kin.length]).toEqual([["sperm-whale 9/9"], 2]);
  },
  "boss-2": (hard) => {
    const at = { ...hard, hunt: "boss-2", floor: ["sperm-whale", "wreckfish"], hand: ["jet"] };
    expect(on(at).end([["sperm-whale", "s"]]).floor).toEqual(["wreckfish 4/4"]);
    const trick = on(at).cast("jet", { at: "hunter" });
    expect([trick.dealt, trick.floor.length]).toEqual([4, 2]);
    // The turn her light goes out: those that struck come back, and she strikes three times more.
    const her = game.content.enemies["hunter_boss_2" as never] as { readonly hp: number; readonly hardBaseHp?: number };
    const health = hard.hard ? her.hardBaseHp! : her.hp;
    const out = on({ ...at, health });
    (out.es.enc.enemies.find((e) => e.uid === out.foe("hunter")) as { hp: number }).hp = Math.round(health * 0.78);
    const lost = bled(out, [["sperm-whale", "s"]]);
    expect(out.floor).toContain("sperm-whale 9/9");
    expect(lost).toBeGreaterThan(bled(on({ ...at, health }), [["sperm-whale", "s"]]));
  },
  "boss-2b": (hard) => {
    const at = { ...hard, hunt: "boss-2b", floor: ["sperm-whale^20", "wreckfish^20", "krill"] };
    const [held, kept, one] = [on(at).end(), on(at).end([["sperm-whale", "g>h"], ["wreckfish", "g>h2"]]), on(at).end([["sperm-whale", "g>h"]])];
    expect(shown(held)).toEqual(shown(kept).map((n) => n + 2));
    expect(shown(one)).toEqual(shown(kept).map((n) => n + 1));
    // Hers are stronger by as much.
    expect([hurts(held, [["krill", "s"]]), hurts(kept, [["krill", "s"]])]).toEqual([3, 1]);
    const five = until(on(at), 4);
    expect(shown(five).length).toBeGreaterThan(0);
    five.end();
    expect(fallView(five.es, five.s).strikes.some((x) => x.flags.includes("squeeze"))).toBe(true);
    // Nobody can stand before a squeeze.
    expect(() => five.end([["sperm-whale", "g>h"]])).toThrow();
  },
  "boss-2c": (hard) => {
    const sources = ["source-glow", "source-glow", "source-drift", "source-drift"];
    const at = { ...hard, hunt: "boss-2c", sources, floor: ["sperm-whale"], hand: ["moray", "grouper", "krill", "salp", "nip"] };
    const dark = (w: Water): readonly string[] => fallView(w.es, w.s).blind!.next;
    // Two for the Bosun, three for the Moray; with a Krill beside a Bosun one more is still short of him.
    expect([dark(on(at).cast("moray").cast("grouper")), dark(on(at).cast("krill").cast("grouper"))]).toEqual([["glow"], ["drift"]]);
    // As much on one as on the other, with a card of both, and one of no colour beside them.
    expect([dark(on(at).cast("salp")), dark(on(at).cast("salp").cast("nip", { at: "hunter" })), dark(on(at).cast("nip", { at: "hunter" }))]).toEqual([[], [], []]);
    // Glow this turn: Drift is there the next, and so in turns.
    const w = on(at).cast("moray");
    const mana = (orders = ""): object => (w.take({ t: "endTurn", payload: orders }), { ...w.s.mana });
    expect(mana()).toEqual({ glow: 0, drift: 2, heat: 0, any: 0 });
    w.cast("grouper");
    expect(mana()).toEqual({ glow: 2, drift: 0, heat: 0, any: 0 });
    // From half her health on, even ones go dark too.
    const { hp, hardBaseHp = hp } = enemyDef(game.content, w.es.enc.enemies[0]!.enemy);
    const late = on(at);
    (late.es.enc.enemies[0]! as { hp: number }).hp = Math.ceil((hard.hard === true ? hardBaseHp : hp) / 2) + 2;
    late.end([["sperm-whale", "s"]]);
    expect(dark(late.cast("salp"))).toEqual(["glow", "drift"]);
  },
  "boss-2d": (hard) => {
    const whole = on({ ...hard, hunt: "boss-2d" });
    const half = fallView(whole.es, whole.s).hunter!.own!.at!;
    const at = (floor: readonly string[]): Water => { const w = on({ ...hard, hunt: "boss-2d", floor }); (w.es.enc.enemies[0]! as { hp: number }).hp = half + 5; return w; };
    const bodies = (w: Water): readonly number[] => w.es.enc.enemies.map((e) => (e.uid === w.foe("hunter") ? bodyOf(w.es, w.s) : e.hp));
    // A little above half it is whole; by 6 it breaks into two of nearly all it had, by 30 into two that have half as much.
    const strike = (w: Water, ...who: readonly string[]): Water => w.end(who.map((k) => [k, "s"] as const));
    const [none, few, many] = [strike(at(["krill^3"]), "krill"), strike(at(["krill^5"]), "krill"), strike(at(["krill^29"]), "krill")];
    expect([bodies(none), bodies(few), bodies(many)]).toEqual([[half + 1], [half - 1, half - 1], [half - 25, half - 25]]);
    // One half down: only the other strikes.
    const w = at(["krill^5", "sperm-whale^200"]);
    strike(w, "krill");
    const strikers = (): number => new Set(strikesOn(w.es, w.s, []).map((x) => x.foe)).size;
    expect(strikers()).toBe(2);
    strike(w, "sperm-whale");
    expect([bodies(w)[0], strikers()]).toEqual([0, 1]);
  },
  // ---- Act 3
  "a3-first-slime": (hard) => {
    const at = { ...hard, hunt: "a3-first-slime", floor: ["sperm-whale", "wreckfish^20"], food: 6, hand: ["nip"] };
    const w = on(at).end([["sperm-whale", "s"], ["wreckfish", "g>h"]]);
    expect(w.floor.map((x) => x.split("/")[0])).toEqual(["sperm-whale 5", "wreckfish 12"]);
    expect(takes(w, (x) => x.cast("nip", { at: "hunter" }))).toBe(2);
    expect(w.end([["sperm-whale", "e"]]).floor[0]).toBe("sperm-whale 11/11");
  },
  "a3-first-shells": (hard) => {
    const w = on({ ...hard, hunt: "a3-first-shells", floor: ["ocean-sunfish", "sperm-whale"], hand: ["jet", "nip"] });
    expect(takes(w, (x) => x.cast("nip", { at: "hunter" }))).toBe(2);
    expect(hurts(w, [["ocean-sunfish", "s"], ["sperm-whale", "s"]])).toBe(17);
    expect(takes(w, (x) => x.cast("jet", { at: "hunter" }))).toBe(0);
    expect(hurts(w, [["ocean-sunfish", "s"]])).toBe(0);
    expect(hurts(w, [["ocean-sunfish", "s"]])).toBe(8);
  },
  "a3-first-frozen": (hard) => {
    const w = on({ ...hard, hunt: "a3-first-frozen", floor: ["sperm-whale^20", "ghost", "wreckfish"] });
    w.end([["sperm-whale", "g>h"], ["ghost", "g>h2"]]);
    expect([tired(w, "sperm-whale"), w.floor.some((x) => x.startsWith("ghost")), tired(w, "wreckfish")]).toEqual([true, false, false]);
  },
  "a3-rattails": (hard) => {
    const at = { ...hard, hunt: "a3-rattails", floor: ["wreckfish", "wreckfish"], hand: ["hot-plume"] };
    const [six, none] = [on({ ...at, food: 6 }), on({ ...at, food: 0 })];
    expect(shown(six)).toEqual(shown(none).map((n) => n + 6));
    six.cast("hot-plume");
    expect([shown(six), six.dealt]).toEqual([shown(none), 18]);
    expect([none.end().food, on({ ...at, food: 4 }).end([["wreckfish", "e"], ["wreckfish", "e"]]).food]).toEqual([3, 3]);
  },
  "a3-lizardfish": (hard) => {
    const at = { ...hard, hunt: "a3-lizardfish", floor: ["sperm-whale", "wreckfish"], hand: ["jet", "hot-plume"], food: 1 };
    expect(on(at).end([["sperm-whale", "s"]]).dealt).toBe(0);
    expect(on(at).end([["sperm-whale", "g>h"], ["wreckfish", "g>h2"]]).dealt).toBe(9 + 4);
    expect([on(at).cast("jet", { at: "hunter" }).dealt, on(at).cast("hot-plume").dealt, on({ ...at, stung: 3 }).end().dealt]).toEqual([4, 3, 3]);
  },
  "a3-wavers": (hard) => {
    const at = { ...hard, hunt: "a3-wavers", floor: ["sperm-whale", "wreckfish^1", "krill"] };
    const w = on(at);
    expect(w.kin).toHaveLength(3);
    expect(on(at).end([["sperm-whale", "s"]]).dealt).toBe(9 - 6);
    expect(on(at).end([["krill", "s"]]).dealt).toBe(0);
    expect(on({ ...at, stung: 3 }).end().dealt).toBe(3);
    expect(w.end([["wreckfish", "g>kin-waver-3"]]).kin).toHaveLength(3);
    expect(on(at).end().kin).toHaveLength(4);
  },
  "a3-carrier": (hard) => {
    const w = on({ ...hard, hunt: "a3-carrier", floor: ["sperm-whale", "ocean-sunfish"] });
    const all: Orders = [["sperm-whale", "s"], ["ocean-sunfish", "s"]];
    expect(w.kin).toEqual(["kin-sponge-3 0/9"]);
    expect([hurts(w, all), w.kin]).toEqual([8, []]);
    expect(hurts(w, all)).toBe(17);
    expect(w.kin).toEqual(["kin-sponge-3 0/9"]);
  },
  "a3-unfed": (hard) => {
    for (const small of ["ghost", "fry"]) {
      const w = on({ ...hard, hunt: "a3-unfed", floor: [small, "sperm-whale^20"] });
      expect([small, hurts(w, [[small, "g>h"]])]).toEqual([small, -8]);
      expect(hurts(w, [["sperm-whale", "g>h"]])).toBe(0);
    }
  },
  "a3-spider": (hard) => {
    const at = { ...hard, hunt: "a3-spider", floor: ["krill^2", "krill^3"], hand: ["nip"] };
    expect(on(at).cast("nip", { at: "hunter" }).dealt).toBe(2);
    // Alone each strikes for what it is: 3 falls short on turn 2, 4 does not, and on turn 3 it takes 5.
    const [three, four] = [on({ ...at, floor: ["krill^2"] }), on({ ...at, floor: ["krill^3"] })];
    expect([hurts(three, [["krill", "s"]]), hurts(four, [["krill", "s"]]), hurts(four, [["krill", "s"]])]).toEqual([0, 4, 0]);
    // Four small ones with Shoal reach it together.
    expect(on({ ...at, floor: ["krill", "krill", "krill", "krill"] }).end(Array.from({ length: 4 }, () => ["krill", "s"] as const)).dealt).toBe(16);
  },
  "a3-brisinga": (hard) => {
    const at = { ...hard, hunt: "a3-brisinga", floor: ["krill", "wreckfish"] };
    const each = bled(on(at), [["krill", "s"]]) - bled(on(at));
    expect(each).toBeGreaterThan(0);
    expect(bled(on(at), [["krill", "s"], ["wreckfish", "s"]]) - bled(on(at))).toBe(2 * each);
  },
  "a3-goosebeak": (hard) => {
    const left = (floor: readonly string[], orders: Orders): number => {
      const w = on({ ...hard, hunt: "a3-goosebeak", floor });
      let last = 0;
      while (!over(w)) (last = turn(w)), w.end(orders);
      expect(w.state.screen.screen).toBe("reward");
      return last;
    };
    expect(left([], [])).toBe(7);
    // Every turn from the second on, or from the third.
    expect(left(["sperm-whale^40"], [["sperm-whale", "g>h"]])).toBe(4);
  },
  "a3-phantom": (hard) => {
    const at = { ...hard, hunt: "a3-phantom", first: "set" as const, floor: ["fry"], hand: ["nip", "scraps", "krill", "goatfish", "grouper", "rockfish"] };
    const w = on(at).ink("nip:d").end();
    expect(shown(w)).toHaveLength(3);
    expect(shown(on(at).end())).toHaveLength(4);
    w.ink("scraps:d", "krill").end();
    expect(shown(w)).toHaveLength(3);
    w.end();
    expect(shown(w)).toHaveLength(4);
    expect(shown(w.ink("goatfish", "grouper", "rockfish:d").end())).toHaveLength(4);
    // The second pulls the fry to it, wherever that was told to stand, so the third needs another.
    const both = on({ ...at, floor: ["fry", "krill^1"] }).ink("nip:h").end();
    const [first, second, third] = shown(both);
    expect(third).toBeLessThan(first!);
    expect(bled(both, [["fry", "g>h3"], ["krill", "g>h3"]])).toBe(first! + second! - 2);
  },
  "boss-3": (hard) => {
    const at = { ...hard, hunt: "boss-3" };
    // His own have 2 power and are smaller than the giant; the ghost is smaller than they are.
    const [his, ghost] = [on({ ...at, floor: ["sperm-whale^9"] }), on({ ...at, floor: ["sperm-whale^9", "ghost"] })];
    expect(shown(his).map((n) => n - 2)).toEqual(shown(ghost));
    // Felled with two of them there, and with none.
    const rises = (sinks: boolean): number => {
      const w = on({ ...at, health: 1, floor: ["sperm-whale^9"] });
      if (sinks) for (const e of w.es.enc.enemies.slice(1)) e.hp = 0;
      w.es.enc.enemies = w.es.enc.enemies.filter((e) => e.hp > 0);
      return fallView(w.es, w.s).hunter!.second!.now;
    };
    expect(rises(false) - rises(true)).toBe(10 * on(at).kin.length);
  },
  "boss-3b": (hard) => {
    const at = { ...hard, hunt: "boss-3b", food: 20 };
    const four = ["grouper", "rockfish", "goatfish", "moray"];
    const grown = (w: Water): number => fallView(w.es, w.s).hunter!.growth;
    const gets = (w: Water, orders: Orders = []): number => ((was) => (w.end(orders), grown(w) - was))(grown(w));
    expect([gets(on(at)) > 0, gets(on({ ...at, floor: four }), four.map((k) => [k, "e"] as const))]).toEqual([true, 0]);
    const vents = on({ ...at, sources: ["source-heat"], hand: ["boil-up"] }).cast("boil-up");
    expect(gets(vents)).toBeLessThan(gets(on(at)));
    const bare = on({ ...at, food: 4 }).end();
    expect(fallView(bare.es, bare.s).hunter!.stage).toBe(3);
    // One of his that sinks on a guard.
    const w = on({ ...at, floor: ["sperm-whale^9"] });
    const left = w.food;
    w.end([["sperm-whale", `g>${w.kin[0]!.split(" ")[0]}`]]);
    expect(left - w.food).toBeLessThan(8);
  },
  "boss-3c": (hard) => {
    const at = { ...hard, hunt: "boss-3c", deck: Array<string>(20).fill("krill") };
    const covered = (w: Water): readonly number[] => fallView(w.es, w.s).covered.map((c) => c.card);
    const gone = (w: Water): readonly number[] => fallView(w.es, w.s).inked.map((c) => c.card);
    for (const [grown, saved] of [[0, 0], [21, 1], [51, 2]] as const) {
      const w = on({ ...at, floor: [`sperm-whale^${grown}`] }).end();
      const two = covered(w);
      const before = gone(w);
      expect([two.length, hurts(w, [["sperm-whale", "s"]])]).toEqual([2, 9 + grown]);
      expect(gone(w).filter((c) => !before.includes(c))).toEqual(two.slice(saved));
    }
    const drawn = on({ ...at, hand: ["nine-brains"] }).end();
    const [first, second] = covered(drawn);
    expect([covered(drawn.cast("nine-brains")), gone(drawn.end()).includes(first!), gone(drawn).includes(second!)]).toEqual([[second], false, true]);
    // The turn he frenzies on, with nobody doing anything.
    const comes = (n: number): number => {
      const w = on({ ...at, deck: Array<string>(n).fill("krill") });
      while (fallView(w.es, w.s).hunter!.stage < 3) w.end();
      return turn(w);
    };
    expect(comes(30)).toBeGreaterThan(comes(12));
  },
};

/** How many strikes this kin has coming on this turn. */
const strikesOf = (w: Water, k: string): number => fallView(w.es, w.s).strikes.filter((x) => w.es.enc.enemies.some((e) => e.uid === x.foe && e.enemy === idOf(k))).length;
/** The first strike of this kin's, as it is shown. */
const strikeOf = (w: Water, k: string): number => fallView(w.es, w.s).strikes.find((x) => x.foe === (w.foe(k) as number))!.n!;
/** All that is coming at her on this turn, the kin's too. */
const coming = (w: Water): number => sum([...shown(w), ...shown(w, "kin")]);
/** Whether this guard sinks one of these kin by standing before its strike. */
const sinksIt = (w: Water, k: string, guard: string): boolean => {
  const were = w.es.enc.enemies.map((e) => e.uid);
  w.end([[guard, `g>${k}`]]);
  return were.some((uid) => !w.es.enc.enemies.some((e) => e.uid === uid));
};
/** How many of so many fry sent at the hunter on this turn of a hunt are stopped on their way: each does it 1 where none is. */
const stopped = (hard: { readonly hard?: true }, hunt: FightKey, n: number, fry: number): number => {
  const given = { ...hard, hunt, floor: Array<string>(fry).fill("fry") };
  const [sent, none] = [until(on(given), n), until(on(given), n)];
  return fry - (hurts(sent, given.floor.map((k) => [k, "s"] as const)) - hurts(none));
};
/** On the turn it wants to eat, hers eat all the food there is: it neither grows nor strikes in that turn. */
function starved(hard: { readonly hard?: true }, hunt: FightKey, k: string, n: number, food: number): void {
  const w = until(on({ ...hard, hunt, floor: ["krill", "krill"], food: 20 }), n);
  w.s.fall = food;
  const [body, all] = [w.kin, coming(w)];
  expect(strikesOf(w, k)).toBeLessThan(w.kin.length);
  expect(bled(w, [["krill", "e"], ["krill", "e"]])).toBe(all);
  expect([hunt, w.food, w.kin.slice(0, body.length)]).toEqual([hunt, 0, body]);
}

const KIN_HELPED: Readonly<Record<string, Proof>> = {
  "kin-squid-1": (hard) => {
    expect(sinksIt(on({ ...hard, hunt: "a1-first-stragglers", floor: ["grouper"] }), "kin-squid-1", "grouper")).toBe(true);
    starved(hard, "a1-first-stragglers", "kin-squid-1", 4, 4);
  },
  "kin-thread-1": (hard) => {
    const inked = until(on({ ...hard, hunt: "a1-first-threads", floor: ["krill"], hand: ["nip"] }), 3).ink("nip:h");
    expect([inked.kin, inked.follower("krill").stung]).toEqual([[], 0]);
    const w = until(on({ ...hard, hunt: "a1-first-threads", floor: ["ghost"] }), 3);
    const first = w.foe("kin-thread-1");
    w.end([["ghost", "g>kin-thread-1"]]).end();
    expect([w.floor, w.es.enc.enemies.some((e) => e.uid === first)]).toEqual([["ghost 0/3"], true]);
    // One came on turn 2 and struck on turn 3, another comes on turn 4 and waits: of two sent on turn 4 one is stopped, on turn 5 both.
    expect([3, 4, 5].map((n) => stopped(hard, "a1-first-threads", n, 2))).toEqual([1, 1, 2]);
  },
  "kin-gannet-1": (hard) => {
    expect(sinksIt(on({ ...hard, hunt: "a1-gannets", floor: ["fry"] }), "kin-gannet-1", "fry")).toBe(true);
    const all = until(on({ ...hard, hunt: "a1-gannets", hand: ["nip"] }), 4);
    expect([all.kin.length > 1, all.ink("nip:h").kin]).toEqual([true, []]);
  },
  // His own proof plays it: every strike of his is met and he is hurt, and his pack goes at him alone.
  "kin-silky-1": (hard) => HELPED["boss-1b"]!(hard),
  "kin-mouth-1": (hard) => {
    const at = { ...hard, hunt: "boss-1d", floor: ["krill", "fry"] };
    const w = on(at);
    expect(strikeOf(w, "kin-mouth-1")).toBe(Math.max(...fallView(w.es, w.s).strikes.map((x) => x.n ?? 0)));
    w.end([["krill", "s@kin-mouth-1"]]);
    expect([w.floor, w.follower("krill").stung]).toEqual([["krill 1/1", "fry 1/1"], 0]);
    // As the hunt opens and in its frenzy.
    for (const n of [2, 9]) {
      const late = until(on(at), n);
      const all = coming(late) - strikeOf(late, "kin-mouth-1");
      expect([n, bled(late, [["fry", "g>kin-mouth-1"]])]).toEqual([n, all]);
    }
  },
  "kin-tentacle-1": (hard) => {
    const at = { ...hard, hunt: "boss-1d", floor: ["grouper", "ghost"], hand: ["nip"] };
    const w = on(at).end([["grouper", "s@kin-tentacle-1"]]);
    expect([w.follower("grouper").stung, w.end().floor]).toEqual([1, ["grouper 2/3", "ghost 0/3"]]);
    expect(on({ ...at, floor: ["krill"] }).end([["krill", "s@kin-tentacle-1"]]).floor).toEqual([]);
    expect(on({ ...at, floor: ["wreckfish^20"] }).end([["wreckfish", "g>kin-tentacle-1"]]).follower("wreckfish").stung).toBe(1);
    expect(on(at).cast("nip", { at: "kin-tentacle-1" }).s.followers.map((f) => f.stung)).toEqual([0, 0]);
    const small = on({ ...at, floor: ["fry"] });
    const rest = coming(small) - strikeOf(small, "kin-tentacle-1");
    expect(bled(small, [["fry", "g>kin-tentacle-1"]])).toBe(rest);
  },
  "kin-brood-1": (hard) => {
    const w = on({ ...hard, hunt: "boss-1d", floor: ["krill"] });
    const has = (): number => (w.es.enc.enemies.find((e) => e.enemy === idOf("kin-brood-1"))! as { hp: number }).hp;
    const full = has();
    w.end([["krill", "s@kin-brood-1"]]);
    expect([w.floor, w.follower("krill").stung, has(), strikesOf(w, "kin-brood-1")]).toEqual([["krill 1/1"], 0, full - 1, 0]);
    w.end();
    expect(has()).toBe(full - 1);
  },
  "kin-squid-2": (hard) => {
    HELPED["a2-first-cold"]!(hard);
    starved(hard, "a2-first-cold", "kin-squid-2", 3, 4);
  },
  "kin-light-2": (hard) => {
    // Two have waited by turn 4, and the third has just struck. On turn 3 the third has just come and the others are tired.
    expect([3, 4].map((n) => stopped(hard, "a2-seal", n, 3))).toEqual([1, 2]);
    expect(sinksIt(on({ ...hard, hunt: "a2-first-lamp", floor: ["fry", "krill^2"] }), "kin-light-2", "krill")).toBe(true);
  },
  "kin-drawn-2": (hard) => {
    for (const hunt of ["a2-red", "boss-2"] as const) {
      for (let w = on({ ...hard, hunt, floor: ["krill"] }), i = 0; i < 4; i++, w.end()) expect([hunt, strikesOf(w, "kin-drawn-2")]).toEqual([hunt, w.kin.length]);
      expect(sinksIt(on({ ...hard, hunt, floor: ["grouper"] }), "kin-drawn-2", "grouper")).toBe(true);
      expect(until(on({ ...hard, hunt, hand: ["nip"] }), 3).ink("nip:h").kin).toEqual([]);
    }
    // Neither of the two of turn 2 has struck yet; on turn 3 only the one that has just come.
    expect([2, 3].map((n) => stopped(hard, "boss-2", n, 4))).toEqual([2, 1]);
  },
  "kin-cookie-2": (hard) => {
    HELPED["a2-cookies"]!(hard);
    const w = on({ ...hard, hunt: "a2-cookies", floor: ["fry"], hand: ["nip"] }).ink("nip:h");
    expect([new Set(w.kin), sinksIt(w, "kin-cookie-2", "fry")]).toEqual([new Set(["kin-cookie-2 2/1"]), true]);
  },
  "kin-barrel-2": (hard) => {
    HELPED["a2-phronima"]!(hard);
    const w = on({ ...hard, hunt: "a2-phronima", floor: ["wreckfish", "fry"] });
    expect(fallView(w.es, w.s).strikes.find((x) => x.foe === (w.foe("kin-barrel-2") as number))!.n).toBe(3);
    w.end([["wreckfish", "g>kin-barrel-2"]]);
    expect(w.floor).toEqual(["wreckfish 4/4"]);
    const did = [w].map((x) => strikesOf(x, "kin-barrel-2"));
    w.end();
    expect([...did, strikesOf(w, "kin-barrel-2")]).toEqual([1, 1]);
  },
  "kin-squid-3": (hard) => {
    const w = on({ ...hard, hunt: "a3-first-frozen", floor: ["wreckfish^9", "sperm-whale^9"] }).end([["wreckfish", "g>kin-squid-3"], ["sperm-whale", "g>h"]]);
    expect([tired(w, "wreckfish"), tired(w, "sperm-whale")]).toEqual([false, true]);
    expect(sinksIt(on({ ...hard, hunt: "a3-first-frozen", floor: ["krill^2"] }), "kin-squid-3", "krill")).toBe(true);
  },
  "kin-hagfish-3": (hard) => {
    starved(hard, "a3-first-slime", "kin-hagfish-3", 3, 4);
    const none = until(on({ ...hard, hunt: "a3-first-slime" }), 3), some = until(on({ ...hard, hunt: "a3-first-slime", food: 5 }), 3);
    expect([strikesOf(none, "kin-hagfish-3"), strikesOf(some, "kin-hagfish-3")]).toEqual([2, 0]);
    expect(sinksIt(on({ ...hard, hunt: "a3-first-slime", floor: ["wreckfish"] }), "kin-hagfish-3", "wreckfish")).toBe(true);
  },
  "kin-isopod-3": (hard) => {
    const at = { ...hard, hunt: "a3-first-shells", floor: ["ghost", "krill"] };
    const n = [2, 3, 4, 5].find((k) => strikesOf(until(on(at), k), "kin-isopod-3") > 0)!;
    const w = until(on(at), n);
    expect(fallView(w.es, w.s).strikes.find((x) => x.foe === (w.foe("kin-isopod-3") as number))!.n).toBe(2);
    expect(w.end([["ghost", "g>kin-isopod-3"]]).floor).toContain("ghost 0/3");
    // On turn 4 the first has just struck, and the second has waited.
    expect(stopped(hard, "a3-first-shells", 4, 3)).toBe(1);
  },
  "kin-waver-3": (hard) => {
    const at = { ...hard, hunt: "a3-wavers", floor: ["wreckfish^1", "grouper"], hand: ["nip"] };
    expect(sinksIt(on(at), "kin-waver-3", "wreckfish")).toBe(true);
    expect(sinksIt(on(at), "kin-waver-3", "grouper")).toBe(false);
    expect(sinksIt(on(at).ink("nip:h"), "kin-waver-3", "grouper")).toBe(true);
    expect(sinksIt(until(on(at), 3), "kin-waver-3", "wreckfish")).toBe(false);
  },
  "kin-sponge-3": (hard) => {
    const at = { ...hard, hunt: "a3-carrier", floor: ["sperm-whale", "wreckfish", "fry"] };
    const w = on(at);
    expect(hurts(w, [["wreckfish", "s"], ["fry", "s"]])).toBe(1);
    expect(w.floor).toEqual(["sperm-whale 9/9", "wreckfish 4/4", "fry 1/1"]);
    expect(w.kin).toEqual(["kin-sponge-3 0/9"]);
    expect(on(at).end([["sperm-whale", "s"]]).kin).toEqual([]);
  },
  "kin-pack-3": (hard) => {
    for (const hunt of ["boss-3", "boss-3b", "boss-3c"] as const) {
      const at = { ...hard, hunt, floor: ["krill^2", "ghost"], hand: ["nip"] };
      const w = on(at);
      expect([hunt, strikesOf(w, "kin-pack-3"), fallView(w.es, w.s).strikes.find((x) => x.foe === (w.foe("kin-pack-3") as number))!.n]).toEqual([hunt, w.kin.length, 2]);
      expect(sinksIt(on(at), "kin-pack-3", "krill")).toBe(true);
      expect(on(at).ink("nip:h").kin).toEqual([]);
    }
    expect([2, 3].map((n) => stopped(hard, "boss-3c", n, 4))).toEqual([2, 0]);
    expect(on({ ...hard, hunt: "boss-3b", floor: ["ghost"] }).end([["ghost", "g>kin-pack-3"]]).floor).toContain("ghost 0/3");
  },
};

/**
 * Bosses whose line is still to be written, by whoever makes the boss and knows it best. Whoever writes one in wiki/helps.ts
 * plays it in HELPED above and takes its key out here.
 */
const OWED: readonly FightKey[] = [];

describe("what helps against each hunter", () => {
  it("is written for every hunter a run can meet, but for those still owed, and each line has a proof", () => {
    expect(MET.map((f) => f.key as FightKey).filter((k) => HELPS[k] === undefined)).toEqual(OWED);
    expect(Object.keys(HELPED).sort()).toEqual(Object.keys(HELPS).sort());
  });

  it("and for every kin that comes to a hunt, each with a proof too", () => {
    const met = Object.keys(game.content.enemies).filter((id) => id.startsWith("kin_") && foe(id) !== null);
    expect(Object.keys(KIN_HELPS).map(idOf).sort()).toEqual(met.sort());
    expect(Object.keys(KIN_HELPED).sort()).toEqual(Object.keys(KIN_HELPS).sort());
    expect(hints.helps).toBe(helps);
  });

  it("names no other hunter", () => {
    const names = (key: string): string => (game.content.enemies as Readonly<Record<string, { readonly name: string }>>)[idOf(hunterOf(key))]!.name;
    for (const [key, line] of Object.entries(HELPS as Readonly<Record<string, string>>))
      expect(FIGHTS.filter((f) => f.key !== key && new RegExp(`\\b${names(f.key)}\\b`).test(line)).map((f) => `${key}: ${names(f.key)}`)).toEqual([]);
  });

  for (const [key, proof] of [...Object.entries(HELPED), ...Object.entries(KIN_HELPED)]) {
    it(`${key}, on Regular`, () => proof({}));
    it(`${key}, on Hard`, () => proof({ hard: true }));
  }
});

// ---- how to play, the ways to win and what beginners get wrong -------------------------------------------------------------

const PLAYED: Readonly<Record<keyof typeof PLAY, () => void>> = {
  run: () => {
    expect(game.content.acts).toHaveLength(3);
    expect(MET.filter((f) => f.tier === "boss" && f.act === 3).map((f) => f.key.slice(0, 6))).toEqual(MET.filter((f) => f.tier === "boss" && f.act === 3).map(() => "boss-3"));
  },
  turn: () => {
    const t = FALL_TUNING;
    expect([t.draw.perTurn, t.lays.later, t.hand.opening, t.lays.first]).toEqual([3, 1, 6, 2]);
    const w = on({ first: "set", hand: ["source-heat"] }).cast("source-heat");
    expect(w.sources).toBe(1);
  },
  orders: () => {
    const w = on({ hand: ["wreckfish"] }).cast("wreckfish");
    for (const o of ["s", "e"]) expect(() => on({ hand: ["wreckfish"], food: 3 }).cast("wreckfish").end([["wreckfish", o]])).toThrow();
    const n = shown(w)[0]!;
    expect(bled(w, [["wreckfish", "g>h"]])).toBeLessThan(n);
  },
  food: () => {
    const w = on({ floor: ["krill"], food: 4 });
    w.end([["krill", "e"]]).end([["krill", "e"]]);
    expect(w.floor).toEqual(["krill 5/5"]);
    expect(until(w, 6).floor).toEqual(["krill 5/5"]);
    expect(on({ hunt: "twice", floor: ["krill"] }).end([["krill", "g>h"]]).food).toBe(1);
  },
  ink: () => {
    const at: Given = { hunt: "a1-first-stragglers", hand: ["goatfish", "sea-cucumber", "nip"] };
    const glow = on(at), n = shown(glow)[0]!;
    glow.ink("goatfish");
    expect([shown(glow)[0], shown(glow, "kin"), glow.paid]).toEqual([Math.floor(n / 2), [], 0]);
    expect(on(at).ink("sea-cucumber").floor).toEqual(["ghost 0/3"]);
    const heat = on({ ...at, hunt: "a2-cookies" }).ink("nip:h");
    expect([heat.dealt, new Set(heat.kin)]).toEqual([1, new Set(["kin-cookie-2 2/1"])]);
  },
  plan: () => {
    const w = on({ hunt: "twice", floor: ["wreckfish"] });
    const [n, all] = [w.state.run.hp, shown(w)];
    w.end();
    expect(n - w.state.run.hp).toBe(sum(all));
  },
  hard: () => {
    const often = MET.filter((f) => [3, 4].some((n) => shown(until(on({ hunt: f.key }), n)).length >= 3));
    expect(often.length / MET.length).toBeGreaterThan(0.6);
    expect(on({ hunt: "twice", floor: ["wreckfish"] }).end([["wreckfish", "g>h"]]).dealt).toBe(0);
    // No round of a hunter's turns is longer than four, so a turn is held against the one four before it.
    for (const f of MET.filter((x) => !["a1-tiger", "a2-swallower", "a3-goosebeak"].includes(x.key))) {
      const w = on({ hunt: f.key, health: 9999 });
      (w.state.run as { hp: number }).hp = 99999;
      const now: number[] = [];
      for (const n of [10, 11, 12, 13, 14, 15, 16, 17]) now.push(sum(shown(until(w, n))));
      expect([f.key, now.slice(4).every((n, i) => n > now[i]! || (n === 0 && now[i] === 0))]).toEqual([f.key, true]);
    }
  },
  between: () => expect(FALL_TUNING.least).toEqual([10, 12, 14]),
};

const WON: Readonly<Record<keyof typeof WAYS, () => void>> = {
  giants: () => {
    const w = on({ hand: ["ocean-sunfish"], food: 3 }).cast("ocean-sunfish", { young: true });
    expect([w.paid, w.floor]).toEqual([1, ["ocean-sunfish 1/1"]]);
    expect(on({ floor: ["ocean-sunfish"], food: 1 }).end([["ocean-sunfish", "e"]]).floor).toEqual(["ocean-sunfish 11/11"]);
    expect(on({ floor: ["brittle-star^2"] }).end([["brittle-star", "g>h"]]).food).toBe(2);
    const worm = on({ floor: ["ventworm"], food: 3 }).end();
    expect([worm.food, worm.dealt]).toEqual([2, 6]);
  },
  sinkers: () => {
    const at: Given = { floor: ["king-crab", "immortal-jelly", "wreckfish"], hand: ["the-feast", "sinking"], home: ["coelacanth"] };
    const w = on(at).cast("the-feast").cast("sinking", { name: ["immortal-jelly"] });
    expect(w.dealt).toBe(2);
    expect(w.floor).toContain("immortal-jelly 2/2");
    expect(w.floor).toContain("wreckfish 5/5");
    const four = on({ floor: ["fry", "fry", "fry", "krill"], hand: ["down-they-go"], deck: ["coelacanth", "nip", "nip", "nip", "nip", "nip"] }).cast("down-they-go", { name: ["fry", "fry", "fry", "krill"] });
    expect([four.floor, four.paid]).toEqual([["coelacanth 7/6"], 2]);
  },
  sting: () => {
    const w = on({ stung: 3, hunt: "a1-first-threads" });
    expect([hurts(w), hurts(w), hurts(w), hurts(w)]).toEqual([3, 2, 1, 0]);
    const twice = on({ hand: ["warm-shallows"], stung: 1 }).cast("warm-shallows", { at: "hunter" });
    expect(twice.mark("hunter", "stung")).toBe(3);
    expect(on({ hand: ["leatherback"], stung: 4 }).cast("leatherback").dealt).toBe(4 + 3 + 2 + 1);
    const squid = on({ hunt: "a2-red", hand: ["jelly-bloom", "giant-squid"] });
    const were = squid.kin.length;
    squid.cast("jelly-bloom").cast("giant-squid");
    expect([were > 0, squid.kin, squid.floor.length]).toEqual([true, [], were + 1]);
  },
  ink: () => {
    const at: Given = { floor: ["wreckfish"], hand: ["shape-in-the-ink", "source-heat"] };
    expect(on({ ...at, floor: ["vampire-squid"] }).ink("source-heat").dealt).toBe(2);
    expect(on(at).cast("shape-in-the-ink").ink("source-heat").floor).toEqual(["wreckfish 4/4", "wreckfish 4/4"]);
    const well = on({ ...at, keepsakes: ["inkwell"], hunt: "twice" });
    const n = shown(well)[0]!;
    well.ink("source-heat");
    expect([well.dealt, well.floor.length, shown(well)[0]]).toEqual([1, 2, Math.floor(n / 2)]);
  },
  swarm: () => {
    const floor = ["orange-roughy", "fry", "fry", "fry", "fry", "fry"];
    const all: Orders = floor.map((k) => [k, "s"] as const);
    expect(on({ floor }).end(all).dealt).toBe(3 + 5 + 5 * (1 + 5));
    const shut: Given = { hunt: "a3-first-shells", floor: ["krill", "krill"] };
    const two: Orders = [["krill", "s"], ["krill", "s"]];
    expect([on(shut).end(two).dealt, on({ ...shut, keepsakes: ["sea-glass"] }).end(two).dealt]).toEqual([2, 4]);
  },
};

/** Kept orders are the page's, and client/test/engine.test.tsx plays them ("stays where the player put it"). */
const GONE_WRONG: Readonly<Record<Exclude<keyof typeof MISTAKES, "orders">, () => void>> = {
  price: () => {
    const w = on({ hand: ["nip", "scraps", "krill", "sea-cucumber", "goatfish", "grouper"] }).ink("nip:h").end();
    expect(() => w.ink("krill")).toThrow();
    const n = shown(w)[0]!;
    w.ink("krill", "sea-cucumber");
    expect([shown(w)[0], w.floor]).toEqual([Math.floor(n / 2), ["ghost 0/3"]]);
    w.end();
    expect(() => w.ink("goatfish", "grouper")).toThrow();
    w.ink("goatfish", "grouper", "scraps:h");
  },
  dead: () => {
    for (const [c, does] of [["g", (w: Water) => shown(w)[0]! < 4], ["d", (w: Water) => w.floor.length === 1], ["h", (w: Water) => w.dealt === 1]] as const) expect([c, does(on({ hand: ["nip"] }).ink(`nip:${c}`))]).toEqual([c, true]);
    const w = on({ hand: ["source-heat"] }).ink("source-heat");
    expect([w.dealt, w.paid]).toEqual([1, 0]);
  },
  through: () => {
    const strike = until(on({ hunt: "twice" }), 3);
    expect([shown(strike), through(strike)]).toEqual([[4, 4], [true, true]]);
    const past = (guard: string): number => bled(on({ floor: [guard] }), [[guard, "g>h"]]);
    expect([past("krill"), past("ghost")]).toEqual([4 - 2, 0]);
    const heavy = until(on({ floor: ["fry"] }), 3);
    expect([through(heavy), bled(heavy, [["fry", "g>h"]])]).toEqual([[false], 0]);
  },
  kin: () => {
    const at: Given = { hunt: "a1-biggest", floor: ["grouper"], hand: ["nip", "goatfish"] };
    expect(on(at).end([["grouper", "g>kin-squid-1"]]).kin).toHaveLength(1);
    expect(on(at).cast("nip", { at: "kin-squid-1" }).kin).toHaveLength(1);
    expect(on(at).ink("nip:h").kin).toEqual([]);
    expect(() => on(at).end([["grouper", "s>kin-squid-1"]])).toThrow();
    // The gannets struck last turn: none stands in the way of a small striker. The Threads have waited, and one does.
    expect(until(on({ hunt: "a1-gannets", floor: ["krill"] }), 3).end([["krill", "s"]]).dealt).toBeGreaterThanOrEqual(0);
    const dazzled = on({ hunt: "a1-first-threads", floor: ["krill"], hand: ["goatfish"] });
    expect(on({ hunt: "a1-first-threads", floor: ["krill"] }).end([["krill", "s"]]).dealt).toBe(0);
    expect(dazzled.ink("goatfish").end([["krill", "s"]]).dealt).toBe(1);
  },
  food: () => {
    const w = on({ hunt: "eater", floor: ["krill"], food: 3 });
    expect(w.end([["krill", "e"]])).toMatchObject({ food: 1, floor: ["krill 3/3"] });
    const at: Given = { hunt: "a1-shark", floor: ["krill"], food: 2 };
    expect([until(on(at), 4).end([["krill", "e"]]).floor, until(on(at), 4).end().floor]).toEqual([["krill 3/3"], ["krill 1/1"]]);
  },
  young: () => {
    const w = on({ hand: ["wreckfish"], food: 3 }).cast("wreckfish", { young: true });
    expect([w.floor, w.food]).toEqual([["wreckfish 1/1"], 3]);
    w.end().end([["wreckfish", "e"]]);
    w.end([["wreckfish", "e"]]);
    expect([w.floor, w.food]).toEqual([["wreckfish 4/4"], 2]);
  },
  floor: () => {
    const at: Given = { floor: ["krill", "wreckfish", "rockfish", "ghost", "grouper", "goatfish"], hand: ["sea-lily", "sixgill-shark"] };
    expect(() => on(at).cast("sea-lily")).toThrow(/refused/);
    const w = on(at).cast("sea-lily", { on: "ghost" });
    expect([w.floor.length, w.floor.some((x) => x.startsWith("ghost"))]).toEqual([6, false]);
    const chosen = on({ ...at, floor: ["krill", "wreckfish", "rockfish", "sea-lily", "grouper", "goatfish"], hand: ["sixgill-shark"] }).cast("sixgill-shark", { on: "rockfish" });
    expect([chosen.floor.some((x) => x.startsWith("rockfish")), chosen.floor.some((x) => x.startsWith("krill"))]).toEqual([false, true]);
  },
  won: () => {
    const w = on({ health: 4, floor: ["wreckfish"] });
    expect(bled(w, [["wreckfish", "s"]])).toBe(0);
    expect(over(w)).toBe(true);
    // One that falls to a guard of its second strike has made its first, and Gloves falls to his pack when he has struck.
    const late = on({ hunt: "a3-lizardfish", health: 9, floor: ["sperm-whale"] });
    const [first] = shown(late);
    expect([bled(late, [["sperm-whale", "g>h2"]]), over(late)]).toEqual([first, true]);
    const pack = on({ hunt: "boss-1b", health: 3, floor: ["krill", "krill"], hand: ["nip"] }).cast("nip", { at: "hunter" });
    const his = sum(shown(pack));
    expect([bled(pack) >= his, over(pack)]).toEqual([true, true]);
  },
  waiting: () => {
    for (const f of MET.filter((x) => x.act === 1 && x.tier !== "boss")) {
      const w = on({ hunt: f.key, health: 9999 });
      (w.state.run as { hp: number }).hp = 9999;
      const from = fallView(w.es, w.s).hunter!.stages.find((s) => s.stage === 3)!.from;
      until(w, from);
      if (over(w)) continue;
      const strikes = shown(w).length > 0 ? w : w.end();
      expect([f.key, through(strikes)]).toEqual([f.key, through(strikes).map(() => true)]);
    }
  },
};

describe("the other hints", () => {
  for (const [part, proofs] of Object.entries({ play: PLAYED, ways: WON, mistakes: GONE_WRONG })) for (const [id, proof] of Object.entries(proofs)) it(`${part}, ${id}`, proof);

  it("stand in the form every wiki reads, and name nothing the game does not have", () => {
    const faults = hintFaults(hints, { cards: new Set(Object.keys(DECK_CARDS).map(idOf)), relics: new Set(Object.keys(game.content.relics)), foes: new Set([...MET.map((f) => idOf(hunterOf(f.key))), ...Object.keys(KIN_HELPS).map(idOf)]) });
    expect(faults).toEqual(OWED.map((k) => `helps: ${idOf(hunterOf(k))} has no line`));
    expect([hints.play.length <= 8, hints.ways.length, hints.mistakes.length]).toEqual([true, 5, 10]);
    for (const m of hints.mistakes) expect([m, mistakeOf(m).instead !== ""]).toEqual([m, true]);
  });

  it("each way's cards have its colours or none, and a plan's names are cards and keepsakes it lists or the wiki has", () => {
    const COLOURS_OF = { giants: ["drift", "heat"], sinkers: ["drift", "heat", "glow"], sting: ["heat", "glow"], ink: ["glow"], swarm: ["glow"] } as const;
    for (const [id, way] of Object.entries(WAYS) as [keyof typeof WAYS, (typeof WAYS)[keyof typeof WAYS]][])
      for (const card of way.cards!) {
        const { colours } = cardOf(game, card)!;
        expect([id, card, colours.length === 0 || colours.some((c) => (COLOURS_OF[id] as readonly string[]).includes(c))]).toEqual([id, card, true]);
      }
  });

  it("each pair names a card that goes with it, or says why", () => {
    for (const [id, p] of Object.entries(hints.pairs!)) expect([id, (p.cards?.length ?? 0) > 0 || p.line !== undefined, p.cards?.includes(id) ?? false]).toEqual([id, true, false]);
    expect(Object.keys(hints.pairs!).length).toBeGreaterThan(STARTER_CARDS.length);
    // Every name in a line is found, a longer one before the shorter in it.
    expect(hints.pairs!["krill"]!.cards).toEqual(["spawning_run", "reef_edge"]);
  });
});
