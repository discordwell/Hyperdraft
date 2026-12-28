// The proofs of what the five keepsakes of 28 December 2026 do and where it ends (wiki/questions.ts), each by its
// question's id: the answer played through the game's real `step`, and the contrast with it (helpers/proof.ts).

import { expect } from "vitest";
import type { CardUid, GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState, createLog, legalActions, relicId, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { game as pack } from "../../content/index.ts";
import { CRACKS } from "../../content/statuses.ts";
import { KEEP, keepsakeId } from "../../mechanics/course/keepsakes.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { COURSE } from "../../mechanics/types.ts";
import type { Card, Fight, Foe, Setup } from "../helpers/asked-fight.ts";
import { FRAIL, IDLE, fight, lost } from "../helpers/asked-fight.ts";
import type { Proofs } from "../helpers/proof.ts";
import { atRest } from "./first.ts";

const HANDLE = { relics: ["longhandle"], alone: true } as const, BARE = { alone: true } as const;
/** What a row does to a foe that takes all of it. */
const does = (deck: readonly Card[], row: string): number => fight(deck, { ...BARE, foes: [IDLE] }).work(row).hurt();
/** The health each foe still standing has lost, the front one's first. */
const hurts = (f: Fight): number[] => f.foes.map((_, i) => f.hurt(i));

const BALE = { relics: ["bale"], alone: true } as const;
/** How many blocks gave Guard in the last Work. */
const bare = (f: Fight): number => f.events("strewn").length;

/** She has room for all that heals her. */
const SUPPER = { relics: ["supper"], alone: true, hp: 30 } as const;
/** The health the cards still waiting gave, and how many there were. */
function supper(f: Fight): { readonly cards: number; readonly health: number } {
  const from = f.told.findIndex((e) => e.e === "mech" && e.by === COURSE && e.ev === "fed"), then = f.told.slice(Math.max(0, from)).find((e) => e.e === "hp" && e.unit.unit === "player");
  return from < 0 ? { cards: 0, health: 0 } : { cards: f.events("fed")[0]!, health: then?.e === "hp" ? then.delta : 0 };
}

const tiers = (s: GameState): number[] => Object.values(s.run.deck).filter((c) => c.card === kindId("pick")).map((c) => c.tier).sort();

export const PROOFS: Proofs = {
  "handle-goes-on": {
    says: "yes",
    shows: "a hit that fells two weak foes gives the third what is left of it, and stops at a foe it does not fell; with no Long Handle the second loses nothing",
    play: () => {
      const n = does([["pick", 3]], "pick@1"), of = (foes: readonly Foe[], o: Setup) => fight([["pick", 3]], { ...o, foes }).work("pick@1");
      expect(n).toBeGreaterThan(5);
      expect(hurts(of([{ hp: 3 }, { hp: 2 }, IDLE], HANDLE))).toEqual([n - 5]);
      expect(hurts(of([{ hp: 3 }, IDLE, IDLE], HANDLE))).toEqual([n - 3, 0]);
      expect(hurts(of([{ hp: 3 }, { hp: 2 }, IDLE], BARE))).toEqual([0, 0]);
    },
  },
  "handle-each-hit": {
    says: "fact",
    shows: "of two hits the first fells nobody and gives nothing on, and the second gives on its own rest; a Bounce Back that fells the foe who hit the wall gives on its rest; Cracks that fell a foe give on nothing",
    play: () => {
      const deck: readonly Card[] = ["cairn", "drive"], one = fight(deck, { ...BARE, foes: [IDLE] }).work("cairn@1 drive@2").hits.map(([, n]) => n);
      expect([one.length, one[0]]).toEqual([2, one[1]]);
      const hp = one[0]! + 1;
      expect(hurts(fight(deck, { ...HANDLE, foes: [{ hp }, IDLE] }).work("cairn@1 drive@2"))).toEqual([2 * one[0]! - hp]);
      expect(hurts(fight(deck, { ...BARE, foes: [{ hp }, IDLE] }).work("cairn@1 drive@2"))).toEqual([0]);
      const walls: readonly Card[] = ["buttress", "wall"], back = fight(walls, { ...BARE, foes: [{ hit: 1 }] }).work("buttress@1 wall@2").hurt();
      expect(back).toBeGreaterThan(1);
      const met = (o: Setup) => hurts(fight(walls, { ...o, foes: [{ hp: 1, hit: 1 }, IDLE] }).work("buttress@1 wall@2"));
      expect([met(HANDLE), met(BARE)]).toEqual([[back - 1], [0]]);
      const f = fight(["brace"], { ...HANDLE, foes: [{ hp: 3 }, IDLE] });
      (f.foes[0]!.statuses as Record<string, number>)[CRACKS] = 30;
      expect(hurts(f.work())).toEqual([0]);
    },
  },
  "handle-last-foe": {
    says: "fact",
    shows: "a Chisel that fells the last foe gives its rest to the one in front of him; a hit on every foe that fells the last one gives the first no more than its own hit",
    play: () => {
      const foes: readonly Foe[] = [IDLE, { hp: 2 }], n = does([["chisel", 3]], "chisel@1");
      const chisel = (o: Setup) => hurts(fight([["chisel", 3]], { ...o, foes }).work("chisel@1"));
      expect([chisel(HANDLE), chisel(BARE)]).toEqual([[n - 2], [0]]);
      const every = (o: Setup) => fight(["sledge"], { ...o, foes }).work("sledge@1");
      expect([every(HANDLE).foes.length, hurts(every(HANDLE))]).toEqual([1, hurts(every(BARE))]);
    },
  },
  "handle-crowbar": {
    says: "no",
    shows: "a Crowbar gives the second foe the same with a Long Handle as without, and more than its own rest",
    play: () => {
      const n = does(["crowbar"], "crowbar@1"), bar = (o: Setup) => hurts(fight(["crowbar"], { ...o, foes: [{ hp: 5 }, IDLE] }).work("crowbar@1"));
      expect(bar(HANDLE)).toEqual(bar(BARE));
      expect(bar(HANDLE)[0]).toBeGreaterThan(n - 5);
    },
  },

  "mould-price": {
    says: "no",
    shows: "a fight won with ore for one raise and three Picks in the deck: all three go up and the ore of one raise is gone; without a Clay Mould one goes up for as much",
    play: () => {
      const raise = (relics: readonly string[]) => {
        const f = fight(["pick", "pick", "pick"], { foes: [FRAIL], relics, run: { [COURSE]: { ore: { 2: 5 } } } }).work("pick@1");
        f.act(`mech:${COURSE}:raise:${f.uid("pick")}`);
        return [tiers(f.s), f.oreAll];
      };
      const [all, left] = raise(["mould"]), [one, same] = raise([]);
      expect([all, one, left]).toEqual([[2, 2, 2], [1, 1, 2], same]);
      expect(left).toBeLessThan(5);
    },
  },
  "mould-other-level": {
    says: "no",
    shows: "of two plain Picks and one a level up, the plain ones go up together and the third stays; raised by itself, it leaves the plain ones where they are",
    play: () => {
      const won = () => fight(["pick", "pick", ["pick", 2]], { act: 3, place: "hall", foes: [FRAIL], relics: ["mould"], run: { [COURSE]: { ore: { 2: 9, 3: 9, 4: 9 } } } }).work("pick@1");
      const plain = won(), first = plain.act(`mech:${COURSE}:raise:${plain.uid("pick")}`), up = won(), third = up.act(`mech:${COURSE}:raise:${up.uid("pick3")}`);
      const at = (f: Fight) => ["pick", "pick2", "pick3"].map((p) => f.s.run.deck[f.uid(p)]!.tier);
      expect(at(first)[0]).toBe(at(first)[1]);
      expect([at(first)[0]! > 1, at(first)[2]]).toEqual([true, 2]);
      expect([at(third).slice(0, 2), at(third)[2]! > 2]).toEqual([[1, 1], true]);
    },
  },
  "mould-at-a-rest": {
    says: "yes",
    shows: "every Pick of the deck goes up with the one raised in a night at a Rest, and with a raise owed for no ore; without a Clay Mould one does",
    play: () => {
      const night = (held: boolean) => {
        const s = atRest((x) => void (held && x.run.relics.push(relicId(keepsakeId("mould")))));
        const pick = Object.values(s.run.deck).find((c) => c.card === kindId("pick"))!.uid, sit = legalActions(pack, s).find(({ action: a }) => a.t === "mech" && a.payload.startsWith("sit:") && s.run.deck[Number(a.payload.slice(4)) as CardUid]!.card === s.run.deck[pick]!.card)!;
        const r = step(pack, s, sit.action);
        if (!r.ok) throw new Error(r.rejected.reason);
        return tiers(r.state);
      };
      expect([new Set(night(true)), night(true).length > 1]).toEqual([new Set([2]), true]);
      expect(night(false).filter((t) => t === 2).length).toBe(1);
      const f = fight(["pick", "pick", "pick"], { foes: [FRAIL], relics: ["mould"], run: { [COURSE]: { ore: {}, free: 1 } } }).work("pick@1");
      expect(tiers(f.act(`mech:${COURSE}:raise:${f.uid("pick")}`).s)).toEqual([2, 2, 2]);
    },
  },

  "tortoise-adds-up": {
    says: "yes",
    shows: "six turns of one Brace each start with one Brace's Guard more than the last; without a Tortoise each starts with none",
    play: () => {
      const turns = (relics: readonly string[]) => {
        const f = fight(["brace"], { ...BARE, foes: [IDLE], relics });
        return Array.from({ length: 6 }, () => f.work("brace@1").enc.player.block);
      };
      const kept = turns(["tortoise"]);
      expect(kept[0]).toBeGreaterThan(0);
      expect(kept).toEqual([1, 2, 3, 4, 5, 6].map((n) => n * kept[0]!));
      expect(turns([])).toEqual([0, 0, 0, 0, 0, 0]);
    },
  },
  "tortoise-next-fight": {
    says: "no",
    shows: "with the Guard of two turns she wins, and the next fight opens with none",
    play: () => {
      const f = fight(["brace", "pick"], { ...BARE, foes: [FRAIL], relics: ["tortoise"] }).work("brace@1");
      expect(f.enc.player.block).toBeGreaterThan(0);
      f.work("brace@1 pick@2");
      expect(f.won).toBe(true);
      const s = cloneState(f.s);
      startEncounter({ game: f.game, state: s, log: createLog(false) }, { caseId: caseId("asked"), soured: false, street: null });
      expect(s.screen.screen === "encounter" && s.screen.enc.player.block).toBe(0);
    },
  },

  "bale-which": {
    says: "fact",
    shows: "with nothing laid every block gives its Guard, the one with the ore too; a card of two blocks takes two of them, a card on the ore's block that one, and a wall one on the turns after it was laid as well",
    play: () => {
      const f = fight(["mattock", "wall", "pick"], { ...BALE, foes: [IDLE] }), len = f.state.len, after = (row: string) => bare(fight(["mattock", "wall", "pick"], { ...BALE, foes: [IDLE] }).work(row));
      expect([after(""), after("mattock@1"), after(`pick@${len}`)]).toEqual([len, len - 2, len - 1]);
      expect([bare(f.work("wall@2")), bare(f.work())]).toEqual([len - 1, len - 1]);
      expect(f.events("strewn")).toEqual(Array.from({ length: len - 1 }, () => KEEP.bale.guard));
    },
  },
  "bale-when": {
    says: "yes",
    shows: "a foe's own hit meets the Guard of every empty block, wherever the card lies; a snap meets that of the blocks to the left of the card alone",
    play: () => {
      const blow = (row: string) => lost(row, ["pick"], { ...BALE, foes: [{ hit: 40 }] }), snap = (row: string) => lost(row, ["pick"], { ...BALE, foes: [{ snaps: 40 }] });
      const len = fight(["pick"], BALE).state.len;
      expect([blow("pick@1"), blow("pick@3")]).toEqual([40 - (len - 1) * KEEP.bale.guard, 40 - (len - 1) * KEEP.bale.guard]);
      expect([snap("pick@1"), snap("pick@3")]).toEqual([40, 40 - 2 * KEEP.bale.guard]);
    },
  },

  "supper-which": {
    says: "fact",
    shows: "a Pick fells the last foe with two cards to its right, one more in her hand and a wall of the turn before: two heal her; with the Pick to the right of them none does",
    play: () => {
      const won = (row: string) => supper(fight(["pick", "brace", "brace", "brace", "wall"], { ...SUPPER, foes: [{ hp: 1 }] }).work("wall@4").work(row));
      expect(won("pick@1 brace@2 brace2@3")).toEqual({ cards: 2, health: 2 * KEEP.supper.heals });
      expect(won("brace@1 brace2@2 pick@3")).toEqual({ cards: 0, health: 0 });
    },
  },
  "supper-wide": {
    says: "no",
    shows: "a Mattock of two blocks still waiting heals as much as a Brace of one",
    play: () => {
      const won = (row: string) => supper(fight(["pick", "mattock", "brace"], { ...SUPPER, foes: [FRAIL] }).work(row));
      expect(won("pick@1 mattock@2")).toEqual({ cards: 1, health: KEEP.supper.heals });
      expect(won("pick@1 brace@2")).toEqual(won("pick@1 mattock@2"));
    },
  },
  "supper-full": {
    says: "no",
    shows: "one health short of full, two cards still waiting give that one back; far from full the fight won gives her what it does without them, and theirs on top",
    play: () => {
      const won = (hp: number, relics: readonly string[]) => fight(["pick", "brace", "brace"], { ...BARE, foes: [FRAIL], hp, relics }).work("pick@1 brace@2 brace2@3");
      const most = won(30, []).s.run.maxHp;
      expect([won(most - 1, ["supper"]).hp, supper(won(most - 1, ["supper"])).health]).toEqual([most, 1]);
      expect(won(30, ["supper"]).hp - won(30, []).hp).toBe(2 * KEEP.supper.heals);
    },
  },
};
