// Bible part 4 sections 1 and 3: every Bruiser and Grifter reward card that is
// not a part 1 sample, base and upgraded. The text is rendered by the engine
// and compared with the bible's table; each card is then played through the
// real `step` in a small hand-built state, with exact amounts, targets and timing.

import { describe, expect, it } from "vitest";
import type { CardDef, Effect, EnemyDef, GameState, HabitFace, Op } from "@yard/core";
import { actionId, cardText, enemyId, observe, OPS_ALLOWED_IN, triggerFeedsItself, upgradeText } from "@yard/core";
import { bruiserCards } from "../src/cards/bruiser.ts";
import { grifterCards } from "../src/cards/grifter.ts";
import { act, ADVANCER, notSample, BITER, caseOf, caseShape, DUMMY, edit, enc, end, flatEvents, gameWith, play, POST, start, symbolsGoal } from "./verify/helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const big = { key: "big", goals: [symbolsGoal(40, ...ALL)] as never };

const GRABBER = enemyId("bg_grabber");
function pattern(name: string, effect: Op[]) {
  const a = { id: actionId("act"), name, effect };
  return { actions: [a] as [typeof a], opener: [], then: { kind: "cycle" as const, order: [a.id] as [typeof a.id] }, swaps: [] };
}
const grabber: EnemyDef = { id: GRABBER, name: "Grabber", acts: [1], role: "test", hp: 100, pattern: pattern("Grab", [{ op: "applyStatus", status: "exposed", stacks: 2, target: { sel: "player" } }]), triggers: [] };

const filler: CardDef = { id: "book_a" as never, name: "book_a", rarity: "common", archetype: "neutral", type: "skill", symbols: ["book"], base: { cost: 0, keywords: [], effect: [] }, upgraded: { cost: 0, keywords: [], effect: [] } };
const FILLER = ["book_a", "book_a", "book_a", "book_a", "book_a", "book_a", "book_a", "book_a"];

const G = gameWith({
  cards: [...bruiserCards, ...grifterCards, filler],
  enemies: [grabber],
  cases: [
    caseOf("bg_arena", { enemies: [POST, POST], steps: [big] }),
    caseOf("bg_dummy", { enemies: [DUMMY, POST], steps: [big] }),
    caseOf("bg_dummies", { enemies: [DUMMY, DUMMY, POST], steps: [big] }),
    caseOf("bg_grab", { enemies: [GRABBER], steps: [big] }),
    caseOf("bg_wave", { enemies: [DUMMY], steps: [big], waves: [{ enemies: [{ enemy: POST, cast: null, ownStep: null }, { enemy: POST, cast: null, ownStep: null }], turn: 3 }] }),
    caseOf("bg_rival", { enemies: [ADVANCER, POST], steps: [big], rival: { name: "R", meter: 4, advancedBy: [ADVANCER], result: [] } }),
    caseOf("bg_biters", { enemies: [BITER, BITER], steps: [big], scene: { name: "Smoke", pattern: pattern("Smoke", [{ op: "damage", amount: 1, times: 1, target: { sel: "player" } }]) } }),
  ],
});


type Entry = string | { card: string; upgraded: boolean };
/** The listed cards are uids 1..n and the first hand; plain 0-cost book cards follow. */
function begin(kase: string, first: Entry[], opts: { relics?: string[] } = {}): GameState {
  return start(G, { case: kase, deck: [...first, ...FILLER], relics: opts.relics ?? [] });
}
const at = (card: string, upgraded: boolean): Entry => ({ card, upgraded });

const hp = (s: GameState, uid: number) => enc(s).enemies.find((e) => e.uid === uid)?.hp;
const status = (s: GameState, uid: number, st: "exposed" | "shaken" | "bleeding" | "grit") => enc(s).enemies.find((e) => e.uid === uid)!.statuses[st];
const me = (s: GameState) => enc(s).player;
const handUids = (s: GameState) => enc(s).piles.hand.map((h) => h.uid as number);
const hits = (s: GameState, card: number, target: number | null) =>
  flatEvents(act(G, s, { t: "play", card: card as never, target: target as never }).events).filter((e) => e.e === "hit").map((e) => e["amount"]);
