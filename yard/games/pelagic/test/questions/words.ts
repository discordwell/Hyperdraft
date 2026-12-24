// The proofs of the answers that stand on a word's own page, by a question's id (wiki/questions.ts): made-up floors in the
// water's own hunts, played through the real `step`. test/helpers/proof.ts says what a proof is, and
// test/wiki-questions.test.ts plays them all.

import { expect } from "vitest";
import type { EnemyId } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { FIGHTS, hunterOf } from "../../content/keys.ts";
import { kinBlocks } from "../../mechanics/fall/block.ts";
import { foeOf, idOf } from "../../mechanics/fall/data.ts";
import type { Proofs } from "../helpers/proof.ts";
import { refused } from "../helpers/proof.ts";
import { Water } from "../helpers/water.ts";

// The hunter Grows 1 on turn 1, and so strikes for 4 with Through on turn 2 and for 8 without it on turn 3. An Isopod
// is 1/4 with a shell and waits on turn 2; a squid is 2/2 and strikes.
const LIGHT = 4;
const HEAVY = 8;
export const PROOFS: Proofs = {
  // ---- food
  "who-eats-first": { says: "fact", plays: [[{ floor: ["goatfish"], kin: ["kin-hagfish-1"], food: 2 }, (w) => w.end().end([["goatfish", "e"]]), { floor: ["goatfish 3/4"], kin: ["kin-hagfish-1 2/2"], food: 0 }]] },
  "grown-leaves-more": { says: "no", plays: [[{ floor: ["rockfish^4"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["rockfish"] }), { food: 2 }], [{ floor: ["wreckfish"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["wreckfish"] }), { food: 3 }]] },
  "food-stays": { says: "yes", plays: [[{ food: 4 }, (w) => w.end().end(), { food: 4 }]] },
  "gulp-and-eat": { says: "no", plays: [[{ floor: ["sea-cucumber"], food: 4 }, (w) => w.end([["sea-cucumber", "e"]]), { food: 2, dealt: 0 }], [{ floor: ["sea-cucumber"], food: 4 }, (w) => w.end([["sea-cucumber", "s"]]), { food: 2, dealt: 2 }]] },
  "gulp-waiting": {
    says: "no",
    plays: [
      [{ floor: ["sea-cucumber"], food: 4 }, (w) => w.end(), { food: 4 }],
      [{ floor: ["sea-cucumber^3"], food: 4 }, (w) => w.end([["sea-cucumber", "g>h"]]), { food: 4 }],
      [{ floor: ["sea-cucumber^3"], food: 4, keepsakes: ["gizzard-stone"] }, (w) => w.end([["sea-cucumber", "g>h"]]), { food: 2 }],
    ],
  },
  "gulp-before-damage": { says: "yes", plays: [[{ floor: ["sea-cucumber"], food: 2 }, (w) => w.end([["sea-cucumber", "s"]]), { dealt: 2 }]] },
  "gulp-order": {
    says: "fact",
    plays: [
      [{ floor: ["sea-cucumber", "sea-cucumber"], food: 2 }, (w) => w.end([["sea-cucumber", "s"], ["sea-cucumber", "s"]]), { floor: ["sea-cucumber 2/4", "sea-cucumber 0/2"] }],
      [{ floor: ["grouper", "goatfish"], food: 2, keepsakes: ["hollow-stone"] }, (w) => w.end([["goatfish", "s"], ["grouper", "s"]]), { floor: ["grouper 2/3", "goatfish 3/4"] }],
      [{ floor: ["sea-cucumber", "goatfish"], food: 2 }, (w) => w.end([["sea-cucumber", "s"], ["goatfish", "e"]]), { floor: ["sea-cucumber 0/2", "goatfish 3/4"] }],
    ],
  },
  "eat-and-guard": { says: "no", plays: [[{ floor: ["goatfish"], food: 2 }, refused((w) => w.end([["goatfish", "e>h"]])), {}]] },
  // The Dragonfish's Beckon pulls the smallest that is not tapped: one that ate nothing is tapped, and is left alone.
  "eat-empty": {
    says: "fact",
    plays: [
      [{ floor: ["goatfish"] }, refused((w) => w.end([["goatfish", "e"]])), {}],
      [{ hunt: "a2-first-lamp", floor: ["wreckfish", "goatfish"], food: 2 }, (w) => w.end([["wreckfish", "e"], ["goatfish", "e"]]), { floor: ["wreckfish 6/6", "goatfish 1/2"] }],
      [{ hunt: "a2-first-lamp", floor: ["wreckfish", "goatfish"], food: 2 }, (w) => w.end([["wreckfish", "e"]]), { floor: ["wreckfish 6/6"] }],
    ],
  },
  "eat-before-strikes": { says: "no", plays: [[{ floor: ["goatfish", "grenadier"], kin: ["kin-isopod-1"], food: 1 }, (w) => w.end([["goatfish", "e"], ["grenadier", "s"]]), { floor: ["goatfish 2/3"], food: 1 }]] },
  "vent-few": { says: "fact", plays: [[{ floor: ["eelpout+^2"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["eelpout"] }), { dealt: 4 + 2 * 3, food: 0 }]] },
  "vent-blocked": { says: "no", plays: [[{ hand: ["boil-up"], kin: ["kin-isopod-1"] }, (w) => w.cast("boil-up"), { dealt: 6 }]] },
  "vent-empty": { says: "no", plays: [[{ hand: ["krill", "hot-light"], spent: ["vent-shrimp"] }, (w) => w.cast("krill").cast("hot-light"), { floor: ["krill 1/1"], dealt: 0 }], [{ hand: ["krill", "hot-light"], spent: ["vent-shrimp"], food: 1 }, (w) => w.cast("krill").cast("hot-light"), { floor: ["krill 1/1", "vent-shrimp 1/1"], dealt: 3 }]] },
  // ---- what happens to a follower
  // Cast again, and struck out of the Lancetfish that had swallowed it.
  "join-back": {
    says: "yes",
    plays: [
      [{ hand: ["wreckfish", "undertow"] }, (w) => w.cast("wreckfish").cast("undertow", { name: ["wreckfish"] }).cast("wreckfish"), { food: 4 }],
      [{ hunt: "a1-first-fangs", floor: ["wreckfish^1", "wreckfish^3"] }, (w) => w.end([["wreckfish", "g>h"]]), { floor: ["wreckfish 7/7"], food: 0 }],
      [{ hunt: "a1-first-fangs", floor: ["wreckfish^1", "wreckfish^3"] }, (w) => w.end([["wreckfish", "g>h"]]).end([["wreckfish", "s"]]), { floor: ["wreckfish 7/7", "wreckfish 5/5"], food: 2 }],
    ],
  },
  "fry-joins": { says: "yes", plays: [[{ hand: ["false-bottom", "spawning-run"] }, (w) => w.cast("false-bottom").cast("spawning-run"), { dealt: 2 }]] },
  "counts-itself": { says: "yes", plays: [[{ hand: ["comb-jelly"] }, (w) => w.cast("comb-jelly"), { paid: 2 - 1 }]] },
  "sink-mine-counts": { says: "yes", plays: [[{ floor: ["grenadier", "fry"], hand: ["let-go", "settle"] }, (w) => w.cast("let-go", { name: ["fry"] }).cast("settle"), { floor: ["grenadier 3/2"], food: 1 + 3, hand: ["nip"] }]] },
  "bounce-sinks": { says: "no", plays: [[{ floor: ["grenadier", "wreckfish"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["wreckfish"] }), { floor: ["grenadier 2/1"], food: 0 }]] },
  "growth-stays": { says: "no", plays: [[{ floor: ["wreckfish^2"] }, (w) => w.end().end(), { floor: ["wreckfish 6/6"] }]] },
  "growth-back": { says: "no", plays: [[{ floor: ["wreckfish^2"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["wreckfish"] }).cast("wreckfish"), { floor: ["wreckfish 4/4"] }]] },
  seventh: {
    says: "fact",
    plays: [
      [{ floor: ["fry", "moray", "moray", "moray", "moray", "moray"], hand: ["wreckfish"] }, (w) => w.cast("wreckfish", { on: "fry" }), { floor: [...(Array(5).fill("moray 3/2") as string[]), "wreckfish 4/4"], food: 2 + 1 }],
      [{ floor: ["fry", ...(Array(5).fill("moray") as string[])], hand: ["wreckfish"] }, refused((w) => w.cast("wreckfish")), {}],
      // The two fry of a trick come by themselves: the first takes the last free place, and one of them makes room.
      [{ floor: Array(5).fill("moray") as string[], hand: ["spawning-run"] }, (w) => w.cast("spawning-run"), { floor: [...(Array(5).fill("moray 3/2") as string[]), "fry 1/1"] }],
    ],
  },
  "room-food": { says: "yes", plays: [[{ floor: [...(Array(5).fill("moray") as string[]), "grenadier"], hand: ["rockfish"] }, (w) => w.cast("rockfish", { on: "grenadier" }), { floor: [...(Array(5).fill("moray 3/2") as string[]), "rockfish 2/2"], food: 1 }]] },
  // ---- strikes and guards
  "strike-and-guard": { says: "no", plays: [[{ floor: ["grenadier"] }, refused((w) => w.end([["grenadier", "s>h"]])), {}]] },
  "strikes-now-again": { says: "yes", plays: [[{ floor: ["wreckfish"], hand: ["moray"] }, (w) => w.cast("moray").end([["wreckfish", "s"]]), { dealt: 4 + 4 }]] },
  "damage-stays": { says: "no", plays: [[{ floor: ["rockfish^3"] }, (w) => w.end([["rockfish", "g>h"]]), { floor: ["rockfish 5/5"], also: (w) => expect(w.follower("rockfish").damage).toBe(0) }]] },
  "who-blocks": {
    says: "fact",
    plays: [
      // It sinks the Grenadier and lives; the Moray gets by.
      [{ floor: ["moray", "grenadier"], kin: ["kin-isopod-1"] }, (w) => w.end([["moray", "s"], ["grenadier", "s"]]), { dealt: 3, floor: ["moray 3/2"] }],
      // It sinks neither and outlives both: it takes the bigger.
      [{ floor: ["moray", "wreckfish"], kin: ["kin-isopod-1"] }, (w) => w.end([["moray", "s"], ["wreckfish", "s"]]), { dealt: 3 }],
      // A squid of 2/2 outlives neither, and would take the Grenadier with it.
      [{ floor: ["wreckfish", "grenadier"], kin: ["kin-squid-1"] }, (w) => w.end([["wreckfish", "s"], ["grenadier", "s"]]), { dealt: 4, kin: [], floor: ["wreckfish 4/4"] }],
    ],
    // Whom it means to block now, asked anew with each change of who strikes.
    run: () => {
      const blocked = (floor: readonly string[], ...strikers: readonly string[]): string[] => {
        const w = new Water({ floor, kin: ["kin-isopod-1"] });
        return kinBlocks(w.es, w.s, strikers.map((k) => ({ follower: w.follower(k).id, kind: "s" }))).map((b) => w.s.followers.find((f) => f.id === b.striker)!.key);
      };
      const [big, small] = [["moray", "wreckfish"], ["fry", "wreckfish"]];
      expect([blocked(big, "moray"), blocked(big, "moray", "wreckfish"), blocked(big, "wreckfish", "moray")]).toEqual([["moray"], ["wreckfish"], ["wreckfish"]]);
      // It would sink the fry, and so leaves the big one.
      expect([blocked(small, "wreckfish"), blocked(small, "wreckfish", "fry")]).toEqual([["wreckfish"], ["fry"]]);
    },
  },
  "kin-strike-block": { says: "fact", plays: [[{ floor: ["fry"], kin: ["kin-squid-1"] }, (w) => w.end([["fry", "s"]]), { dealt: 0, floor: [], hurt: LIGHT + 2 }], [{ floor: ["krill"], kin: ["kin-squid-1"] }, (w) => w.end().end([["krill", "s"]]), { dealt: 1 }]] },
  "block-twice": { says: "no", plays: [[{ floor: ["grenadier", "fry"], hand: ["moray"], kin: ["kin-isopod-1"] }, (w) => w.cast("moray").end([["fry", "s"]]), { floor: ["fry 1/1", "moray 3/2"], dealt: 1 }]] },
  // Of the 4 with Through 1 stops at the Grenadier and 1 is lost there, so 2 reach the Rockfish. The 8 without it stop at a fry.
  "many-guards": {
    says: "yes",
    plays: [
      [{ floor: ["grenadier", "rockfish^1"] }, (w) => w.end([["grenadier", "g>h"], ["rockfish", "g>h"]]), { floor: ["rockfish 3/3"], dealt: 1, hurt: 0 }],
      [{ floor: ["fry", "rockfish"] }, (w) => w.end().end([["fry", "g>h"], ["rockfish", "g>h"]]), { floor: ["rockfish 2/2"], dealt: 0, hurt: LIGHT }],
    ],
  },
  "guard-hits-hunter": { says: "no", plays: [[{ floor: ["wreckfish"] }, (w) => w.end([["wreckfish", "g>h"]]), { dealt: 0, hurt: 0 }], [{ floor: ["wreckfish"], kin: ["kin-squid-1"] }, (w) => w.end([["wreckfish", "g>kin-squid-1"]]), { kin: [] }]] },
  "new-guards": { says: "yes", plays: [[{ hand: ["wreckfish"] }, (w) => w.cast("wreckfish").end([["wreckfish", "g>h"]]), { hurt: 0 }], [{ hand: ["wreckfish"] }, refused((w) => w.cast("wreckfish").end([["wreckfish", "s"]])), {}]] },
  "through-small-guard": { says: "yes", plays: [[{ floor: ["fry"] }, (w) => w.end([["fry", "g>h"]]), { hurt: LIGHT - 1 - 1 }], [{ floor: ["fry", "fry"] }, (w) => w.end([["fry", "g>h"], ["fry", "g>h"]]), { hurt: 0 }]] },
  "no-through": { says: "fact", plays: [[{ floor: ["fry"] }, (w) => w.end().end([["fry", "g>h"]]), { hurt: LIGHT }], [{}, (w) => w.end().end(), { hurt: LIGHT + HEAVY }]] },
  "shoal-any": { says: "no", plays: [[{ floor: ["krill", "wreckfish"] }, (w) => w.end([["krill", "s"], ["wreckfish", "s"]]), { dealt: 1 + 1 + 4 }]] },
  "shoal-guards": { says: "no", plays: [[{ floor: ["krill", "wreckfish"] }, (w) => w.end([["krill", "s"], ["wreckfish", "g>h"]]), { dealt: 1 }]] },
  "quick-now": { says: "yes", plays: [[{ hand: ["spawning-run+"] }, (w) => w.cast("spawning-run+").end([["fry", "s"], ["fry", "s"]]), { dealt: 2 }], [{ hand: ["spawning-run"] }, refused((w) => w.cast("spawning-run").end([["fry", "s"]])), {}]] },
  "rise-new": { says: "no", plays: [[{ hand: ["lanternfish"] }, refused((w) => w.cast("lanternfish").rise("lanternfish")), {}], [{ hand: ["lanternfish"], keepsakes: ["ships-bell"] }, (w) => w.cast("lanternfish").rise("lanternfish"), { floor: [], hand: ["lanternfish"] }]] },
  "rise-strike": { says: "fact", plays: [[{ floor: ["lanternfish"] }, refused((w) => w.rise("lanternfish").cast("lanternfish").end([["lanternfish", "s"]])), {}], [{ floor: ["nautilus"] }, (w) => w.rise("nautilus").cast("nautilus").end([["nautilus", "g>h"]]), { hurt: 0 }]] },
  "rise-twice": { says: "fact", plays: [[{ floor: ["lanternfish"] }, refused((w) => w.rise("lanternfish").cast("lanternfish").rise("lanternfish")), {}], [{ floor: ["lanternfish"], hand: ["dim-water"] }, (w) => w.rise("lanternfish").cast("lanternfish").cast("dim-water", { name: ["lanternfish"] }).cast("lanternfish"), { floor: ["lanternfish 3/3"], paid: 0 }]] },
  "act-and-strike": { says: "no", plays: [[{ floor: ["sea-spider", "fry"] }, refused((w) => w.act("sea-spider", { name: ["fry"] }).end([["sea-spider", "s"]])), {}]] },
  "act-twice": { says: "no", plays: [[{ floor: ["sea-spider", "fry", "fry"] }, refused((w) => w.act("sea-spider", { name: ["fry"] }).act("sea-spider", { name: ["fry"] })), {}]] },
  "young-joins": { says: "no", plays: [[{ hand: ["wreckfish"] }, (w) => w.cast("wreckfish", { young: true }), { floor: ["wreckfish 1/1"], food: 0 }], [{ hand: ["wreckfish"], food: 3 }, (w) => w.cast("wreckfish", { young: true }).end().end([["wreckfish", "e"]]).end([["wreckfish", "e"]]), { floor: ["wreckfish 4/4"], food: 2 }]] },
  // The Glass Shrimp has it gulp 2 of the 3 it needs, and of the 2 it is told to eat one is over.
  "young-eats": { says: "fact", plays: [[{ hand: ["wreckfish", "glass-shrimp"], food: 5 }, (w) => w.cast("wreckfish", { young: true }).cast("glass-shrimp"), { floor: ["wreckfish 1/1", "glass-shrimp 1/2"], food: 3 }], [{ hand: ["wreckfish", "glass-shrimp"], food: 4 }, (w) => w.cast("wreckfish", { young: true }).cast("glass-shrimp").end().end([["wreckfish", "e"]]), { floor: ["wreckfish 5/5", "glass-shrimp 1/2"], food: 2 }]] },
  "young-back": { says: "fact", plays: [[{ hand: ["wreckfish", "undertow"] }, (w) => w.cast("wreckfish", { young: true }).cast("undertow", { name: ["wreckfish"] }).cast("wreckfish"), { floor: ["wreckfish 4/4"], food: 2 }]] },
  // ---- marks
  "sting-all": { says: "fact", plays: [[{ stung: 3 }, (w) => w.end(), { dealt: 3 }], [{ stung: 3 }, (w) => w.end().end().end(), { dealt: 3 + 2 + 1, also: (w) => expect(w.mark("hunter", "stung")).toBe(0) }]] },
  // Stung 3 is 2 once it has hurt, and the Rockfish it then hits adds 1.
  "sting-adds": { says: "fact", plays: [[{ stung: 3, floor: ["rockfish+^4"] }, (w) => w.end([["rockfish+", "g>h"]]), { also: (w) => expect(w.mark("hunter", "stung")).toBe(3) }]] },
  "sting-wins": { says: "yes", plays: [[{ stung: 3, health: 3 }, (w) => w.end(), { hurt: 0, also: (w) => expect(w.state.screen.screen).not.toBe("encounter") }]] },
  "dazzle-block": { says: "no", plays: [[{ floor: ["grenadier"], kin: ["kin-isopod-1"] }, (w) => w.end([["grenadier", "s"]]), { dealt: 0 }], [{ floor: ["grenadier"], hand: ["bomber-worm"], kin: ["kin-isopod-1"] }, (w) => w.cast("bomber-worm", { at: "kin-isopod-1" }).end([["grenadier", "s"]]), { dealt: 2 }]] },
  // The hunter of `twice` strikes for 4 on turn 2 and twice for 4 on turn 3.
  "dazzle-hunter": {
    says: "no",
    plays: [
      [{ hunt: "twice", hand: ["bomber-worm", "bomber-worm"] }, (w) => w.end().cast("bomber-worm", { at: "hunter" }).end(), { hurt: 4 + 2 + 4 }],
      [{ hunt: "twice", hand: ["bomber-worm", "bomber-worm"] }, (w) => w.end().cast("bomber-worm", { at: "hunter" }).cast("bomber-worm", { at: "hunter" }).end(), { hurt: 4 + 2 + 2 }],
    ],
  },
  // ---- ink
  "ink-cost": { says: "fact", plays: [[{ hand: ["krill", "nip", "scraps"] }, (w) => w.ink("krill"), { paid: 0, hurt: 0, hand: ["nip", "scraps"], spent: ["krill"] }], [{ hand: ["krill", "nip", "scraps"] }, refused((w) => w.ink("krill").end().ink("nip:g")), {}], [{ hand: ["krill", "nip", "scraps"], deck: ["moray", "settle"] }, (w) => w.ink("krill").end().ink("nip:g", "scraps:g"), { hand: ["moray", "settle"], paid: 0 }]] },
  "ink-source": { says: "yes", plays: [[{ hand: ["source-heat"], kin: ["kin-isopod-3"] }, (w) => w.ink("source-heat"), { dealt: 1, sources: 0 }]] },
  "ink-gold": { says: "fact", plays: [[{ hand: ["king-crab"], kin: ["kin-squid-1"] }, (w) => w.ink("king-crab"), { floor: ["ghost 0/3"], dealt: 1, kin: [] }]] },
  "ink-block": { says: "yes", plays: [[{ floor: ["grenadier"], hand: ["krill"], kin: ["kin-isopod-1"] }, (w) => w.ink("krill").end([["grenadier", "s"]]), { dealt: 2 }]] },
  "ghost-food": { says: "no", plays: [[{ hand: ["grouper", "let-go"], food: 2 }, (w) => w.ink("grouper").cast("let-go", { name: ["ghost"] }), { floor: [], food: 2 }]] },
  // ---- the hunt. A Hagfish strikes on turn 2 and eats on turn 3.
  "hunt-eat-when": { says: "fact", plays: [[{ kin: ["kin-hagfish-1"], food: 3 }, (w) => w.end().end(), { food: 2, kin: ["kin-hagfish-1 3/3"], hurt: LIGHT + 2 + HEAVY }], [{ kin: ["kin-hagfish-1"] }, (w) => w.end().end(), { kin: ["kin-hagfish-1 2/2"], hurt: LIGHT + 2 + HEAVY + 2 }]] },
  "hunt-eat-emptied": { says: "fact", plays: [[{ floor: ["goatfish"], kin: ["kin-hagfish-1"], food: 2 }, (w) => w.end().end([["goatfish", "e"]]), { kin: ["kin-hagfish-1 2/2"], hurt: LIGHT + 2 + HEAVY }]] },
  // The hunter of `eater` strikes for 5, then 10, then eats up to 3 and strikes for 3, then for 11 with Through.
  "hunt-eat-strike": { says: "no", plays: [[{ hunt: "eater", food: 3 }, (w) => w.end().end().end(), { food: 0, hurt: 5 + 10 + 3 }], [{ hunt: "eater", food: 3 }, (w) => w.end().end().end().end(), { hurt: 5 + 10 + 3 + 11 + 3 }]] },
  "hunt-eat-dropped": { says: "fact", plays: [[{ hand: ["scraps"], kin: ["kin-hagfish-1"] }, (w) => w.cast("scraps").end(), { food: 2, hurt: LIGHT + 2 }]] },
  "strike-many": { says: "no", plays: [[{ hunt: "twice", floor: ["wreckfish"] }, (w) => w.end().end([["wreckfish", "g>h"]]), { hurt: 4 + 4 }]] },
  "beckon-guarded": {
    says: "fact",
    plays: [
      [{ hunt: "a2-first-lamp", floor: ["grenadier", "wreckfish^9"] }, (w) => w.end([["wreckfish", "g>h"]]), { floor: ["wreckfish 13/13"] }],
      [{ hunt: "a2-first-lamp", floor: ["grenadier", "wreckfish^9"], food: 1 }, (w) => w.end([["grenadier", "e"]]), { floor: ["grenadier 3/2", "wreckfish 13/13"] }],
      [{ hunt: "a2-first-lamp", floor: ["grenadier", "fry"] }, (w) => w.end(), { floor: ["grenadier 3/2"] }],
    ],
  },
  "first-turn-safe": { says: "no", plays: [], run: () => expect(FIGHTS.filter((f) => new Water({ hunt: f.key }).hurt > 0).map((f) => f.key)).toEqual([]) },
  "frenzy-end": {
    says: "no",
    plays: [],
    run: () => {
      const w = new Water({});
      const lost: number[] = [];
      for (let turn = 2; turn < 16; turn++) {
        w.state.run.hp = w.state.run.maxHp;
        w.end();
        lost.push(w.hurt);
      }
      const frenzied = lost.slice(6 - 2);
      expect(frenzied.every((n, i) => i === 0 || n > frenzied[i - 1]!)).toBe(true);
    },
  },
  // ---- cards
  "source-at-once": { says: "yes", plays: [[{ hand: ["source-glow"] }, (w) => w.cast("source-glow"), { paid: -1 }], [{ hand: ["reef-edge"] }, (w) => w.cast("reef-edge"), { paid: 0 }]] },
  "source-none": { says: "no", plays: [[{ deck: ["nip", "scraps", "krill", "source-heat", "moray"] }, (w) => w.end(), { hand: ["nip", "source-heat"] }]] },
  "stones-count": { says: "yes", plays: [[{ hand: ["settle+"], sources: ["source-glow"] }, (w) => { Object.assign(w.s.stones, { n: 2, colours: ["glow", "heat"] }); return w.cast("settle+"); }, { food: 3, sources: 3 }]] },
  "mana-kept": { says: "no", plays: [[{}, (w) => w.take({ t: "endTurn", payload: "" }), { also: (w) => expect(w.s.mana).toEqual({ glow: 0, drift: 0, heat: 0, any: 0 }) }]] },
  "deck-empty": { says: "fact", plays: [[{ deck: [], spent: ["nip", "scraps"] }, (w) => w.end(), { hand: ["nip", "scraps"], spent: [], deck: [] }]] },
  "hand-over": {
    says: "fact",
    plays: [
      [
        { hand: ["krill", "moray", "settle", "nip", "scraps", "grouper", "goatfish", "rockfish", "wreckfish"], deck: ["undertow", "sinking"] },
        (w) => w.take({ t: "endTurn", payload: `;spend:${w.es.enc.piles.hand[2]!.uid}` }),
        { spent: ["settle"], hand: ["krill", "moray", "nip", "scraps", "grouper", "goatfish", "rockfish", "wreckfish", "undertow", "sinking"].sort() },
      ],
    ],
  },
  "held-two": { says: "yes", plays: [[{ hand: ["false-bottom", "false-bottom", "rockfish"] }, (w) => w.cast("false-bottom").cast("false-bottom").cast("rockfish"), { dealt: 2 }]] },
  // ---- how the words meet
  "hunt-shares": { says: "fact", plays: [[{ hunt: "eater", food: 3 }, (w) => w.end().end().end(), { food: 0 }], [{ kin: ["kin-hagfish-1", "kin-hagfish-1"], food: 1 }, (w) => w.end().end(), { kin: ["kin-hagfish-1 3/3", "kin-hagfish-1 2/2"], food: 0 }]] },
  "vent-or-eat": { says: "fact", plays: [[{ floor: ["ventworm", "goatfish"], hand: ["scraps"] }, (w) => w.cast("scraps").end([["goatfish", "e"]]), { dealt: 3, floor: ["ventworm 1/4", "goatfish 3/4"] }], [{ floor: ["ventworm", "goatfish"], hand: ["scraps"] }, (w) => w.cast("scraps").end(), { dealt: 6 }]] },
  "strike-kin": { says: "no", plays: [[{ floor: ["wreckfish"], kin: ["kin-squid-1"] }, (w) => w.end([["wreckfish", "s"]]), { dealt: 4, kin: ["kin-squid-1 2/2"] }], [{ floor: ["wreckfish"], kin: ["kin-squid-1"] }, refused((w) => w.end([["wreckfish", "s>kin-squid-1"]])), {}]] },
  "through-sum": { says: "fact", plays: [[{ floor: ["fry"] }, (w) => w.end([["fry", "g>h"]]), { hurt: 2 }], [{ floor: ["grenadier^1"] }, (w) => w.end([["grenadier", "g>h"]]), { hurt: LIGHT - 2 - 1 }]] },
  "shoal-both": { says: "yes", plays: [[{ floor: ["krill", "krill"] }, (w) => w.end([["krill", "s"], ["krill", "s"]]), { dealt: 4 }]] },
  "shoal-blocked": { says: "yes", plays: [[{ floor: ["krill^4", "fry"], kin: ["kin-isopod-1"] }, (w) => w.end([["krill", "s"], ["fry", "s"]]), { dealt: 5 + 1, floor: ["krill 5/5"] }]] },
  "rise-pay": { says: "yes", plays: [[{ floor: ["nautilus"] }, (w) => { w.rise("nautilus").cast("nautilus"); expect(w.paid).toBe(2); w.end().rise("nautilus").cast("nautilus"); }, { paid: 1 }]] },
  "act-new": { says: "no", plays: [[{ hand: ["splitting-star"] }, refused((w) => w.cast("splitting-star").act("splitting-star")), {}], [{ hand: ["splitting-star"] }, (w) => w.cast("splitting-star").end().act("splitting-star"), { floor: ["splitting-star 1/1", "splitting-star 1/1"] }], [{ hand: ["splitting-star"], keepsakes: ["ships-bell"] }, (w) => w.cast("splitting-star").act("splitting-star"), { floor: ["splitting-star 1/1", "splitting-star 1/1"] }]] },
  "young-strikes": { says: "yes", plays: [[{ hand: ["wreckfish", "gobble"], food: 3 }, (w) => w.cast("wreckfish", { young: true }).end().cast("gobble", { name: ["wreckfish"] }).end([["wreckfish", "s"]]), { dealt: 4 }], [{ hand: ["wreckfish", "gobble"], food: 3 }, refused((w) => w.cast("wreckfish", { young: true }).cast("gobble", { name: ["wreckfish"] }).end([["wreckfish", "s"]])), {}]] },
  "young-counts": { says: "yes", plays: [[{ hand: ["false-bottom", "wreckfish"], food: 3 }, (w) => w.cast("false-bottom").cast("wreckfish", { young: true }), { dealt: 1 }], [{ hand: ["false-bottom", "wreckfish"], food: 3 }, (w) => w.cast("false-bottom").cast("wreckfish", { young: true }).end().end([["wreckfish", "e"]]).end([["wreckfish", "e"]]), { dealt: 2 }]] },
  "young-does": { says: "fact", plays: [[{ hand: ["wreckfish"] }, (w) => w.cast("wreckfish", { young: true }).end().end([["wreckfish", "s"]]), { dealt: 1 }], [{ hand: ["wreckfish"] }, (w) => w.cast("wreckfish", { young: true }).end([["wreckfish", "g>h"]]), { hurt: 2, food: 1 }]] },
  // A Thread hits the 3/3 for 1 and leaves it Stung 2: were the two added, it would sink.
  "sting-damage": { says: "no", plays: [[{ floor: ["rockfish^1"], kin: ["kin-thread-1"] }, (w) => w.end().end([["rockfish", "g>kin-thread-1"]]), { floor: ["rockfish 3/3"], also: (w) => expect(w.follower("rockfish").damage).toBe(2) }]] },
  "dazzle-odd": { says: "fact", plays: [[{ hunt: "eater", hand: ["bomber-worm"] }, (w) => w.cast("bomber-worm", { at: "hunter" }).end(), { hurt: 2 }], [{ hunt: "eater" }, (w) => w.end(), { hurt: 5 }]] },
  "ink-trick": { says: "no", plays: [[{ floor: ["grouper"], hand: ["nip"] }, (w) => w.ink("nip:h"), { floor: ["grouper 2/3"], dealt: 1 }], [{ floor: ["grouper"], hand: ["nip"] }, (w) => w.cast("nip", { at: "hunter" }), { floor: ["grouper 3/3"], dealt: 2 }]] },
  "ink-again": { says: "no", plays: [[{ hand: ["krill", "krill", "krill"] }, refused((w) => w.ink("krill").ink("krill", "krill")), {}]] },
  "new-again": { says: "yes", plays: [[{ floor: ["wreckfish"], hand: ["undertow"] }, refused((w) => w.cast("undertow", { name: ["wreckfish"] }).cast("wreckfish").end([["wreckfish", "s"]])), {}], [{ floor: ["wreckfish"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["wreckfish"] }).cast("wreckfish").end([["wreckfish", "g>h"]]), { hurt: 0 }]] },
  "frenzy-when": {
    says: "no",
    plays: [],
    run: () => expect(new Set(FIGHTS.map((f) => foeOf(game, idOf(hunterOf(f.key)) as EnemyId)!.stages!.frenzies)).size).toBeGreaterThan(1),
  },
};
