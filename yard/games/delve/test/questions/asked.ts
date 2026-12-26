// The proofs of what the search of the wiki was asked and had no answer to (wiki/questions.ts, 2026-12-24), each by its
// question's id: the answer played through the game's real `step`, and the contrast with it (helpers/proof.ts).
//
// What an answer says of the page's own controls (UNDO, a press on a laid card) is played on the page's session
// (against.ts `page`). The words of a button are held where the button is drawn, client/test/things.test.tsx.

import { expect } from "vitest";
import type { ActNo, CaseId, CaseTier, Difficulty, GameState } from "../../../../packages/core/src/index.ts";
import { actionKey, bossCase, cardLabel, cloneState, createLog, endDay, finishEndedEncounters, legalActions, makeMap, newRun, relicId, rollFenceStock, seed, startEncounter, step, tierMark } from "../../../../packages/core/src/index.ts";
import { eventPage } from "../../client/event.ts";
import { EVENTS, betOf, givesOf } from "../../content/events.ts";
import { game as pack } from "../../content/index.ts";
import { KEEP } from "../../mechanics/course/keepsakes.ts";
import { STARTER, kindId } from "../../mechanics/course/kinds.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { PICK, STEPPED } from "../../wiki/questions.ts";
import { BOSS_KEEPSAKES } from "../../wiki/run.ts";
import type { Card, Setup } from "../helpers/asked-fight.ts";
import { FRAIL, HP, IDLE, fight, lost } from "../helpers/asked-fight.ts";
import type { Proofs } from "../helpers/proof.ts";
import { atEvent, layOne, onMap, optionOf, page, press, take } from "./against.ts";

const t = courseTuning(pack);
const ECO = pack.content.economy;
/** Nobody sleeps by the seam, and she has health for all of it. */
const LONG = { hp: 900, alone: true } as const;

/** A fight of the pack won by a Wren with these keepsakes: what it lays out, choice by choice, the first of each taken, and the run past it. */
function paid(caseId: (s: GameState) => CaseId, act: ActNo, relics: readonly string[] = []) {
  let s = cloneState(newRun(pack, { seed: seed(7), difficulty: "regular" }));
  s.run.act = act;
  s.run.map = makeMap(pack, s.run, act);
  s.run.map.at = s.run.map.stops.at(-1)!.id;
  (s.run as { relics: readonly string[] }).relics = relics.map((k) => relicId(`delve_${k}`));
  startEncounter({ game: pack, state: s, log: createLog(false) }, { caseId: caseId(s), soured: false, street: null });
  if (s.screen.screen !== "encounter") throw new Error("no fight opened");
  s.screen.enc.outcome = "victory";
  finishEndedEncounters({ game: pack, state: s, log: createLog(false) });
  const keepsakes: number[] = [];
  while (s.screen.screen === "reward") {
    const head = s.screen.queue[0]!;
    if ("options" in head && (head.choice === "eliteRelic" || head.choice === "bossRelic")) keepsakes.push(head.options.length);
    const all = legalActions(pack, s), r = step(pack, s, (all.find((l) => l.action.t === "takeRelic") ?? all.find((l) => l.action.t === "skipCard") ?? all[0]!).action);
    if (!r.ok) throw new Error(r.rejected.reason);
    s = r.state;
  }
  return { keepsakes, held: s.run.relics.length - relics.length, end: s.screen.screen === "over" ? s.screen.result : "goes on" };
}
const boss = (act: ActNo, relics?: readonly string[]) => paid((s) => bossCase(pack, s.run), act, relics);
const ofTier = (tier: CaseTier, relics?: readonly string[]) => paid(() => Object.values(pack.content.cases).find((c) => c.act === 1 && c.tier === tier)!.id, 1, relics);

/** A run begun on the page and lost there, Work pressed over and over with nothing laid. */
async function lostRun(difficulty: Difficulty) {
  const { run } = (await page()).begun(difficulty), first = run.obs();
  expect(run.lostFight()).toBeNull();
  let before: unknown = null;
  for (let i = 0; i < 80 && run.legal().some((l) => l.key === "work"); i++) {
    before = run.obs();
    press(run, "work");
  }
  return { run, first, before };
}