const where = (s: GameState, uid: number) => {
  const p = enc(s).piles;
  if (p.discard.includes(uid as never)) return "discard";
  if (p.exhausted.includes(uid as never)) return "exhausted";
  if (p.habits.includes(uid as never)) return "habits";
  return "other";
};
const withGrit = (s: GameState, n: number) => edit(s, (c) => void (enc(c).player.statuses.grit = n));
const withShaken = (s: GameState, uid: number, n: number) => edit(s, (c) => void (enc(c).enemies.find((e) => e.uid === uid)!.statuses.shaken = n));
const withBleeding = (s: GameState, uid: number, n: number) => edit(s, (c) => void (enc(c).enemies.find((e) => e.uid === uid)!.statuses.bleeding = n));

// ---------------------------------------------------------------------------
// The tables of bible part 4, sections 1 and 3.

type Row = { id: string; rarity: string; cost: number; type: string; symbols: string[]; text: string; upgraded: string };
const table: Row[] = [
  { id: "spit_on_your_hands", rarity: "common", cost: 1, type: "attack", symbols: ["boot", "key"], text: "Deal 7 damage. Spent: gain 1 Grit.", upgraded: "Deal 10 damage. Spent: gain 1 Grit." },
  { id: "sucker_punch", rarity: "common", cost: 1, type: "attack", symbols: ["boot", "lens"], text: "Apply 1 Exposed. Deal 3 damage 3 times.", upgraded: "Apply 2 Exposed. Deal 3 damage 3 times." },
  { id: "combination", rarity: "uncommon", cost: 1, type: "attack", symbols: ["boot"], text: "Deal 5 damage once for each card you played this turn.", upgraded: "Deal 6 damage once for each card you played this turn." },
  { id: "iron_jaw", rarity: "uncommon", cost: 1, type: "skill", symbols: ["key"], text: "Gain 4 Block, plus 3 for each Grit you have.", upgraded: "Gain 6 Block, plus 4 for each Grit you have." },
  { id: "mean_drunk", rarity: "uncommon", cost: 1, type: "habit", symbols: ["lips"], text: "Whenever you play a Drink card, gain 2 Grit.", upgraded: "Costs 0. Whenever you play a Drink card, gain 2 Grit." },
  { id: "low_blow", rarity: "uncommon", cost: 1, type: "attack", symbols: ["lens", "lips"], text: "Deal 6 damage. Apply Exposed equal to your Grit.", upgraded: "Deal 9 damage. Apply Exposed equal to your Grit." },
  {
    id: "throw_him_out", rarity: "uncommon", cost: 2, type: "attack", symbols: ["boot", "wild"],
    text: "Deal 14 damage. If this defeats the target, deal 10 damage to all enemies and Fill 1.",
    upgraded: "Deal 18 damage. If this defeats the target, deal 14 damage to all enemies and Fill 1.",
  },
  { id: "bad_temper", rarity: "uncommon", cost: 2, type: "habit", symbols: ["boot", "key"], text: "At the start of your turn, gain 3 Grit.", upgraded: "At the start of your turn, gain 4 Grit." },
  {
    id: "back_alley_rules", rarity: "rare", cost: 1, type: "habit", symbols: ["book"],
    text: "Whenever an enemy is defeated or flees on your turn, gain 1 energy and draw 1 card.",
    upgraded: "Costs 0. Whenever an enemy is defeated or flees on your turn, gain 1 energy and draw 1 card.",
  },
  { id: "get_under_his_skin", rarity: "common", cost: 1, type: "skill", symbols: ["lips"], text: "Apply 3 Exposed and 1 Shaken.", upgraded: "Apply 4 Exposed and 2 Shaken." },
  { id: "cheap_shot", rarity: "common", cost: 1, type: "attack", symbols: ["boot", "wild"], text: "Deal 6 damage. Apply 3 Bleeding.", upgraded: "Deal 9 damage. Apply 4 Bleeding." },
  {
    id: "talk_him_down", rarity: "common", cost: 1, type: "skill", symbols: ["key"],
    text: "Apply 1 Shaken. Gain 2 Block, plus 2 for each Shaken on the target.",
    upgraded: "Apply 2 Shaken. Gain 2 Block, plus 2 for each Shaken on the target.",
  },
  {
    id: "rub_salt_in", rarity: "uncommon", cost: 1, type: "skill", symbols: ["lips"],
    text: "Apply 3 Bleeding. Double the target's Bleeding. Exhaust.",
    upgraded: "Apply 3 Bleeding to all enemies. Double each enemy's Bleeding. Exhaust.",
  },
  {
    id: "twist_the_knife", rarity: "uncommon", cost: 1, type: "attack", symbols: ["boot"],
    text: "Apply 3 Bleeding. Deal 4 damage, plus 3 for each Bleeding on the target.",
    upgraded: "Apply 4 Bleeding. Deal 4 damage, plus 4 for each Bleeding on the target.",
  },
  { id: "mutual_friend", rarity: "uncommon", cost: 1, type: "skill", symbols: ["book"], text: "Apply 2 Exposed, 1 Shaken and 2 Bleeding.", upgraded: "Apply 3 Exposed, 2 Shaken and 3 Bleeding." },
  { id: "loose_lips", rarity: "uncommon", cost: 0, type: "skill", symbols: ["wild"], text: "Apply 1 Shaken to all enemies.", upgraded: "Apply 2 Shaken to all enemies." },
  { id: "the_long_con", rarity: "uncommon", cost: 1, type: "habit", symbols: ["lips", "key"], text: "At the start of your turn, apply 4 Bleeding to all enemies.", upgraded: "Costs 0. At the start of your turn, apply 4 Bleeding to all enemies." },
  { id: "everybody_freeze", rarity: "rare", cost: 1, type: "skill", symbols: ["lips", "book"], text: "Change every enemy's intent to Hesitate. Exhaust.", upgraded: "Costs 0. Change every enemy's intent to Hesitate. Exhaust." },
];

