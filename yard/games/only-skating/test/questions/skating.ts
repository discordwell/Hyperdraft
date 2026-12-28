// The proofs of the wiki's answers about a turn on the board (wiki/questions.ts): the line, landing, riding on, the bar,
// Grip and Block. How one is written: test/helpers/proof.ts.

import { expect } from "vitest";
import type { ActNo, GameState } from "../../../../packages/core/src/index.ts";
import { relicId } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { CardKey, PartKey } from "../../content/keys.ts";
import { FIGHTS, FIGHT_KEYS, STARTER, fight } from "../../content/keys.ts";
import { timesOf as standsAt } from "../../mechanics/line/bar.ts";
import { POOL } from "../../mechanics/line/cards.ts";
import type { Bar, Kind } from "../../mechanics/types.ts";
import { KINDS, barSize, emptyBar } from "../../mechanics/types.ts";
import { spotSign } from "../../mechanics/line/spots.ts";
import { act, edit, fightOf, inHand, lineIn, nextFight, plantHand, read } from "../helpers/fight.ts";
import type { Proofs } from "../helpers/proof.ts";
import { PAIR, QUESTIONS } from "../../wiki/questions.ts";
import { AT_PLAIN, barOf, blockIs, closingHits, falls, foeHp, foes, hitsOn, hp, lands, legal, lined, marked, plays, rides, start, takes, timesOf, viewOf, wins } from "../helpers/proof.ts";

/** One symbol of each of these kinds. */
const each = (...ks: readonly (keyof Bar)[]): Bar => ({ ...emptyBar(), ...Object.fromEntries(ks.map((k) => [k, 1])) }) as Bar;