export const PROOFS: Proofs = {
  "unlaid-cards": {
    says: "fact",
    shows: "a hand of six with nothing laid is the discard pile a turn later and six others are the hand; the third hand takes the two cards left to draw and four of the twelve; Set Aside keeps two of the hand, Deep Pocket one, and with neither none of it stays",
    play: () => {
      const f = fight(Array.from({ length: 14 }, () => "pick" as const), LONG);
      const hand = () => f.enc.piles.hand.map((h) => h.uid), drawn = t.lengths[0]! + t.drawOver, one = hand();
      expect(one).toHaveLength(drawn);
      f.work();
      expect([...f.enc.piles.discard].sort()).toEqual([...one].sort());
      const two = hand();
      expect([two.length, two.filter((u) => one.includes(u))]).toEqual([drawn, []]);
      const left = [...f.enc.piles.unseen];
      expect(left).toHaveLength(14 - 2 * drawn);
      f.work();
      expect([hand().length, left.every((u) => hand().includes(u)), f.enc.piles.discard]).toEqual([drawn, true, []]);
      /** How many of a hand that is not laid are in the next, from a deck of three hands. */
      const stay = (row: string, relics: readonly string[] = []): number => {
        const g = fight(["aside", ...Array.from({ length: 17 }, () => "pick" as const)], { ...LONG, relics });
        for (let n = 2; !g.hand.includes("aside"); n++) {
          if (n > 9) throw new Error("no Set Aside was drawn");
          g.work();
        }
        const were = g.enc.piles.hand.map((h) => h.uid);
        g.work(row);
        return g.enc.piles.hand.filter((h) => were.includes(h.uid)).length;
      };
      expect([stay(""), stay("aside@1"), stay("", ["saltpouch"])]).toEqual([0, 2, KEEP.saltpouch.cards]);
    },
  },
  "see-deck": {
    says: "fact",
    shows: "in a fight the page is given the hand, the discard pile card by card and how many are left to draw, which together are the deck, turn after turn; that the corner's sign and D open the deck is client/test/things.test.tsx's",
    play: () => {
      const deck = [...STARTER, ...STARTER], f = fight(deck, LONG);
      for (let i = 0; i < 4; i++, f.work()) {
        const { hand, discard, unseenCount } = f.screen;
        expect([i, hand.length + discard.length + unseenCount]).toEqual([i, deck.length]);
        if (i === 1) expect(discard.length).toBe(t.lengths[0]! + t.drawOver);
      }
    },
  },
  "card-order": {
    says: "yes",
    shows: "a Pick right of a Step Up hits for more than one left of it, by the numbers said, and a Pick right of a Cairn for more than one left of it",
    play: () => {
      const hits = (row: string) => fight(["shim", "pick", "cairn"], LONG).work(row).hits.map(([, n]) => n);
      expect([hits("shim@1 pick@2").at(-1), hits("pick@1 shim@2")[0]]).toEqual([STEPPED, PICK[0]]);
      expect(hits("cairn@1 pick@2").at(-1)!).toBeGreaterThan(hits("pick@1 cairn@2")[0]!);
    },
  },
  "how-many-blocks": {
    says: "fact",
    shows: "each act's fights have as many blocks as said; a Set a Prop and a Rocking Stone laid have one more the next turn, a Pick laid none; with Stone Annex a fight opens with two more",
    play: () => {
      const blocks = (o: Setup) => fight(["pick"], o).course.blocks.length;
      expect((["fell", "salt", "hall"] as const).map((place) => blocks({ place }))).toEqual([...t.lengths]);
      const after = (card: "prop" | "foot" | "pick") => fight([card], LONG).work(`${card}@1`).course.blocks.length - t.lengths[0]!;
      expect([after("prop"), after("foot"), after("pick")]).toEqual([1, 1, 0]);
      expect(blocks({ relics: ["annex"] })).toBe(t.lengths[0]! + KEEP.annex.blocks);
    },
  },
  "move-laid": {
    says: "yes",
    shows: "on the page a card laid can be laid on another block and be taken back, and taken back all is as it was; once Work is pressed no card of the row can be",
    play: async () => {
      const { run } = (await page()).begun("regular"), before = run.obs();
      const ways = (is: string) => run.legal().filter((l) => l.action.t === is);
      layOne(run);
      const [laid, ...more] = ways("lift").map((l) => l.key);
      expect(more).toEqual([]);
      press(run, ways("move").find((l) => l.key.startsWith(`${laid!.replace("lift", "move")}@`))!.key);
      expect(ways("lift").map((l) => l.key)).toEqual([laid]);
      press(run, laid!);
      expect(run.obs()).toEqual(before);
      layOne(run);
      press(run, "work");
      expect([ways("move"), ways("lift")]).toEqual([[], []]);
    },
  },
  "plus-on-a-card": {
    says: "fact",
    shows: "a card's name has as many pluses as levels above the first; a Pick and a Pick+ hit for the numbers said (that the forge raises one card a level is raise-one-copy's)",
    play: () => {
      const def = pack.content.cards[kindId("pick")]!;
      expect([1, 2, 3, 4].map((tier) => cardLabel({ name: def.name, tierMark: tierMark(pack, def, tier) }))).toEqual(["Pick", "Pick+", "Pick++", "Pick+++"]);
      expect([1, 2].map((tier) => fight([["pick", tier]], LONG).work("pick@1").hits.map(([, n]) => n))).toEqual([[PICK[0]], [PICK[1]]]);
    },
  },
  "stops-a-hit": {
    says: "fact",
    shows: "a hit a Brace can take leaves the wall as an idle foe would; one of 5 more than both can take costs the wall all it has and Wren the 5; of two walls the one nearest the foes is hit; one that reaches leaves the wall whole and costs her what the Brace lets through",
    play: () => {
      const deck: Card[] = ["brace", "wall", "wall"], row = "brace@1 wall@2", big = 60;
      const guard = big - lost("brace@1", deck, { foes: [{ hit: big }] }), wall = fight(deck, LONG).work(row).on(2)!.health;
      expect(guard).toBeGreaterThan(0);
      expect(fight(deck, { foes: [{ hit: guard }] }).work(row).on(2)!.health).toBe(wall);
      const through = fight(deck, { foes: [{ hit: guard + wall + 5 }] }).work(row);
      expect([through.on(2), through.hp]).toEqual([null, HP - 5]);
      const two = fight(deck, { foes: [{ hit: 1 }] }).work("wall@1 wall2@2");
      expect([two.on(1)!.health, two.on(2)!.health]).toEqual([wall, wall - 1]);
      const past = fight(deck, { foes: [{ hit: guard + 5, flags: ["reach"] }] }).work(row);
      expect([past.on(2)!.health, past.hp]).toEqual([wall, HP - 5]);
    },
  },
  "last-job-on-what": {
    says: "no",
    shows: "One Last Job goes neither on an empty block nor on a wall of its own row; a turn later it goes on that wall and on no empty block; on a Cairn it has the Pick to its right hit as a Pick three levels up does, and then the Cairn is off its block and among her cards again",
    play: () => {
      const f = fight(["lastjob", "wall"], LONG);
      expect([f.may("lastjob@1"), f.may("wall@1 lastjob@1"), f.may("lastjob@2 wall@1")]).toEqual([false, false, false]);
      f.work("wall@1");
      expect([f.may("lastjob@2"), f.may("lastjob@1")]).toEqual([false, true]);
      const job = fight(["lastjob", "cairn", "pick"], LONG).work("cairn@1").work("lastjob@1 pick@2"), { discard, hand, unseen } = job.enc.piles;
      expect(job.hits.at(-1)![1]).toBe(fight([["pick", 1 + 3]], LONG).work("pick@1").hits[0]![1]);
      expect(job.on(1)).toBeNull();
      expect([...discard, ...unseen, ...hand.map((h) => h.uid)]).toContain(job.uid("cairn"));
    },
  },
  "heaped-what": {
    says: "fact",
    shows: "a Brace, a Mattock and a Lampstone each go on a Heaped Cairn that stood, no second card in the same row does, and One Last Job there goes by its own words; the Brace laid there gives no Guard and is gone, and Drive Home in the same row hits more often than over one Cairn",
    play: () => {
      const f = fight(["heaped", "brace", "mattock", "lamp", "drive", "lastjob"], LONG).work("heaped@1");
      expect([f.may("brace@1"), f.may("mattock@1"), f.may("lamp@1"), f.may("brace@1 lamp@1")]).toEqual([true, true, true, false]);
      const brace = f.uid("brace"), bare = fight(["cairn", "drive"], LONG).work("cairn@1").work("drive@2");
      const one = f.work("brace@1 drive@2").hits.length;
      expect(one).toBeGreaterThan(bare.hits.length);
      expect([f.enc.piles.exhausted.includes(brace), f.enc.piles.hand.some((h) => h.uid === brace)]).toEqual([true, false]);
      const job = fight(["heaped", "lastjob"], LONG).work("heaped@1").work("lastjob@1");
      expect(job.on(1)).toBeNull();
    },
  },
  "anvil-again": {
    says: "yes",
    shows: "a Brace does not go on the Anvil and a Pick does, two turns running; it hits nobody, is in the hand the turn after each, and then hits as a Pick two levels up for each",
    play: () => {
      const f = fight(["anvil", "pick", "brace"], LONG).work("anvil@1"), hit = (tier: 2 | 3) => fight([["pick", tier]], LONG).work("pick@1").hits[0]![1];
      expect([f.may("brace@1"), f.may("pick@1")]).toEqual([false, true]);
      expect([f.work("pick@1").hits.length, f.may("pick@1"), f.may("pick@2")]).toEqual([0, true, true]);
      expect(f.work("pick@2").hits[0]![1]).toBe(hit(3));
      const g = fight(["anvil", "pick"], LONG).work("anvil@1").work("pick@1").work("pick@1");
      expect(g.course.kept[g.uid("pick")]).toBe(4);
    },
  },
  "capstone-where": {
    says: "fact",
    shows: "a Capstone goes on a Cairn and on a Cairn Wall, and on no free block; the Cairn lifts the Pick to its right that turn, its block is free after it, and from then on it lifts a Pick on block 1 and Drive Home counts it; a Cairn Wall leaves its block too, counts as before, and stops no hit any more",
    play: () => {
      const f = fight(["cairn", "capstone", "throughstone", "pick", "drive"], LONG).work("cairn@1 throughstone@2"), hit = (tier: 2 | 3) => fight([["pick", tier]], LONG).work("pick@1").hits[0]![1];
      expect([f.may("capstone@1"), f.may("capstone@2"), f.may("capstone@3")]).toEqual([true, true, false]);
      expect(f.work("capstone@1 pick@3").hits[0]![1]).toBe(hit(2));
      expect([f.on(1), f.may("pick@1")]).toEqual([null, true]);
      expect(f.work("pick@1").hits[0]![1]).toBe(hit(2));
      // The Cairn there and the wall that counts as one: twice twice.
      const both = f.work("drive@3").hits.length, bare = fight(["throughstone", "drive"], LONG).work("throughstone@2").work("drive@3").hits.length;
      expect(both).toBeGreaterThan(bare);
      // The wall alone, against a foe who hits: he meets it on its block, and her once it stands beside the blocks.
      const wall = fight(["throughstone", "capstone", "drive"], { ...LONG, foes: [{ hit: 3 }] }).work("throughstone@2");
      expect([wall.costs(), wall.work("capstone@2").on(2), wall.costs("drive@2"), wall.hits.length]).toEqual([0, null, 3, bare]);
    },
  },
  "grease-in-hand": {
    says: "fact",
    shows: "Elbow Grease goes on no block; with it in the hand a Pick on the last block digs what it dug and hits for its number, with two it hits twice, and without it only digs",
    play: () => {
      const dig = (...held: "grease"[]) => {
        const f = fight(["pick", ...held], { ...LONG, seam: { metal: 2, ore: 9 } });
        if (held.length > 0) expect([1, 2, 3, 4].filter((b) => f.may(`grease@${b}`))).toEqual([]);
        f.work(`pick@${t.lengths[0]}`);
        return { dug: f.course.dug, hits: f.hits.map(([, n]) => n) };
      };
      const none = dig();
      expect([none.dug > 0, none.hits]).toEqual([true, []]);
      expect(dig("grease")).toEqual({ dug: none.dug, hits: [PICK[0]] });
      expect(dig("grease", "grease")).toEqual({ dug: none.dug, hits: [PICK[0], PICK[0]] });
    },
  },
  "both-hands-levels": {
    says: "no",
    shows: "a Pick and a Pick+ beside Both Hands each hit twice, each for its own number; a Pick and a Brace beside it go once",
    play: () => {
      const hits = (left: Card, right: Card, row: string) => fight([left, "bothhands", right], LONG).work(row).hits.map(([, n]) => n).sort((a, b) => a - b);
      const both = hits("pick", ["pick", 2], "pick@1 bothhands@2 pick2@3");
      expect([both.filter((n) => n === PICK[1]).length, both.length]).toEqual([2, 5]);
      expect(hits("pick", "brace", "pick@1 bothhands@2 brace@3")).toHaveLength(2);
    },
  },
  "on-hard": {
    says: "fact",
    shows: "in every fight of Acts 2 and 3 every foe has more health on Hard, and eight turns with nothing laid cost no less, and more in most; in more than half of them blows come from behind, on Regular in none; what a fight heals and the Rubble are read from the run",
    play: () => {
      let [holes, harder] = [0, 0];
      const later = Object.values(pack.content.cases).filter((c) => c.act > 1);
      for (const c of later) {
        const [r, h] = [false, true].map((on) => fight(["brace"], { room: c.id, hp: 90_000, ...(on ? { hard: true as const } : {}) }));
        const hard = h!.foes.map((e) => e.maxHp);
        expect([c.name, r!.foes.map((e) => e.maxHp).filter((hp, i) => hp >= hard[i]!)]).toEqual([c.name, []]);
        expect(r!.course.behind).toBeUndefined();
        if (h!.course.behind !== undefined) holes++;
        for (let i = 0; i < 8; i++) for (const f of [r!, h!]) f.work();
        expect(r!.hp, c.name).toBeGreaterThanOrEqual(h!.hp);
        if (r!.hp > h!.hp) harder++;
      }
      expect(harder).toBeGreaterThan(later.length / 2);
      expect(holes).toBeGreaterThan(later.length / 2);
      const [regular, hard] = (["regular", "hard"] as const).map((difficulty) => Object.values(newRun(pack, { seed: seed(3), difficulty }).run.deck).filter((c) => c.card === pack.content.hardJunk).length);
      expect([regular, hard]).toEqual([0, 1]);
      const heals = (on: boolean) => fight(["pick"], { foes: [FRAIL], hp: 20, ...(on ? { hard: true as const } : {}) }).work("pick@1").hp - 20;
      expect([heals(false), heals(true)]).toEqual([ECO.healAfterCase.regular, ECO.healAfterCase.hard]);
    },
  },
  "leave-a-fight": {
    says: "no",
    shows: "in a fight every act of the rules is a Work, turn after turn, until it is won or she has no health left; on the page a run on Regular that went into a fight stands on the map again after UNDO, with the same ways on",
    play: async () => {
      const f = fight(["brace"], { ...LONG, foes: [{ hit: 1 }] });
      for (let i = 0; i < 5; i++, f.work()) expect([...new Set(legalActions(f.game, f.s).map((l) => l.action.t))]).toEqual(["endTurn"]);
      const map = onMap(1, (stops) => stops.find((x) => x.row === 2))!;
      endDay({ game: pack, state: map, log: createLog(false) });
      const run = (await page()).at(map), before = run.obs(), ways = run.legal().map((l) => l.key);
      press(run, ways.find((k) => k.startsWith("travel:") && take(map, k).screen.screen === "encounter")!);
      expect(run.legal().some((l) => l.key === "work")).toBe(true);
      while (run.undo());
      expect([run.obs(), run.legal().map((l) => l.key)]).toEqual([before, ways]);
    },
  },
  "get-keepsakes": {
    says: "fact",
    shows: "a Hard fight lays out one choice of two keepsakes, the bosses of Acts 1 and 2 one of three, the last boss and a Fight none, and she has one more after it, with six in her pack already too; a stall has them on its shelf and an Event gives one",
    play: () => {
      const six = ["saltpouch", "wedgebag", "everlit", "toll", "coin", "mossy"];
      for (const relics of [[], six]) {
        expect(ofTier("elite", relics)).toMatchObject({ keepsakes: [ECO.eliteRelicOffer], held: 1 });
        for (const act of [1, 2] as const) expect(boss(act, relics)).toMatchObject({ keepsakes: [BOSS_KEEPSAKES], held: 1 });
      }
      expect([ofTier("normal"), boss(3)]).toMatchObject([{ keepsakes: [], held: 0 }, { keepsakes: [], held: 0 }]);
      const s = cloneState(newRun(pack, { seed: seed(1), difficulty: "regular" }));
      s.run.fenceVisits = 1;
      expect(rollFenceStock(pack, s.run).relics.length).toBeGreaterThan(0);
      const at = atEvent("tinker", 1);
      expect(take(at, optionOf("tinker", "Buy something")).run.relics.length).toBe(at.run.relics.length + 1);
    },
  },
  "event-signs": {
    says: "fact",
    shows: "at every Event with choices, in every act it stands in, a choice's signs are its price on one side and what it gives on the other, and a gamble has a sign for each way it falls, with as many chances as it has; at the Tinker's Cups one way of the two gives nothing",
    play: () => {
      let bets = 0;
      for (const e of EVENTS.filter((x) => x.choices.length > 0))
        for (const act of e.acts) {
          const shown = eventPage(pack, atEvent(e.id, act))!.choices;
          e.choices.forEach((c, i) => {
            const v = shown[i]!, bet = betOf(c);
            expect([c.label, v.pays.length, v.bet]).toEqual([c.label, c.pays.length, bet !== null && bet !== undefined]);
            if (bet) {
              bets++;
              expect(v.ways.map((w) => [w.chances, w.gets.length])).toEqual(bet.map((o) => [o.weight, o.gets.length]));
            } else expect(v.ways.flatMap((w) => w.gets)).toHaveLength(givesOf(c).length);
          });
        }
      expect(bets).toBeGreaterThan(2);
      const cups = eventPage(pack, atEvent("cups", 2))!.choices[0]!;
      expect(cups.ways.map((w) => w.gets.length)).toEqual([1, 0]);
    },
  },
  "how-to-win": {
    says: "fact",
    shows: "a fight is won as the last foe falls, and not with one of two still standing; the bosses of the first two acts beaten, the run goes on, and with the third it is won",
    play: () => {
      expect(fight(["pick"], { foes: [FRAIL] }).work("pick@1").won).toBe(true);
      expect(fight(["pick"], { foes: [FRAIL, IDLE] }).work("pick@1").won).toBe(false);
      expect(pack.content.acts.map(({ act }) => boss(act).end)).toEqual(["goes on", "goes on", "won"]);
    },
  },
  "why-lost": {
    says: "fact",
    shows: "a run lost on the page has a fight the button can be asked about, on Regular and on Hard, and one that goes on has none; that it names the turn and the better way is played in client/test/ending.test.tsx",
    play: async () => {
      for (const difficulty of ["regular", "hard"] as const) expect((await lostRun(difficulty)).run.lostFight(), difficulty).not.toBeNull();
    },
  },
  "try-again": {
    says: "yes",
    shows: "a run lost on the page goes back a step on Regular, to the turn before the last Work, and on to the run's start, since no boss was beaten; on Hard it goes back not at all",
    play: async () => {
      const { run, before, first } = await lostRun("regular");
      expect(run.undo()).toBe(true);
      expect(run.obs()).toEqual(before);
      let back = false;
      while (run.undo()) back ||= JSON.stringify(run.obs()) === JSON.stringify(first);
      expect(back).toBe(true);
      const hard = await lostRun("hard");
      expect([hard.run.undoDepth(), hard.run.undo()]).toEqual([0, false]);
    },
  },
  "same-run": {
    says: "no",
    shows: "twelve runs have twelve maps, and their first fights and first cards to choose from are not all the same",
    play: () => {
      const runs = Array.from({ length: 12 }, (_, i) => newRun(pack, { seed: seed(i + 1), difficulty: "regular" }));
      const maps = runs.map((s) => JSON.stringify(makeMap(pack, s.run, 1).stops.map((x) => [x.row, x.kind, x.to, x.case ?? null])));
      expect(new Set(maps).size).toBe(runs.length);
      expect(new Set(runs.map((s) => legalActions(pack, s).map((l) => actionKey(l.action)).join() + JSON.stringify(s.screen))).size).toBeGreaterThan(6);
    },
  },
};