/** This file's cards; part 1's samples are checked in content-plan.test.ts. */
const defs = [...bruiserCards, ...grifterCards].filter(notSample);
const tc = { game: G, combat: null } as const;

describe("bible part 4 sections 1 and 3: the tables", () => {
  it("every card is written once, and every row has its card", () => {
    expect(defs.map((d) => d.id as string).sort()).toEqual(table.map((r) => r.id).sort());
  });

  it.each(table)("$id: rarity, cost, type, symbols and engine text match the bible", (row) => {
    const def = defs.find((d) => d.id === row.id)!;
    if (def.type === "junk") throw new Error("junk");
    const archetype = bruiserCards.includes(def) ? "bruiser" : "grifter";
    expect([def.rarity, def.archetype, def.type, def.base.cost, [...def.symbols]]).toEqual([row.rarity, archetype, row.type, row.cost, row.symbols]);
    expect(cardText(tc, def, false)).toBe(row.text);
    expect(upgradeText(tc, def)).toBe(row.upgraded);
  });

  it("every operation sits in a slot that allows it, and no trigger fires its own hook", () => {
    const opsIn = (e: Effect): Op[] => e.flatMap((op) => (op.op === "if" ? [op, ...opsIn(op.then), ...opsIn(op.else)] : [op]));
    const kinds = (e: Effect) => opsIn(e).map((op) => op.op as string);
    for (const def of defs) {
      if (def.type === "junk") continue;
      for (const f of [def.base, def.upgraded]) {
        expect(kinds(f.effect).filter((k) => !(OPS_ALLOWED_IN.card as readonly string[]).includes(k))).toEqual([]);
        expect(kinds(f.spent ?? []).filter((k) => !(OPS_ALLOWED_IN.spent as readonly string[]).includes(k))).toEqual([]);
        if (def.type !== "habit") continue;
        for (const t of (f as HabitFace).passives.triggers) {
          expect(kinds(t.effect).filter((k) => !(OPS_ALLOWED_IN.passive as readonly string[]).includes(k))).toEqual([]);
          expect(triggerFeedsItself(t)).toBe(false);
        }
      }
    }
  });
});