export const PROOFS: Proofs = {
  // ---- the line -------------------------------------------------------------------------------------------------------
  "win-a-fight": {
    says: "fact",
    shows: "three cards played take nothing off a foe; the landing does, and with the last foe down the fight is won",
    run: () => {
      const s = start({ health: 10 });
      const up = plays(s, ["kickflip", "kickflip"]);
      expect(foeHp(up)).toEqual(foeHp(s));
      expect(lands(up).screen.screen).not.toBe("encounter");
    },
  },
  "line-did-nothing": {
    says: "fact",
    shows: "a line ridden on costs no foe a point of health, and stands there next turn; landed, it does",
    run: () => {
      const up = plays(start(), ["kickflip"]);
      const rode = rides(up);
      expect(foeHp(rode)).toEqual(foeHp(up));
      expect(lineIn(game, rode).cards).toHaveLength(1);
      expect(foeHp(lands(up))[0]).toBeLessThan(foeHp(up)[0]!);
    },
  },
  "keep-the-line": {
    says: "no",
    shows: "a ride keeps every card and point; symbols come off the bar, and the next closing-in hit is bigger",
    run: () => {
      const up = plays(start(), ["three_sixty", "fifty_fifty"]);
      const rode = rides(up);
      expect(lineIn(game, rode).cards).toEqual(lineIn(game, up).cards);
      expect(lineIn(game, rode).trickPoints).toBe(lineIn(game, up).trickPoints);
      expect(barSize(barOf(rode))).toBeLessThan(barSize(barOf(up)));
      expect(takes(rode)).toBeGreaterThan(takes(up));
    },
  },
  "line-next-fight": {
    says: "no",
    shows: "a line up as the fight is won is not there in the next one, nor is the bar",
    run: () => {
      const next = nextFight(game, wins(plays(start({ health: 1 }), ["kickflip"])), fight(AT_PLAIN));
      expect([lineIn(game, next).cards.length, barSize(barOf(next))]).toEqual([0, 0]);
    },
  },
  "in-one-turn": {
    says: "fact",
    shows: "one line of a million landed on turn 1, on whoever it wins by, wins every fight of Act 1 but one or two, and hardly one after it; six landings of a million by Stomp on turn 1 are too much for the Gatehouse Clock and not for two of the bosses, nor for who waits at the Last Park",
    run: () => {
      const wonAtOnce = (key: string): boolean => {
        const s = lined(fightOf(game, fight(key), ["ollie"], { act: FIGHTS[key]!.act }), 1_000_000);
        expect(read(game, s).enc.turn, key).toBe(1);
        return legal(s).some((k) => /^endTurn:(land|thing)/.test(k) && act(game, s, k).state.screen.screen !== "encounter");
      };
      const [first, later] = [FIGHT_KEYS.filter((k) => FIGHTS[k]!.act === 1), FIGHT_KEYS.filter((k) => FIGHTS[k]!.act > 1)];
      expect(first.filter((k) => !wonAtOnce(k)).length).toBeLessThan(3);
      expect(later.filter(wonAtOnce).length).toBeLessThan(5);
      const stomped = (key: string, actNo: ActNo): GameState => {
        const hand = Array.from({ length: 6 }, () => "stomp" as const);
        let x = plantHand(game, fightOf(game, fight(key), hand, { act: actNo }), hand, 9);
        for (let i = 0; i < hand.length && x.screen.screen === "encounter"; i++) {
          x = lined(x, 1_000_000);
          const stomp = legal(x).find((k) => k.startsWith("play:"));
          if (stomp === undefined) break;
          x = act(game, x, stomp).state;
        }
        return x;
      };
      expect(stomped("a1-clock", 1).screen.screen).not.toBe("encounter");
      for (const [key, actNo] of [["a2-boss", 2], ["a3-deep", 3], ["a4-park", 4]] as const) {
        const x = stomped(key, actNo);
        expect([x.screen.screen, read(game, x).enc.turn], key).toEqual(["encounter", 1]);
      }
    },
  },
  // ---- landing --------------------------------------------------------------------------------------------------------
  "trick-did-not-count": {
    says: "fact",
    shows: "one Kickflip brought back and played four times in a line counts whole, then half, then a quarter, then for nothing; a second Kickflip counts whole beside the first",
    run: () => {
      const s = start({ hand: ["kickflip", "kickflip"] });
      const [one, two] = inHand(game, s, "kickflip") as [number, number];
      const back = (x: GameState): GameState =>
        edit(game, x, (es) => {
          const p = es.enc.piles;
          for (const pile of [p.window, p.unseen, p.discard]) if (pile.includes(one as never)) pile.splice(pile.indexOf(one as never), 1);
          if (!p.hand.some((h) => h.uid === one)) p.hand.push({ uid: one as never, paired: false });
        });
      const played = (x: GameState, uid: number): GameState => act(game, x, legal(x).find((l) => l === `play:${uid}` || l.startsWith(`play:${uid}:`))!).state;
      const points = [1, 2, 3, 4].map((n) => lineIn(game, Array.from({ length: n }).reduce<GameState>((x) => played(back(x), one), s)).trickPoints);
      const each = points.map((p, i) => p - (points[i - 1] ?? 0)), whole = each[0]!;
      expect(each).toEqual([whole, Math.round(whole / 2), Math.round(whole / 4), 0]);
      expect(lineIn(game, played(played(s, one), two)).trickPoints).toBe(2 * whole);
    },
  },
  "which-cards-block": {
    says: "fact",
    shows: "most of the pack's grinds have Block printed on them and some other cards do; each card of the starter that the answer names gives it when played, and no other does",
    run: (a) => {
      const all = Object.values(POOL), grinds = all.filter((c) => c.kind === "grind");
      expect(grinds.filter((c) => c.block !== undefined).length).toBeGreaterThan(grinds.length / 2);
      expect(all.filter((c) => c.kind !== "grind" && c.block !== undefined).length).toBeGreaterThan(0);
      for (const k of new Set(STARTER)) expect(read(game, plays(start({ hand: [k] }), [k])).enc.player.block > 0, k).toBe(a.includes(POOL[k].name));
    },
  },
  "cannot-play-a-card": {
    says: "fact",
    shows: "a turn's energy; with none left a card that costs some is not to be played; a turn with grinds roped off takes a flip and no grind, the turn after both",
    run: (a) => {
      const plays1 = (s: GameState, k: CardKey): boolean => legal(s).some((l) => l.startsWith(`play:${inHand(game, s, k)[0]}`));
      const s = start({ hand: ["kickflip", "fifty_fifty"] });
      expect(a).toContain(`You get ${read(game, fightOf(game, fight(AT_PLAIN), STARTER)).enc.player.energy} a turn.`);
      expect([plays1(s, "kickflip"), plays1(edit(game, s, (es) => void (es.enc.player.energy = 0)), "kickflip")]).toEqual([true, false]);
      const roped = marked(s, { roped: true });
      expect([plays1(roped, "kickflip"), plays1(roped, "fifty_fifty")]).toEqual([true, false]);
      expect(lineIn(game, rides(roped)).roped).toBe(false);
    },
  },
  "when-to-land": {
    says: "fact",
    shows: "a foe felled does not hit in the turn that follows, and rides in a row cost the closing-in hits the answer names",
    run: (a) => {
      const s = start({ foes: 2, health: 5 });
      expect(hp(lands(lined(s, 5)))).toBeGreaterThan(hp(lands(lined(s, 1))));
      expect(a).toContain(`${closingHits(start(), 3).join(", then ")}.`);
    },
  },
  "play-on-after-landing": {
    says: "no",
    shows: "a landing brings the next turn; a line Stomp lands leaves her in the same turn with cards to play",
    run: () => {
      const s = start({ hand: ["kickflip", "stomp", "ollie"] });
      const up = plays(s, ["kickflip"]);
      expect(read(game, lands(up)).enc.turn).toBe(2);
      const stomped = plays(up, ["stomp"]);
      expect(foeHp(stomped)[0]).toBeLessThan(foeHp(up)[0]!);
      expect(read(game, stomped).enc.turn).toBe(1);
      expect(legal(stomped)).toContain(`play:${inHand(game, stomped, "ollie")[0]}`);
    },
  },
  "landing-empties": {
    says: "fact",
    shows: "after a landing the line and the bar are empty, the Grip and the Style are still there, and the closing-in hit is the first again",
    run: () => {
      const s = rides(start());
      const up = plays(s, ["hair_trigger", "tail_grab"]);
      expect(takes(up)).toBeGreaterThan(takes(start()));
      const after = lands(up);
      expect([lineIn(game, after).cards.length, barSize(barOf(after))]).toEqual([0, 0]);
      expect(lineIn(game, after).grip).toBe(lineIn(game, up).grip);
      expect(lineIn(game, after).grip).toBeGreaterThan(0);
      expect(read(game, after).enc.piles.habits.length).toBe(1);
      expect(takes(after)).toBe(takes(start()));
    },
  },
  "spare-damage": {
    says: "fact",
    shows: "of three, the middle one is hit past its health: the rest goes to the right one, less its Block, and what fells that one to the left one",
    run: () => {
      const s = edit(game, start({ foes: 3, health: 10 }), (es) => void (es.enc.enemies[2]!.block = 4));
      expect(foeHp(lands(lined(s, 17), 1))).toEqual([10, 7]);
      expect(foeHp(lands(lined(s, 27), 1))).toEqual([7]);
    },
  },
  "the-sum": {
    says: "fact",
    shows: "a 360 and an Ollie: the trick's points times the multiplier, the Ollie's on top; a foe's Block comes off it",
    run: () => {
      const up = plays(start(), ["three_sixty", "ollie"]);
      const { trickPoints, plainPoints } = lineIn(game, up);
      expect(trickPoints).toBeGreaterThan(0);
      expect(plainPoints).toBeGreaterThan(0);
      const deals = Math.floor(trickPoints * timesOf(up) + plainPoints);
      const lost = (s: GameState): number => foeHp(s)[0]! - foeHp(lands(s))[0]!;
      expect(lost(up)).toBe(deals);
      expect(lost(edit(game, up, (es) => void (es.enc.enemies[0]!.block = 3)))).toBe(deals - 3);
    },
  },
  // ---- riding on ------------------------------------------------------------------------------------------------------
  "why-ride": {
    says: "fact",
    shows: "after a ride the points stand, and the energy and the hand are new; it cost health and a symbol",
    run: (a) => {
      // With a Grip, so that no wipe-out takes an energy.
      const up = marked(plays(start(), ["three_sixty"]), { grip: 1 });
      const next = rides(up);
      expect(lineIn(game, next).trickPoints).toBe(lineIn(game, up).trickPoints);
      const { player, piles } = read(game, next).enc;
      expect(a).toContain(`${player.energy} energy and ${piles.hand.length} cards`);
      expect(hp(next)).toBeLessThan(hp(up));
      expect(barSize(barOf(next))).toBeLessThan(barSize(barOf(up)));
    },
  },
  "cannot-ride": {
    says: "fact",
    shows: "whistled with a card up, she may land and not ride; whistled with none, she may ride; the turn after, she may again",
    run: () => {
      const whistled = (s: GameState): GameState => marked(s, { whistled: true });
      const up = whistled(plays(start(), ["kickflip"]));
      expect(legal(up).some((k) => k === "endTurn:ride")).toBe(false);
      expect(legal(up).some((k) => k.startsWith("endTurn:land:"))).toBe(true);
      expect(legal(whistled(start()))).toContain("endTurn:ride");
      const after = plays(lands(up), ["three_sixty"]);
      expect(legal(after)).toContain("endTurn:ride");
    },
  },
  "cannot-land": {
    says: "fact",
    shows: "an empty line can only ride on; with a card up she may land on either, and grabbed on the one who has her alone",
    run: () => {
      const lands = (s: GameState): string[] => legal(s).filter((k) => k.startsWith("endTurn:land:"));
      const s = start({ foes: 2 });
      expect(lands(s)).toEqual([]);
      expect(legal(s)).toContain("endTurn:ride");
      const up = plays(s, ["kickflip"]);
      expect(lands(up)).toHaveLength(2);
      const held = marked(up, { grabbedBy: foes(up)[1]! });
      expect(lands(held)).toEqual([`endTurn:land:${foes(up)[1]}`]);
    },
  },
  // ---- health, Grip and the wipe-out ----------------------------------------------------------------------------------
  "past-my-block": {
    says: "fact",
    shows: "Block for just what the foes hit for leaves her short by the closing-in hit, which meets it first; one point gets past her Block on a ride with no Grip and she loses that and the wipe-out's; with a Grip, that alone; with enough Block, nothing",
    run: (a) => {
      const up = plays(start(), ["kickflip"]);
      const all = takes(up), closes = viewOf(up).ride.closingHit;
      expect([closes > 0, all > closes]).toEqual([true, true]);
      const theirs = marked(blockIs(up, all - closes), { grip: 1 });
      expect(hitsOn(theirs)[0]).toBe(closes);
      expect(hp(theirs) - hp(rides(theirs))).toBe(closes);
      const lost = (block: number, grip: number): number => {
        const s = marked(blockIs(up, block), { grip: grip });
        return hp(s) - hp(rides(s));
      };
      expect(lost(all, 0)).toBe(0);
      expect(lost(all - 1, 1)).toBe(1);
      expect(a).toContain(`takes ${lost(all - 1, 0) - 1} more health`);
    },
  },
  "stop-wiping-out": {
    says: "fact",
    shows: "hit on a ride she wipes out; with a hand trick up, with Block for all of it, or landing, she does not",
    run: () => {
      const s = start({ hand: ["kickflip", "tail_grab"] });
      const up = plays(s, ["kickflip"]);
      expect(falls(up)).toBe(true);
      expect(falls(plays(s, ["tail_grab"]))).toBe(false);
      expect(falls(blockIs(up, 99))).toBe(false);
      expect(falls(up, `land:${foes(up)[0]}`)).toBe(false);
    },
  },
  "wipe-out-keeps-the-line": {
    says: "no",
    shows: "a wipe-out leaves the cards and the points, and takes the health and the energy the answer names",
    run: (a) => {
      const up = plays(start(), ["kickflip"]);
      const fell = rides(up);
      const held = rides(marked(up, { grip: 1 }));
      expect(lineIn(game, fell).cards).toEqual(lineIn(game, up).cards);
      expect(lineIn(game, fell).trickPoints).toBe(lineIn(game, up).trickPoints);
      expect(a).toContain(`lose ${hp(held) - hp(fell)} health`);
      expect(read(game, held).enc.player.energy - read(game, fell).enc.player.energy).toBe(1);
      expect(a).toContain("one energy less");
    },
  },
  "empty-line-wipe-out": {
    says: "no",
    shows: "a ride with nothing up and no Grip costs their hits and no more",
    run: () => {
      const s = start();
      expect(hp(s) - hp(rides(s))).toBe(takes(s));
      expect(takes(s)).toBeGreaterThan(0);
    },
  },
  "grip-lasts": {
    says: "yes",
    shows: "a Grip is there after a landing and the turn after, and the next fight starts without it",
    run: () => {
      const up = plays(start({ hand: ["tail_grab"] }), ["tail_grab"]);
      const after = lands(up);
      expect(lineIn(game, after).grip).toBe(1);
      expect(lineIn(game, rides(after)).grip).toBe(1);
      expect(lineIn(game, nextFight(game, wins(after), fight(AT_PLAIN))).grip).toBe(0);
    },
  },
  "one-grip-a-turn": {
    says: "no",
    shows: "two foes and the closing-in hit all get through, and one Grip goes",
    run: () => {
      const s = marked(plays(start({ foes: 2 }), ["kickflip"]), { grip: 3 });
      expect(hitsOn(s).length).toBeGreaterThan(1);
      expect(lineIn(game, rides(s)).grip).toBe(2);
    },
  },
  "how-many-grips": {
    says: "fact",
    shows: "with two Grips she rides through two such turns, and with one she falls on the second; blocked whole, a turn takes none",
    run: () => {
      const s = plays(start({ foes: 2 }), ["kickflip"]);
      const next = (grip: number): GameState => rides(marked(s, { grip }));
      expect(falls(marked(s, { grip: 2 }))).toBe(false);
      expect([falls(next(2)), falls(next(1))]).toEqual([false, true]);
      expect(lineIn(game, rides(blockIs(marked(s, { grip: 2 }), 99))).grip).toBe(2);
    },
  },
  "grip-and-decay": {
    says: "no",
    shows: "a ride with nothing getting through takes the hand trick off the bar and leaves the Grip",
    run: () => {
      const up = plays(start({ hand: ["tail_grab"] }), ["tail_grab"]);
      expect(barOf(up).hands).toBe(1);
      const next = rides(blockIs(up, 99));
      expect([barOf(next).hands, lineIn(game, next).grip]).toEqual([0, 1]);
    },
  },
  // ---- the bar --------------------------------------------------------------------------------------------------------
  "symbols-came-off": {
    says: "fact",
    shows: "two spins, a grind and a hand trick ride down to one spin; each flip saves one of them and is spent, and none comes off by itself; the points stand",
    run: () => {
      const s = (bar: Partial<Bar>): GameState => rides(lined(start(), 9, bar));
      expect(barOf(s({ spin: 2, grind: 1, hands: 1 }))).toEqual({ ...emptyBar(), spin: 1 });
      expect(barOf(s({ spin: 1, grind: 1, hands: 1, flip: 2 }))).toEqual({ ...emptyBar(), spin: 1, grind: 1 });
      expect(barOf(s({ flip: 3 }))).toEqual({ ...emptyBar(), flip: 3 });
      expect(lineIn(game, s({ spin: 1 })).trickPoints).toBe(9);
    },
  },
  "keep-symbols": {
    says: "fact",
    shows: "a flip saves a spin and is spent; four flips leading and nothing comes off; four of another kind beside them and it does",
    run: (a) => {
      const s = (bar: Partial<Bar>): Bar => barOf(rides(lined(start(), 9, bar)));
      expect(s({ spin: 1, flip: 1 })).toEqual({ ...emptyBar(), spin: 1 });
      expect(a).toContain("with four flips");
      expect(s({ spin: 1, flip: 4 })).toEqual({ ...emptyBar(), spin: 1, flip: 4 });
      expect(s({ spin: 1, flip: 3 })).not.toEqual({ ...emptyBar(), spin: 1, flip: 3 });
      expect(s({ spin: 4, flip: 4 })).not.toEqual({ ...emptyBar(), spin: 4, flip: 4 });
    },
  },
  "harder-every-turn": {
    says: "fact",
    shows: "the closing-in hits of rides in a row are the answer's, and after a landing the first again; landing every turn, the first turn they close in all the same is the answer's",
    run: (a) => {
      expect(a).toContain(`${closingHits(start(), 3).join(", then ")}, doubling`);
      const s = rides(rides(start()));
      const landed = lands(lined(s, 1));
      expect(closingHits(landed, 1)).toEqual(closingHits(start(), 1));
      // Landing every turn, the first on which a landing brings as many hits as a ride: they close in on both.
      let x = start();
      let turn = 1;
      for (; turn < 30; turn++) {
        const up = lined(x, 1);
        const land = `land:${foes(up)[0]}`;
        if (hitsOn(up, land).length === hitsOn(up).length) break;
        x = lands(up);
      }
      expect(a).toContain(`From turn ${turn} of a fight`);
    },
  },
  "block-the-closing-in-hit": {
    says: "yes",
    shows: "with Block for the closing-in hit alone, no health goes to it, and it is the first hit of their turn; from the answer's turn on, health goes behind any Block",
    run: (a) => {
      const s = start();
      const [n] = closingHits(s, 1);
      expect(n).toBe(viewOf(s).closing.next);
      expect(hp(blockIs(s, n!)) - hp(rides(blockIs(s, n!)))).toBe(takes(s) - n!);
      const late = Number(/^Yes, until turn (\d+)/.exec(a)![1]);
      const walled = (turn: number): GameState => edit(game, blockIs(s, 1e6), (es) => void (es.enc.turn = turn));
      expect([late - 1, late].map((turn) => hp(rides(walled(turn))) < hp(s))).toEqual([false, true]);
    },
  },
  "two-spins-one-card": {
    says: "yes",
    shows: "a 360's two spins and two cards of one spin each make the same multiplier, the answer's",
    run: (a) => {
      const s = start({ hand: ["three_sixty", "frontside_180", "frontside_180"] });
      expect(timesOf(plays(s, ["three_sixty"]))).toBe(timesOf(plays(s, ["frontside_180", "frontside_180"])));
      expect(a).toContain(`makes a landing ×${timesOf(plays(s, ["frontside_180"]))}, two make it ×${timesOf(plays(s, ["three_sixty"]))}`);
    },
  },
  "three-spins-or-four": {
    says: "fact",
    shows: "a line lands at the answer's two figures with three spins up and with four, and no step before or after is as big",
    run: (a) => {
      const at = (spin: number): number => timesOf(lined(start(), 9, { spin }));
      expect(a).toContain(`three spins land at ×${at(3)}, four at ×${at(4)}.`);
      for (const n of [1, 2, 4, 5, 6]) expect(at(n + 1) - at(n), `${n} to ${n + 1}`).toBeLessThan(at(4) - at(3));
    },
  },
  "past-four-spins": {
    says: "yes",
    shows: "the multiplier at three, four, five and nine spins: the fourth adds the most, and each after it the same",
    run: (a) => {
      const [three, four, five, nine] = [3, 4, 5, 9].map((n) => timesOf(lined(start(), 9, { spin: n }))) as [number, number, number, number];
      expect(a).toContain(`Four spins land at ×${four}, and each one after that adds ${five - four}.`);
      expect(four - three).toBeGreaterThan(five - four);
      expect(nine - four).toBe(5 * (five - four));
    },
  },
  "bigger-multiplier": {
    says: "fact",
    shows: "what the fourth spin adds, that it and each new kind add more than a symbol of a kind that is up already, and a bar of thirty beating a bar of twenty",
    run: (a) => {
      const at = (b: Bar): number => timesOf(lined(start(), 9, b));
      const symbol = at({ ...emptyBar(), grind: 2 }) - at({ ...emptyBar(), grind: 1 });
      const spin = (n: number): number => at({ ...emptyBar(), spin: n }), fourth = spin(4) - spin(3);
      expect(a).toContain(`your fourth spin: ${fourth} at once.`);
      expect(fourth).toBeGreaterThan(spin(3) - spin(2));
      expect(fourth).toBeGreaterThan(spin(5) - spin(4));
      for (const [had, now] of [[["grind"], ["grind", "hands"]], [["grind", "hands"], ["grind", "hands", "flip"]], [["grind", "hands", "flip"], ["grind", "hands", "flip", "spin"]]] as const)
        expect(at(each(...now)) - at(each(...had))).toBeGreaterThan(symbol);
      expect(at({ ...emptyBar(), grind: 30 })).toBeGreaterThan(at({ ...emptyBar(), grind: 20 }));
    },
  },
  "one-kind-or-a-mix": {
    says: "fact",
    shows: "the two bars' multipliers",
    run: (a) => {
      const at = (b: Bar): number => timesOf(lined(start(), 9, b));
      expect(a).toContain(`Four spins land at ×${at({ ...emptyBar(), spin: 4 })}, one of each kind at ×${at(each("spin", "grind", "hands", "flip"))}.`);
    },
  },
  "ollie-multiplied": {
    says: "no",
    shows: "an Ollie under four spins adds its points once and no symbol",
    run: () => {
      const s = lined(start(), 9, { spin: 4 });
      const more = plays(s, ["ollie"]);
      expect(barOf(more)).toEqual(barOf(s));
      const deals = (x: GameState): number => foeHp(x)[0]! - foeHp(lands(x))[0]!;
      expect(deals(more) - deals(s)).toBe(lineIn(game, more).plainPoints);
    },
  },
  "is-an-ollie-worth-it": {
    says: "fact",
    shows: "with one spin up, a trick of each other kind lands for more than an Ollie does, though none has as many points; an Ollie lands for its points and no more",
    run: (a) => {
      const s = lined(start(), 9, { spin: 1 });
      const more = (k: "ollie" | "frontside_180" | "kickflip" | "fifty_fifty" | "tail_grab"): number => foeHp(lands(s))[0]! - foeHp(lands(plays(s, [k])))[0]!;
      expect(a).toContain(`adds its ${more("ollie")} `);
      for (const k of ["frontside_180", "kickflip", "fifty_fifty", "tail_grab"] as const) expect(more(k), k).toBeGreaterThan(more("ollie"));
    },
  },
  "double-take-a-landing": {
    says: "no",
    shows: "after a Melon it adds that card's points, hand trick, Block and draws once more; straight after a landing there is nothing to repeat and nobody is hit",
    run: () => {
      const s = start({ hand: ["melon", "double_take"], fixed: ["melon"] });
      const one = plays(s, ["melon"]);
      const two = plays(one, ["double_take"]);
      const seen = (x: GameState) => ({ points: lineIn(game, x).trickPoints, hands: barOf(x).hands, block: read(game, x).enc.player.block });
      expect(seen(two)).toEqual({ points: seen(one).points * 2, hands: seen(one).hands * 2, block: seen(one).block * 2 });
      // One card out of the hand as it is played, and as many drawn as the Melon drew.
      const held = (x: GameState): number => read(game, x).enc.piles.hand.length;
      expect(held(two) - (held(one) - 1)).toBe(held(one) - (held(s) - 1));
      const landed = start({ hand: ["kickflip", "stomp", "double_take"] });
      const down = plays(landed, ["kickflip", "stomp"]);
      const after = plays(down, ["double_take"]);
      expect(foeHp(down)[0]).toBeLessThan(foeHp(landed)[0]!);
      expect(foeHp(after)).toEqual(foeHp(down));
    },
  },
  "double-take-an-ollie": {
    says: "no",
    shows: "Kickflip, Ollie, Double Take repeats the Kickflip; Ollie, Double Take adds a flip and no points",
    run: () => {
      const s = start({ hand: ["kickflip", "ollie", "double_take"] });
      const one = plays(s, ["kickflip"]);
      const past = plays(one, ["ollie", "double_take"]);
      expect(lineIn(game, past).trickPoints).toBe(lineIn(game, one).trickPoints * 2);
      const only = plays(s, ["ollie", "double_take"]);
      const ollie = plays(s, ["ollie"]);
      expect([lineIn(game, only).trickPoints, lineIn(game, only).plainPoints]).toEqual([0, lineIn(game, ollie).plainPoints]);
      expect(barOf(only)).toEqual(each("flip"));
    },
  },
  "block-lasts": {
    says: "no",
    shows: "Block left over is gone next turn after a ride with three grinds, and is there with four, and not with four spins beside them",
    run: (a) => {
      const left = (bar: Partial<Bar>): number => read(game, rides(blockIs(lined(start(), 9, bar), 90))).enc.player.block;
      expect(a).toContain("with four grinds");
      expect(left({ grind: 3 })).toBe(0);
      expect(left({ grind: 4 })).toBeGreaterThan(0);
      expect(left({ grind: 4, spin: 4 })).toBe(0);
    },
  },
  "do-a-god-trick": {
    says: "fact",
    shows: "a ride with four of a kind leading is that kind's, with three or a tie none; with grinds her Block is there next turn, with hand tricks the closing-in hit doesn't land, with flips the bar is whole; the 720 is a landing's",
    run: (a) => {
      const after = (bar: Partial<Bar>): GameState => rides(blockIs(lined(start(), 9, bar), 90));
      expect([after({ grind: 4 }), after({ flip: 4 })].map((x) => read(game, x).enc.player.block > 0)).toEqual([true, false]);
      expect(barOf(after({ flip: 4, grind: 1 }))).toEqual({ ...emptyBar(), flip: 4, grind: 1 });
      const hands = blockIs(lined(start(), 9, { hands: 4 }), 0);
      expect([viewOf(hands).ride.closingHit > 0, lineIn(game, rides(hands)).held]).toEqual([true, viewOf(hands).ride.closingHit]);

      const trick = (bar: Partial<Bar>) => viewOf(lined(start(), 9, bar)).ride.godTrick;
      expect(a).toContain("Get four of one kind");
      for (const k of ["grind", "hands", "flip"] as const) {
        expect(trick({ [k]: 4 }), k).not.toBeNull();
        expect(trick({ [k]: 3 }), k).toBeNull();
        expect(trick({ [k]: 4, spin: 4 }), k).toBeNull();
      }
      expect(trick({ spin: 4 })).toBeNull();
      expect(timesOf(lined(start(), 9, { spin: 4 }))).toBeGreaterThan(2 * timesOf(lined(start(), 9, { spin: 3 })) - 1);
    },
  },
  "style-and-the-line": {
    says: "no",
    shows: "a Style played joins no line and is there after a ride and a landing, and not in the next fight",
    run: () => {
      const up = plays(start({ hand: ["hair_trigger", "ollie"] }), ["hair_trigger"]);
      expect(lineIn(game, up).cards).toHaveLength(0);
      const later = rides(up);
      expect(read(game, later).enc.piles.habits).toHaveLength(1);
      expect(read(game, nextFight(game, wins(later), fight(AT_PLAIN))).enc.piles.habits).toHaveLength(0);
    },
  },
  "cards-not-played": {
    says: "no",
    shows: "the hand goes to the discard pile, a new one is drawn, and no card leaves the deck",
    run: () => {
      const s = start();
      const had = read(game, s).enc.piles.hand.map((h) => h.uid);
      const piles = read(game, rides(s)).enc.piles;
      expect(piles.discard).toEqual(expect.arrayContaining(had));
      expect(piles.hand).toHaveLength(game.content.tuning.draw);
      const round = read(game, [1, 2, 3, 4, 5, 6].reduce((x) => rides(x), s)).enc.piles;
      const everywhere = [...round.hand.map((h) => h.uid), ...round.window, ...round.unseen, ...round.discard];
      expect(everywhere).toEqual(expect.arrayContaining(had));
    },
  },
  "spare-energy": {
    says: "no",
    shows: "with all of it left, or none, the next turn starts with the same",
    run: (a) => {
      const next = (n: number): number => read(game, rides(edit(game, start(), (es) => void (es.enc.player.energy = n)))).enc.player.energy;
      expect([next(3), next(0)]).toEqual([next(1), next(1)]);
      expect(a).toContain(`starts with ${next(3)} again`);
    },
  },
  // ---- what they do to her --------------------------------------------------------------------------------------------
  "out-of-a-grab": {
    says: "fact",
    shows: "grabbed: a ride with the Grip the answer names spends it and she is loose; with one less she wipes out; a landing on him leaves her held, and one that fells him frees her",
    run: (a) => {
      const up = plays(start(), ["kickflip"]);
      const held = (grip: number): GameState => marked(blockIs(up, 999), { grip, grabbedBy: foes(up)[0]! });
      const n = Number(/for (\d+) Grip/.exec(a)![1]);
      expect([falls(held(n)), falls(held(n - 1))]).toEqual([false, true]);
      const loose = rides(held(n));
      expect([lineIn(game, loose).grip, lineIn(game, loose).grabbedBy]).toEqual([0, null]);
      expect(lineIn(game, lands(held(0))).grabbedBy).toBe(foes(up)[0]);
      const two = start({ foes: 2, health: 5 });
      expect(lineIn(game, lands(marked(lined(two, 5), { grabbedBy: foes(two)[0]! }))).grabbedBy).toBeNull();
    },
  },
  "no-grinds": {
    says: "fact",
    shows: "roped, a grind cannot be played and a flip can; next turn the grind can; at the ledges of Act 3 a room cleared with spins has her roped off spins",
    run: () => {
      const s = marked(start({ hand: ["fifty_fifty", "kickflip"] }), { roped: true });
      const can = (x: GameState, k: string): boolean => legal(x).includes(`play:${inHand(game, x, k)[0]}`);
      expect([can(s, "fifty_fifty"), can(s, "kickflip")]).toEqual([false, true]);
      expect(lineIn(game, plays(rides(s), ["fifty_fifty"])).cards).toHaveLength(1);
      const ledges = fightOf(game, fight("a3-ledges"), ["ollie", "three_sixty", "fifty_fifty", "ollie", "ollie"], { act: 3, hp: 900 });
      const spun = plantHand(game, lands(lined(ledges, 1_000_000, { spin: 3 })), ["three_sixty", "fifty_fifty"], 9);
      expect([can(spun, "three_sixty"), can(spun, "fifty_fifty")]).toEqual([false, true]);
    },
  },
  "what-times-means": {
    says: "fact",
    shows: "a line at ×1 and the same at ×2 land for once and twice their points, an Ollie's damage goes on once after either, and one symbol more makes the number bigger",
    run: () => {
      const s = start({ hand: ["ollie", "kickflip"] }), once = lined(s, 20), twice = lined(s, 20, { spin: 2 });
      const deals = (x: GameState): number => foeHp(x)[0]! - foeHp(lands(x))[0]!;
      expect([timesOf(once), timesOf(twice)]).toEqual([1, 2]);
      expect([deals(once), deals(twice)]).toEqual([20, 40]);
      expect(deals(plays(twice, ["ollie"])) - deals(twice)).toBe(POOL.ollie.points![0]);
      expect(timesOf(plays(twice, ["kickflip"]))).toBeGreaterThan(2);
      // The example the bar's page opens with (wiki/entries.ts).
      const pair = start({ hand: ["ollie_180", "ollie_flip"] });
      expect(deals(plays(pair, ["ollie_180", "ollie_flip"]))).toBe(PAIR.lands);
    },
  },
  "times-on-a-card": {
    says: "fact",
    shows: "a second spin puts up the question's number, a fourth and a first flip more; and of a line of two the bar's list says of each what it brought as it was played",
    run: () => {
      const s = start({ hand: ["ollie_180", "ollie_flip"] }), brings = (x: GameState, card: CardKey): number => timesOf(plays(x, [card])) - timesOf(x);
      const second = brings(lined(s, 20, { spin: 1 }), "ollie_180");
      expect(QUESTIONS["t:bar"]!.find((x) => x.id === "times-on-a-card")!.q).toContain(`+${second}×`);
      expect(brings(lined(s, 20, { spin: 3 }), "ollie_180")).toBeGreaterThan(second);
      expect(brings(lined(s, 20, { spin: 1 }), "ollie_flip")).toBeGreaterThan(second);
      const one = plays(s, ["ollie_180"]);
      const { was, parts } = viewOf(plays(one, ["ollie_flip"])).times, stood = [...was, parts].map(standsAt);
      expect(stood.slice(1).map((n, i) => n - stood[i]!)).toEqual([brings(s, "ollie_180"), brings(one, "ollie_flip")]);
    },
  },
  "block-at-the-start": {
    says: "fact",
    shows: "a fight opened with nothing has no Block and with Unbending Plate the answer's, which a ride nobody hits through leaves there",
    run: (a) => {
      const at = (parts: readonly PartKey[]): GameState => fightOf(game, fight(AT_PLAIN), STARTER, { parts });
      const has = (s: GameState): number => read(game, s).enc.player.block;
      expect([has(at([])), has(at(["unbending_plate"]))]).toEqual([0, Number(/gives you (\d+)/.exec(a)![1])]);
      const [bare, plate] = [[], ["unbending_plate"] as const].map((p) => has(rides(blockIs(at(p), 90))));
      expect([bare, plate! > 0]).toEqual([0, true]);
    },
  },
  "this-spots-kind": {
    says: "fact",
    shows: "in every fight an Ollie put up with Locals Only puts one symbol of the spot's first kind on the bar, and none without it",
    run: () => {
      for (const key of FIGHT_KEYS) {
        const up = (parts: readonly PartKey[]): readonly [Bar, readonly Kind[]] => {
          const s = plantHand(game, fightOf(game, fight(key), STARTER, { parts }), ["ollie"], 3);
          return [barOf(plays(s, ["ollie"])), lineIn(game, s).spot.kinds];
        };
        const [bar, kinds] = up(["locals_only"]);
        expect(kinds.length, key).toBeGreaterThan(0);
        expect(bar[kinds[0]!] - up([])[0][kinds[0]!], key).toBeGreaterThan(0);
      }
    },
  },
  "price-tag": {
    says: "fact",
    shows: "in every room with a tag on Hard a first trick of the room's kind takes nothing, a first one of another kind the answer's number past her Block, a second of that kind nothing, and the first of the next turn again; on Regular nothing",
    run: (a) => {
      const each = Number(/each other kind costs you (\d+) health/.exec(a)![1]), one: Readonly<Record<Kind, CardKey>> = { spin: "three_sixty", grind: "fifty_fifty", hands: "tail_grab", flip: "kickflip" };
      const rooms = FIGHT_KEYS.filter((k) => spotSign(k, true)?.figure.priced !== undefined);
      expect(rooms.map((k) => FIGHTS[k]!.act).filter((act) => act !== 3)).toEqual([]);
      expect(rooms.length).toBeGreaterThan(0);
      for (const key of rooms)
        for (const difficulty of ["hard", "regular"] as const) {
          const { own } = spotSign(key, true)!.figure.priced!, other = KINDS.find((k) => k !== own)!, hand = [one[own], one[other], one[other], one[other]];
          const s = edit(game, plantHand(game, fightOf(game, fight(key), hand, { difficulty, act: 3 }), hand, 9), (es) => void (es.enc.player.block = 99));
          const costs = (x: GameState, k: Kind): number => hp(x) - hp(plays(x, [one[k]])), after = plays(s, [one[other]]);
          expect([costs(s, own), costs(s, other), costs(after, other), costs(edit(game, after, (es) => void es.enc.turn++), other)], key).toEqual(difficulty === "hard" ? [0, each, 0, each] : [0, 0, 0, 0]);
        }
    },
  },
  "razor-tail-costs": {
    says: "fact",
    shows: "with Razor Tail an Ollie Flip costs one less on turn 1 and its own cost on turn 2, and an Ollie nothing on both and is out of the fight",
    run: () => {
      const s = plantHand(game, fightOf(game, fight(AT_PLAIN), STARTER, { parts: ["razor_tail"] }), ["ollie_flip", "ollie"], 9), later = edit(game, s, (es) => void (es.enc.turn = 2));
      const paid = (x: GameState, k: CardKey): number => read(game, x).enc.player.energy - read(game, plays(x, [k])).enc.player.energy;
      expect([paid(s, "ollie_flip"), paid(later, "ollie_flip"), paid(s, "ollie"), paid(later, "ollie")]).toEqual([0, 1, 0, 0]);
      expect(read(game, plays(later, ["ollie"])).enc.piles.exhausted).toHaveLength(1);
    },
  },
  "hand-only-lands": {
    says: "no",
    shows: "with Hand-Me-Downs a Nose Grab and a Five-O left in her hand raise the multiplier, and she has neither Grip nor Block of them and no symbol on the bar, then or after a ride",
    run: () => {
      const bare = plays(start({ hand: ["kickflip", "nose_grab", "five_o"] }), ["kickflip"]), s = edit(game, bare, (es) => void es.run.relics.push(relicId("hand_me_downs")));
      expect(timesOf(s)).toBeGreaterThan(timesOf(bare));
      const has = (x: GameState): unknown => [lineIn(game, x).grip, read(game, x).enc.player.block, barOf(x)];
      expect([has(s), has(rides(s))]).toEqual([has(bare), has(rides(bare))]);
    },
  },
  "shins-which-block": {
    says: "fact",
    shows: "with Magazine Shin Guards twenty Block are twenty points on her line by her next turn, whether hits eat them or they fall off, with a trick in it and without one; what Caveman spends is none",
    run: () => {
      const s = marked(edit(game, start({ foes: 3, hand: ["caveman", "ollie"] }), (es) => void es.run.relics.push(relicId("magazine_shin_guards"))), { grip: 9 }), on = (x: GameState): number => lineIn(game, x).trickPoints;
      const quiet = (x: GameState): GameState => edit(game, x, (es) => es.enc.enemies.forEach((e) => void (e.justIn = true)));
      expect([s, quiet(s)].flatMap((x) => [on(rides(blockIs(x, 20))), on(rides(blockIs(lined(x, 7), 20)))])).toEqual([20, 27, 20, 27]);
      const spent = plays(blockIs(s, 20), ["caveman"]), none = plays(blockIs(edit(game, s, (es) => void es.run.relics.pop()), 20), ["caveman"]);
      expect([read(game, spent).enc.player.block < 20, on(spent)]).toEqual([true, on(none)]);
    },
  },
  "tow-which-hit": {
    says: "fact",
    shows: "with one on the Tow Rope a turn of several hits takes the first of them off her and off her Block, and the next turn takes them all; two felled by one landing stop one hit",
    run: () => {
      const s = marked(edit(game, start({ foes: 3 }), (es) => void es.run.relics.push(relicId("tow_rope"))), { grip: 9 }), on = marked(s, { towed: { enemy: "trooper", name: "Trooper" } });
      const lost = (x: GameState): number => hp(x) - hp(rides(x)), all = hitsOn(s), rest = all.slice(1).reduce((a, b) => a + b, 0);
      expect([all.length > 1, lost(on), lost(blockIs(on, 5)), hitsOn(rides(on)).length > 1 && lost(rides(on)) > rest]).toEqual([true, rest, rest - 5, true]);
      const two = lands(lined(edit(game, s, (es) => es.enc.enemies.forEach((e, i) => void (i < 2 && (e.hp = 1)))), 10));
      expect([foes(two).length, hp(two), lost(two) > 0]).toEqual([1, hp(s), true]);
    },
  },
  "where-grip-comes-from": {
    says: "fact",
    shows: "the starter's Nose Grab gives one Grip and its flip and its spin none, and with that one she rides through a turn that gets past her Block",
    run: () => {
      const s = start({ hand: ["nose_grab", "ollie_flip", "ollie_180"], foes: 1 }), grip = (k: CardKey): number => lineIn(game, plays(s, [k])).grip;
      expect(STARTER).toContain("nose_grab");
      expect([grip("nose_grab"), grip("ollie_flip"), grip("ollie_180")]).toEqual([1, 0, 0]);
      const hit = (k: CardKey): GameState => blockIs(plays(s, [k]), 0);
      expect([falls(hit("nose_grab")), falls(hit("ollie_flip"))]).toEqual([false, true]);
    },
  },
  "cards-a-turn": {
    says: "fact",
    shows: "the next hand is five whether none of this one was played or most of it, and with nothing left to draw it comes out of the discard pile",
    run: (a) => {
      const s = start(), hand = (x: GameState): number => read(game, x).enc.piles.hand.length;
      expect(a).toMatch(/^Five /);
      expect([hand(rides(s)), hand(rides(plays(s, ["kickflip", "three_sixty"])))]).toEqual([5, 5]);
      const dry = edit(game, s, (es) => { const p = es.enc.piles; p.discard.push(...p.window, ...p.unseen); p.window = []; p.unseen = []; });
      expect(hand(rides(dry))).toBe(5);
    },
  },
  "which-cards-spin": {
    says: "fact",
    shows: "of the first deck the Ollie 180 alone puts up a spin",
    run: () => {
      const spins = [...new Set(STARTER)].filter((k) => barOf(plays(start({ hand: [k] }), [k])).spin > 0);
      expect(spins).toEqual(["ollie_180"]);
    },
  },
};