// ---------------------------------------------------------------------------
// Bruiser

describe("Bruiser", () => {
  it.each([[false, 7], [true, 10]])("Spit on Your Hands (upgraded %s) played deals %i and gives no Grit", (u, n) => {
    const s = play(G, begin("bg_arena", [at("spit_on_your_hands", u)]), 1, 2);
    expect([hp(s, 1), hp(s, 2), me(s).energy, me(s).statuses.grit]).toEqual([200, 200 - n, 2, 0]);
  });
  it.each([false, true])("Spit on Your Hands (upgraded %s) spent places its symbols and gains 1 Grit at the end of the turn, dealing nothing", (u) => {
    const s = end(G, begin("bg_arena", [at("spit_on_your_hands", u)]), [1]);
    expect(me(s).statuses.grit).toBe(1);
    expect([hp(s, 1), hp(s, 2)]).toEqual([200, 200]);
    expect(caseShape(s)).toEqual(["2/40"]);
  });

  it.each([[false, 1], [true, 2]])("Sucker Punch (upgraded %s) applies %i Exposed before its three hits, so 3 + 3 + 3 lands as 4 + 4 + 4", (u, x) => {
    const s = begin("bg_arena", [at("sucker_punch", u)]);
    expect(hits(s, 1, 1)).toEqual([4, 4, 4]);
    const after = play(G, s, 1, 1);
    expect([hp(after, 1), status(after, 1, "exposed"), hp(after, 2)]).toEqual([188, x, 200]);
  });

  it.each([[false, 5], [true, 6]])("Combination (upgraded %s) hits %i once for each card played before it this turn", (u, n) => {
    const s = begin("bg_arena", [at("combination", u), "book_a", "book_a", "book_a"]);
    expect(hits(s, 1, 1)).toEqual([]);
    const three = play(G, play(G, play(G, s, 2), 3), 4);
    expect(hits(three, 1, 1)).toEqual([n, n, n]);
    // Grit pays on every hit.
    expect(hits(withGrit(three, 2), 1, 1)).toEqual([n + 2, n + 2, n + 2]);
  });
  it("Combination in combat prints the number of hits", () => {
    const s = play(G, play(G, begin("bg_arena", ["combination", "book_a", "book_a"]), 2), 3);
    const v = observe(G, s).screen;
    expect(v.view === "encounter" && v.hand.find((h) => h.uid === 1)?.text).toBe("Deal 5 damage twice.");
  });

  it.each([[false, 0, 4], [false, 2, 10], [true, 0, 6], [true, 2, 14]])("Iron Jaw (upgraded %s) with %i Grit gains %i Block", (u, grit, n) => {
    const s = play(G, withGrit(begin("bg_arena", [at("iron_jaw", u)]), grit), 1);
    expect([me(s).block, me(s).energy]).toEqual([n, 2]);
  });

  it.each([[false, 1], [true, 0]])("Mean Drunk (upgraded %s, cost %i): each Drink card played gains 2 Grit; other cards do not", (u, cost) => {
    let s = play(G, begin("bg_arena", [at("mean_drunk", u), "shot_of_rye", "shot_of_rye", "jab"]), 1);
    expect([where(s, 1), me(s).energy]).toEqual(["habits", 3 - cost]);
    s = play(G, s, 2);
    expect(me(s).statuses.grit).toBe(2);
    s = play(G, s, 4, 1);
    expect(me(s).statuses.grit).toBe(2);
    s = play(G, s, 3);
    expect([me(s).statuses.grit, me(s).drunk]).toEqual([4, 2]);
  });

  // 2026-12-06, BRIEF 5.10 (the owner: "Why not just let Mean Drunk scale indefinitely?"): ruling 13's stop at 4 is gone.
  it("Mean Drunk has no top: a drink at 4 Grit and at 10 Grit each gains 2", () => {
    const at = (grit: number) => {
      const s = edit(play(G, begin("bg_arena", ["mean_drunk", "shot_of_rye"]), 1), (c) => void (enc(c).player.statuses.grit = grit));
      return me(play(G, s, 2)).statuses.grit;
    };
    expect([at(3), at(4), at(10)]).toEqual([5, 6, 12]);
  });

  it.each([[false, 6], [true, 9]])("Low Blow (upgraded %s) deals %i, then applies Exposed equal to your Grit", (u, n) => {
    const none = play(G, begin("bg_arena", [at("low_blow", u)]), 1, 1);
    expect([hp(none, 1), status(none, 1, "exposed")]).toEqual([200 - n, 0]);
    const two = play(G, withGrit(begin("bg_arena", [at("low_blow", u)]), 2), 1, 1);
    // Grit adds to the hit; the Exposed lands after it.
    expect([hp(two, 1), status(two, 1, "exposed"), hp(two, 2)]).toEqual([200 - n - 2, 2, 200]);
  });

  it.each([[false, 10], [true, 14]])("Throw Him Out (upgraded %s): a kill deals %i to every enemy left and Fills 1; a target that lives does neither", (u, splash) => {
    const kill = play(G, begin("bg_dummy", [at("throw_him_out", u)]), 1, 1);
    expect([enc(kill).enemies.map((e) => e.uid as number), hp(kill, 2), caseShape(kill), me(kill).energy]).toEqual([[2], 200 - splash, ["1/40"], 1]);
    const miss = play(G, begin("bg_dummy", [at("throw_him_out", u)]), 1, 2);
    expect([hp(miss, 2), hp(miss, 1), caseShape(miss)]).toEqual([200 - (u ? 18 : 14), 5, ["0/40"]]);
  });
  // Rules 68, 180 and 54: the kill that clears the room brings the next wave in at once, and the splash, read as its part
  // starts, lands on them; they are just in and sit out the coming enemy turn.
  it("Throw Him Out: the splash after the kill that clears the room hits the wave it brings in", () => {
    let s = withGrit(begin("bg_wave", ["throw_him_out"]), 2);
    s = play(G, s, 1, 1);
    expect(enc(s).enemies.map((e) => [e.enemy, e.hp, e.justIn])).toEqual([[POST, 200 - 12, true], [POST, 200 - 12, true]]);
  });

  it.each([[false, 3], [true, 4]])("Bad Temper (upgraded %s) costs 2 and gains %i Grit at the start of every later turn", (u, n) => {
    let s = play(G, begin("bg_arena", [at("bad_temper", u)]), 1);
    expect([where(s, 1), me(s).energy, me(s).statuses.grit]).toEqual(["habits", 1, 0]);
    s = end(G, s);
    expect([enc(s).turn, me(s).statuses.grit]).toEqual([2, n]);
    s = end(G, s);
    expect([enc(s).turn, me(s).statuses.grit]).toEqual([3, 2 * n]);
  });

  it.each([[false, 1], [true, 0]])("Back Alley Rules (upgraded %s, cost %i): each enemy defeated on your turn gains 1 energy and draws 1 card", (u, cost) => {
    let s = play(G, begin("bg_dummies", [at("back_alley_rules", u), "bar_brawl"]), 1);
    s = play(G, s, 2);
    // Bar Brawl's first hit kills both Dummies: two kills, two energy, two cards.
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual([POST]);
    expect([me(s).energy, handUids(s)]).toEqual([3 - cost - 2 + 2, [3, 4, 5, 6, 7]]);
  });
  it("Back Alley Rules: an enemy defeated in the enemy turn gives nothing", () => {
    let s = play(G, begin("bg_dummy", ["back_alley_rules", "mark"]), 1);
    s = edit(s, (c) => void (enc(c).enemies[0]!.hp = 3));
    s = end(G, play(G, s, 2, 1));
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual([POST]);
    expect([me(s).energy, handUids(s).length]).toEqual([3, 5]);
  });
});

// ---------------------------------------------------------------------------
// Grifter

describe("Grifter", () => {
  it.each([[false, 3, 1], [true, 4, 2]])("Get Under His Skin (upgraded %s) applies %i Exposed and %i Shaken to the chosen enemy only", (u, x, sh) => {
    const s = play(G, begin("bg_arena", [at("get_under_his_skin", u)]), 1, 2);
    expect([status(s, 2, "exposed"), status(s, 2, "shaken"), status(s, 1, "exposed"), status(s, 1, "shaken"), me(s).energy]).toEqual([x, sh, 0, 0, 2]);
  });

  it.each([[false, 6, 3], [true, 9, 4]])("Cheap Shot (upgraded %s) deals %i, then applies %i Bleeding", (u, n, b) => {
    const s = begin("bg_arena", [at("cheap_shot", u)]);
    expect(hits(s, 1, 1)).toEqual([n]);
    const after = play(G, s, 1, 1);
    expect([hp(after, 1), status(after, 1, "bleeding"), hp(after, 2)]).toEqual([200 - n, b, 200]);
  });

  it.each([[false, 0, 4], [false, 2, 8], [true, 0, 6], [true, 2, 10]])("Talk Him Down (upgraded %s) on a target with %i Shaken gains %i Block, counting the Shaken it just applied", (u, pre, n) => {
    const s = play(G, withShaken(begin("bg_arena", [at("talk_him_down", u)]), 1, pre), 1, 1);
    expect([me(s).block, status(s, 1, "shaken")]).toEqual([n, pre + (u ? 2 : 1)]);
  });

  it("Rub Salt In applies 3 Bleeding, then doubles the target's: 3 on it becomes 12, the other enemy untouched, and it Exhausts", () => {
    const s = play(G, withBleeding(begin("bg_arena", ["rub_salt_in"]), 1, 3), 1, 1);
    expect([status(s, 1, "bleeding"), status(s, 2, "bleeding"), where(s, 1)]).toEqual([12, 0, "exhausted"]);
  });
  it("Rub Salt In upgraded doubles each enemy's own Bleeding, also with one enemy on the board", () => {
    const two = play(G, withBleeding(withBleeding(begin("bg_arena", [at("rub_salt_in", true)]), 1, 3), 2, 1), 1);
    expect([status(two, 1, "bleeding"), status(two, 2, "bleeding")]).toEqual([12, 8]);
    // One enemy: the doubling reads that enemy, not the card's (absent) target (applyStatus's one-target path, rule 68).
    const one = play(G, withBleeding(begin("bg_grab", [at("rub_salt_in", true)]), 1, 3), 1);
    expect(status(one, 1, "bleeding")).toBe(12);
  });

  it.each([[false, 0, 3, 13], [false, 4, 7, 25], [true, 0, 4, 20], [true, 4, 8, 36]])(
    "Twist the Knife (upgraded %s) on a target with %i Bleeding leaves %i Bleeding and hits %i, an Attack that keeps the stack",
    (u, pre, after, n) => {
      const s = withBleeding(begin("bg_arena", [at("twist_the_knife", u)]), 1, pre);
      expect(hits(s, 1, 1)).toEqual([n]);
      expect(hits(withGrit(s, 2), 1, 1)).toEqual([n + 2]);
      expect(status(play(G, s, 1, 1), 1, "bleeding")).toBe(after);
    },
  );

  it.each([[false, 2, 1, 2], [true, 3, 2, 3]])("Mutual Friend (upgraded %s) applies %i Exposed, %i Shaken and %i Bleeding to the chosen enemy", (u, x, sh, b) => {
    const s = play(G, begin("bg_arena", [at("mutual_friend", u)]), 1, 1);
    expect([status(s, 1, "exposed"), status(s, 1, "shaken"), status(s, 1, "bleeding"), status(s, 2, "exposed")]).toEqual([x, sh, b, 0]);
  });
  it("Mutual Friend is three applications: Con Artist hits three times", () => {
    const s = play(G, play(G, begin("bg_arena", ["con_artist", "mutual_friend"]), 1), 2, 1);
    expect(hp(s, 1)).toBe(200 - 15);
  });

  it.each([[false, 1], [true, 2]])("Loose Lips (upgraded %s) costs 0 and applies %i Shaken to every enemy", (u, n) => {
    const s = play(G, begin("bg_arena", [at("loose_lips", u)]), 1);
    expect([status(s, 1, "shaken"), status(s, 2, "shaken"), me(s).energy]).toEqual([n, n, 3]);
  });

  // Rule 77: Bleeding ticks when the enemy acts, then loses 1, so 4 a turn grows the stack by 3.
  it.each([[false, 1], [true, 0]])("The Long Con (upgraded %s, cost %i) applies 4 Bleeding to every enemy as each later turn starts", (u, cost) => {
    let s = play(G, begin("bg_arena", [at("the_long_con", u)]), 1);
    expect([where(s, 1), me(s).energy, status(s, 1, "bleeding")]).toEqual(["habits", 3 - cost, 0]);
    s = end(G, s);
    expect([enc(s).turn, status(s, 1, "bleeding"), status(s, 2, "bleeding")]).toEqual([2, 4, 4]);
    s = end(G, s);
    expect([status(s, 1, "bleeding"), hp(s, 1), hp(s, 2)]).toEqual([7, 196, 196]);
    s = end(G, s);
    expect([status(s, 1, "bleeding"), hp(s, 1)]).toEqual([10, 189]);
  });
  it("The Long Con with Con Artist: each enemy's Bleeding each turn is an application, 5 damage to it", () => {
    const s = end(G, play(G, play(G, begin("bg_arena", ["the_long_con", "con_artist"]), 1), 2));
    expect([hp(s, 1), hp(s, 2)]).toEqual([195, 195]);
  });
  it("Exposed you put on is kept at the first drop and Shaken is not (rule 76)", () => {
    const s = end(G, play(G, begin("bg_arena", ["get_under_his_skin"]), 1, 1));
    expect([status(s, 1, "exposed"), status(s, 1, "shaken")]).toEqual([3, 0]);
    expect([status(end(G, s), 1, "exposed")]).toEqual([2]);
  });

  it.each([[false, 2], [true, 3]])("Everybody Freeze (upgraded %s, energy left %i): no enemy acts this turn, the Scene still does, and the card Exhausts", (u, left) => {
    let s = play(G, begin("bg_biters", [at("everybody_freeze", u)]), 1);
    expect([enc(s).enemies.map((e) => e.intent?.hesitate), enc(s).scene.intent?.hesitate, where(s, 1), me(s).energy]).toEqual([[true, true], false, "exhausted", left]);
    s = end(G, s);
    expect(s.run.hp).toBe(70 - 1);
  });
  it("without Everybody Freeze both Biters hit", () => {
    const s = end(G, begin("bg_biters", ["book_a"]));
    expect(s.run.hp).toBe(70 - 3 - 3 - 1);
  });
});
