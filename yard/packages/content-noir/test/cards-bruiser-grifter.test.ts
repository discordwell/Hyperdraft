// Bible part 4 sections 1 and 3: every Bruiser and Grifter reward card that is
// not a part 1 sample, base and upgraded. The text is rendered by the engine
// and compared with the bible's table; each card is then played through the
// real `step` in a small hand-built state, with exact amounts, targets and timing.

import { describe, expect, it } from "vitest";
import type { CardDef, CardSymbol, Effect, EnemyDef, GameState, HabitFace, Op } from "@yard/core";
import { actionId, cardText, cardUid, enemyId, observe, OPS_ALLOWED_IN, spendAction, stepKey, takesBack, triggerFeedsItself, upgradeText } from "@yard/core";
import { bruiserCards } from "../src/cards/bruiser.ts";
import { grifterCards } from "../src/cards/grifter.ts";
import { noir } from "../src/index.ts";
import { accepted, act, ADVANCER, notSample, BITER, caseOf, caseShape, DUMMY, edit, enc, end, flatEvents, gameWith, play, POST, setHand, start, symbolsGoal } from "./verify/helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const big = { key: "big", goals: [symbolsGoal(40, ...ALL)] as never };

const GRABBER = enemyId("bg_grabber");
function pattern(name: string, effect: Op[]) {
  const a = { id: actionId("act"), name, effect };
  return { actions: [a] as [typeof a], opener: [], then: { kind: "cycle" as const, order: [a.id] as [typeof a.id] }, swaps: [] };
}
const grabber: EnemyDef = { id: GRABBER, name: "Grabber", acts: [1], role: "test", hp: 100, pattern: pattern("Grab", [{ op: "applyStatus", status: "exposed", stacks: 2, target: { sel: "player" } }]), triggers: [] };

/** Counts his money, then hits for 7 and 9 by turns; his picks never come to a blow of 1 while there is one of 5. */
const does = (id: string, ...effect: Op[]) => ({ id: actionId(id), name: id, effect });
const SCHEMER = enemyId("bg_schemer");
const PICKER = enemyId("bg_picker");
const people: EnemyDef[] = [
  { id: SCHEMER, name: "Schemer", acts: [1], role: "test", hp: 100, triggers: [], pattern: { actions: [does("money", { op: "block", amount: 10, target: { sel: "self" } } as Op), does("seven", { op: "attack", amount: 7, times: 1 }), does("nine", { op: "attack", amount: 9, times: 1 })], opener: [], then: { kind: "cycle", order: [actionId("money"), actionId("seven"), actionId("nine")] }, swaps: [] } },
  { id: PICKER, name: "Picker", acts: [1], role: "test", hp: 100, triggers: [], pattern: { actions: [does("waits"), does("one", { op: "attack", amount: 1, times: 1 }), does("five", { op: "attack", amount: 5, times: 1 })], opener: [actionId("waits")], then: { kind: "pick", options: [{ action: actionId("one"), weight: 30, max: null }, { action: actionId("five"), weight: 70, max: null }] as never }, swaps: [] } },
];

const plain = (id: string, ...symbols: CardSymbol[]): CardDef => ({ id: id as never, name: id, rarity: "common", archetype: "neutral", type: "skill", symbols: symbols as never, base: { cost: 0, keywords: [], effect: [] }, upgraded: { cost: 0, keywords: [], effect: [] } });
const filler = plain("book_a", "book");
/** Plain 0-cost cards to spend: a boot, a key and a wild card, and two that show four different symbols between them (a Hunch, rule 26). */
const spendables = [plain("boot_a", "boot"), plain("key_a", "key"), plain("wild_a", "wild"), plain("bl_a", "boot", "lens"), plain("lk_a", "lips", "key")];
const FILLER = ["book_a", "book_a", "book_a", "book_a", "book_a", "book_a", "book_a", "book_a"];

const G = gameWith({
  cards: [...bruiserCards, ...grifterCards, filler, ...spendables],
  enemies: [grabber, ...people],
  cases: [
    caseOf("bg_arena", { enemies: [POST, POST], steps: [big] }),
    // Only books are asked for, so a spent boot or key card places nothing and the Floor gives its wild (rule 29).
    caseOf("bg_books", { enemies: [POST, POST], steps: [{ key: "books", goals: [symbolsGoal(40, "book")] as never }] }),
    caseOf("bg_two", { enemies: [POST, POST], steps: [{ key: "left", goals: [symbolsGoal(5, "boot")] as never }, { key: "right", goals: [symbolsGoal(5, "boot", "key")] as never }], beats: [[0, 1]] }),
    caseOf("bg_dummy", { enemies: [DUMMY, POST], steps: [big] }),
    caseOf("bg_dummies", { enemies: [DUMMY, DUMMY, POST], steps: [big] }),
    caseOf("bg_grab", { enemies: [GRABBER], steps: [big] }),
    caseOf("bg_wise", { enemies: [SCHEMER, BITER, PICKER, GRABBER, SCHEMER, SCHEMER], steps: [big] }),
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
const at = (card: string, upgraded = false): Entry => ({ card, upgraded });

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
const withStatus = (s: GameState, uid: number, st: "exposed" | "shaken" | "bleeding", n: number) => edit(s, (c) => void (enc(c).enemies.find((e) => e.uid === uid)!.statuses[st] = n));
const withBlock = (s: GameState, n: number) => edit(s, (c) => void (enc(c).player.block = n));
const hesitates = (s: GameState) => enc(s).enemies.map((e) => e.intent?.hesitate === true);

// ---------------------------------------------------------------------------
// The tables of bible part 4, sections 1 and 3.

type Row = { id: string; rarity: string; cost: number; type: string; symbols: string[]; text: string; upgraded: string };
const table: Row[] = [
  { id: "spit_on_your_hands", rarity: "common", cost: 1, type: "attack", symbols: ["boot", "key"], text: "Deal 7 damage. Spent: gain 1 Grit.", upgraded: "Deal 7 damage. Spent: gain 1 Grit and this goes on top of your draw pile." },
  { id: "sucker_punch", rarity: "common", cost: 1, type: "attack", symbols: ["boot", "lens"], text: "Apply 1 Exposed. Deal 3 damage 3 times.", upgraded: "Apply 1 Exposed and deal 3 damage, 3 times." },
  { id: "combination", rarity: "uncommon", cost: 1, type: "attack", symbols: ["boot"], text: "Deal 5 damage once for each card you played this turn.", upgraded: "Deal 5 damage to all enemies once for each card you played this turn." },
  { id: "iron_jaw", rarity: "uncommon", cost: 1, type: "skill", symbols: ["key"], text: "Gain 4 Block, plus 3 for each Grit you have.", upgraded: "Gain 6 Block, plus 3 for each Grit you have. If you have 4 or more Grit, gain 1 energy." },
  { id: "mean_drunk", rarity: "uncommon", cost: 1, type: "habit", symbols: ["lips"], text: "Whenever you play a Drink card, gain 2 Grit.", upgraded: "Costs 0. Whenever you play a Drink card, gain 2 Grit." },
  { id: "low_blow", rarity: "uncommon", cost: 1, type: "attack", symbols: ["lens", "lips"], text: "Deal 6 damage. Apply Exposed equal to your Grit.", upgraded: "Deal 6 damage. Apply Exposed and Bleeding equal to your Grit." },
  {
    id: "throw_him_out", rarity: "uncommon", cost: 2, type: "attack", symbols: ["boot", "wild"],
    text: "Deal 14 damage. If this defeats the target, deal 10 damage to all enemies and Fill 1.",
    upgraded: "Deal 14 damage. If this defeats the target, deal 10 damage to all enemies, Fill 1 and gain 2 energy.",
  },
  { id: "bad_temper", rarity: "uncommon", cost: 2, type: "habit", symbols: ["boot", "key"], text: "At the start of your turn, gain 3 Grit.", upgraded: "At the start of your turn, gain 1 Grit for each turn of this case." },
  { id: "crack_wise", rarity: "common", cost: 1, type: "skill", symbols: ["lips"], text: "Gain 9 Block. Every enemy about to do something else attacks you instead, if it can.", upgraded: "Gain 9 Block. Every enemy about to do something else attacks you instead, if it can. Gain 1 energy for each that does." },
  { id: "get_under_his_skin", rarity: "common", cost: 1, type: "skill", symbols: ["lips"], text: "Apply 2 Exposed. Take all of the target's Grit.", upgraded: "Apply 2 Exposed to all enemies. Take every enemy's Grit." },
  { id: "cheap_shot", rarity: "common", cost: 1, type: "attack", symbols: ["boot", "wild"], text: "Deal 6 damage. Apply 3 Bleeding.", upgraded: "Costs 0. Deal 6 damage. Apply 3 Bleeding." },
  {
    id: "rub_salt_in", rarity: "uncommon", cost: 1, type: "skill", symbols: ["lips"],
    text: "Apply 3 Bleeding. Double the target's Bleeding. Exhaust.",
    upgraded: "Apply 3 Bleeding to all enemies. Double each enemy's Bleeding. Exhaust.",
  },
  {
    id: "twist_the_knife", rarity: "uncommon", cost: 1, type: "attack", symbols: ["boot"],
    text: "Apply 3 Bleeding. Deal 4 damage, plus 3 for each Bleeding on the target.",
    upgraded: "Apply 3 Bleeding. Deal 4 damage, plus 3 for each Bleeding on the target. The target bleeds at once.",
  },
  { id: "the_long_con", rarity: "uncommon", cost: 1, type: "habit", symbols: ["lips", "key"], text: "At the start of your turn, apply 4 Bleeding to all enemies.", upgraded: "Costs 0. At the start of your turn, apply 4 Bleeding to all enemies." },
  { id: "everybody_freeze", rarity: "rare", cost: 1, type: "skill", symbols: ["lips", "book"], text: "Make every enemy Hesitate. Exhaust.", upgraded: "Costs 0. Make every enemy Hesitate. Exhaust." },
  // The doubled pool's (2026-12-19), written from cardText and upgradeText as they print (T4).
  { id: "the_old_one_two", rarity: "common", cost: 1, type: "attack", symbols: ["boot"], text: "Deal 8 damage. You may spend the card on either side of this, on top of your spend limit.", upgraded: "Deal 8 damage. You may spend the card on each side of this, on top of your spend limit." },
  { id: "stare_down", rarity: "common", cost: 1, type: "skill", symbols: ["boot", "lips"], text: "Apply Shaken equal to your Grit.", upgraded: "Apply Shaken to all enemies equal to your Grit." },
  { id: "lead_with_your_chin", rarity: "common", cost: 0, type: "skill", symbols: ["boot"], text: "Gain 3 Grit. Gain 2 Exposed.", upgraded: "Gain 3 Grit. Gain 2 Exposed. Apply 2 Exposed to all enemies." },
  { id: "stiff_arm", rarity: "common", cost: 1, type: "attack", symbols: ["key"], text: "Deal damage equal to your Block.", upgraded: "Gain 4 Block. Deal damage equal to your Block." },
  { id: "short_fuse", rarity: "uncommon", cost: 2, type: "habit", symbols: ["boot"], text: "Gain 2 Grit. Each time you gain any Grit, deal 6 damage to all enemies.", upgraded: "Gain 2 Grit. Each time you gain any Grit, deal 3 damage to all enemies for each Grit you have." },
  { id: "working_stiff", rarity: "uncommon", cost: 1, type: "habit", symbols: ["boot", "key"], text: "Whenever you spend a boot card, gain 2 Grit.", upgraded: "Gain 2 Grit. Whenever you spend a boot card, gain 2 Grit. Whenever you spend 2 or more cards and none fits, gain 2 Grit." },
  { id: "make_an_example", rarity: "uncommon", cost: 1, type: "attack", symbols: ["boot"], text: "Deal 11 damage. If this defeats the target, apply 2 Shaken to all enemies.", upgraded: "Deal 11 damage. If this defeats the target, apply 2 Shaken and 2 Exposed to all enemies." },
  { id: "rope_a_dope", rarity: "uncommon", cost: 1, type: "skill", symbols: ["boot", "key"], text: "Gain 10 Block. Next turn, gain 3 Grit.", upgraded: "Gain 10 Block. Apply 2 Shaken to all enemies. Next turn, gain 3 Grit." },
  { id: "pile_on", rarity: "uncommon", cost: 1, type: "attack", symbols: ["boot", "lips"], text: "Deal 4 damage, and again for each Exposed on the target.", upgraded: "Apply 1 Exposed. Deal 4 damage, and again for each Exposed on the target." },
  { id: "mop_the_floor", rarity: "uncommon", cost: 1, type: "habit", symbols: ["wild"], text: "Whenever an enemy is defeated or flees on your turn, deal 5 damage to all enemies.", upgraded: "Deal 5 damage to all enemies. Whenever an enemy is defeated or flees on your turn, deal 5 damage to all enemies." },
  { id: "one_for_the_road", rarity: "uncommon", cost: 0, type: "attack", symbols: ["boot", "lips"], text: "Deal 7 damage. Gain 1 Grit. Drink.", upgraded: "Deal 7 damage twice. Gain 1 Grit. Drink." },
  { id: "last_man_standing", rarity: "rare", cost: 2, type: "habit", symbols: ["boot", "key"], text: "At the end of your turn, deal damage to all enemies equal to your Block.", upgraded: "Gain 10 Block. At the end of your turn, deal damage to all enemies equal to your Block." },
  { id: "hard_boiled", rarity: "rare", cost: 2, type: "habit", symbols: ["book", "wild"], text: "Gain 3 Grit. At the start of your turn, if you have 5 or more Grit, Fill 1.", upgraded: "Gain 5 Grit. At the start of your turn, if you have 5 or more Grit, Fill 1." },
  { id: "kick_him_when_down", rarity: "common", cost: 1, type: "attack", symbols: ["lips"], text: "Deal 6 damage. If the target has half its health or less, deal 6 damage twice more.", upgraded: "Deal 6 damage. If the target has half its health or less, deal 6 damage twice more. Otherwise, apply 6 Bleeding." },
  { id: "bad_alibi", rarity: "common", cost: 1, type: "skill", symbols: ["lips"], text: "Apply 2 Exposed. Draw 1 card.", upgraded: "Apply 2 Exposed to all enemies. Draw 2 cards." },
  { id: "spill_it", rarity: "common", cost: 1, type: "skill", symbols: ["lips", "key"], text: "Draw 1 card, plus 1 for each different status on the target.", upgraded: "Apply 1 Shaken. Draw 1 card, plus 1 for each different status on the target." },
  { id: "a_little_pressure", rarity: "common", cost: 1, type: "skill", symbols: ["lips", "key"], text: "Apply 3 Bleeding. This goes back to your hand.", upgraded: "Apply 3 Bleeding and 1 Shaken. This goes back to your hand." },
  { id: "word_gets_around", rarity: "uncommon", cost: 1, type: "habit", symbols: ["lips"], text: "Each time you apply any Exposed to an enemy, apply 4 Bleeding to it.", upgraded: "Apply 2 Exposed to all enemies. Each time you apply any Exposed to an enemy, apply 4 Bleeding to it." },
  { id: "lose_his_nerve", rarity: "uncommon", cost: 1, type: "skill", symbols: ["wild"], text: "Apply 2 Shaken. If the target has 3 or more Shaken, make it Hesitate. Exhaust.", upgraded: "Apply 2 Shaken to all enemies. If the target has 3 or more Shaken, make it Hesitate. Exhaust." },
  { id: "bleed_him_dry", rarity: "uncommon", cost: 1, type: "skill", symbols: ["boot", "book"], text: "Apply 2 Bleeding, plus 2 for each different status on the target.", upgraded: "Apply 2 Bleeding, plus 2 for each different status on the target. Spent: apply 2 Bleeding to all enemies." },
  { id: "buy_him_a_drink", rarity: "uncommon", cost: 0, type: "skill", symbols: ["lips", "wild"], text: "Apply 2 Shaken and 2 Exposed. Drink.", upgraded: "Apply 2 Shaken and 2 Exposed to all enemies. Drink." },
  { id: "lean_on_him", rarity: "uncommon", cost: 1, type: "skill", symbols: ["boot", "lips"], text: "Apply 1 Shaken. Apply Exposed equal to the target's Shaken.", upgraded: "Apply 1 Shaken. Apply Exposed equal to the target's Shaken. Spent: apply 1 Exposed to all enemies." },
  { id: "the_dirt_on_him", rarity: "uncommon", cost: 1, type: "habit", symbols: ["lips", "book"], text: "Apply 2 Shaken. Whenever you get a Hunch, apply 2 Exposed to all enemies.", upgraded: "Apply 2 Shaken to all enemies. Whenever you get a Hunch, apply 2 Exposed and 4 Bleeding to all enemies." },
  { id: "fast_talk", rarity: "uncommon", cost: 1, type: "skill", symbols: ["key"], text: "Apply 1 Shaken to all enemies. Your spend limit is 1 higher this turn.", upgraded: "Apply 1 Shaken and 1 Exposed to all enemies. Your spend limit is 1 higher this turn." },
  { id: "long_memory", rarity: "rare", cost: 1, type: "habit", symbols: ["lens", "lips"], text: "Exposed and Shaken on enemies do not drop.", upgraded: "Apply 2 Exposed and 2 Shaken to all enemies. Exposed and Shaken on enemies do not drop." },
  { id: "curtains", rarity: "rare", cost: 1, type: "attack", symbols: ["lips"], text: "Deal damage equal to the target's Bleeding, 3 times. Exhaust.", upgraded: "Deal damage equal to the target's Bleeding, 3 times." },
];

/** This file's cards; part 1's samples are checked in content-plan.test.ts. */
const defs = [...bruiserCards, ...grifterCards].filter(notSample);
const tc = { game: G, combat: null } as const;

describe("bible part 4 sections 1 and 3: the tables", () => {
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

describe("Crack Wise", () => {
  /** A Schemer at his money, a Biter, a Picker who waits, a Grabber who never hits, a Schemer just in and one who Hesitates. */
  const room = (up: boolean) => edit(begin("bg_wise", [at("crack_wise", up), at("crack_wise", up)]), (s) => {
    enc(s).enemies[4]!.justIn = true;
    enc(s).enemies[5]!.intent!.hesitate = true;
  });
  const shows = (s: GameState) => enc(s).enemies.map((e) => `${e.intent!.action}${e.intent!.hesitate ? " (held)" : ""}`);
  const card = (s: GameState) => { const v = observe(G, s).screen; return v.view === "encounter" ? v.hand[0]!.text : ""; };

  it("whoever was about to do something else swings at you with the next blow of his own order; the rest keep what they show", () => {
    const s = room(false);
    expect(shows(s)).toEqual(["money", "act", "waits", "act", "money", "money (held)"]);
    const after = play(G, s, 1);
    expect([shows(after), me(after).block, me(after).energy]).toEqual([["seven", "act", "five", "act", "money", "money (held)"], 9, 2]);
    const next = end(G, after);
    // 7, 3 and 5 at 9 Block; the money is not counted, and his order goes on where it stood.
    expect([s.run.hp - next.run.hp, enc(next).enemies[0]!.block, shows(next)[0]]).toEqual([6, 0, "seven"]);
  });

  it("upgraded it pays 1 energy for each it turned, and says so in the hand; a second one turns nobody", () => {
    const s = room(true);
    expect(card(s)).toBe("Gain 9 Block. Every enemy about to do something else attacks you instead, if it can. Gain 2 energy.");
    const after = play(G, s, 1);
    expect(me(after).energy).toBe(3 - 1 + 2);
    expect(me(play(G, after, 2)).energy).toBe(4 - 1);
  });

  // Regression (played on Hard, 2026-12-24): it did nothing to the men whose blow stands written beside them, whom it suits best.
  it.each([
    ["box_forty_one", "earth_on_the_lid", "the_shovel"],
    ["both_sides_of_the_street", "axe_handle_", "comes_for_you"],
    ["everybody_sit_down", "sits", null],
  ])("in %s whoever shows what he does if you hit him does that", (kase, about, blow) => {
    const s = end(noir, start(noir, { case: kase, deck: Array<string>(20).fill("crack_wise"), hp: 70 }), []);
    const turned = enc(s).enemies.filter((e) => !e.justIn && e.intent!.action.startsWith(about)).map((e) => e.uid);
    expect(turned.length).toBeGreaterThan(1);
    const after = play(noir, s, enc(s).piles.hand[0]!.uid as number);
    const swings = observe(noir, after).screen;
    if (swings.view !== "encounter") throw new Error("the fight is over");
    for (const e of swings.enemies.filter((x) => turned.includes(x.uid))) {
      expect(e.intent!.parts.some((x) => x.part === "hit"), `${e.name}: ${e.intent!.text}`).toBe(true);
      if (blow !== null) expect(e.intent!.action).toBe(blow);
    }
  });

  // Regression (played on Hard, 2026-12-24): UNDO refused it as something new, though the held card had shown the blow.
  it("can be taken back on Hard with whoever it turned, unless their moves are hidden", () => {
    const back = (card: string, relics: string[] = []) => {
      const s = end(noir, start(noir, { case: "box_forty_one", deck: Array<string>(20).fill(card), difficulty: "hard", relics }), []);
      const action = { t: "play", card: enc(s).piles.hand[0]!.uid, target: card === "jab" ? enc(s).enemies[0]!.uid : null } as const;
      const r = act(noir, s, action);
      expect(flatEvents(r.events).some((e) => e.e === "intent" && e["hesitate"] === false)).toBe(true);
      return takesBack(noir, s, action, r.events);
    };
    expect([back("crack_wise"), back("jab"), back("crack_wise", ["smoked_glasses"])]).toEqual([true, true, false]);
  });

  it("a blow he was asked for holds no closing case open", () => {
    const after = play(G, room(false), 1);
    expect(enc(after).enemies.map((e) => e.intent!.turned === true)).toEqual([true, false, true, false, false, false]);
  });
});

describe("Bruiser", () => {
  describe("The Old One-Two", () => {
    /** The cards the open choice may take, or null with none open. */
    const asks = (s: GameState) => { const c = enc(s).pending?.choice; return c?.choice === "exhaustFromHand" ? c.cards : null; };
    const choose = (s: GameState, uid: number) => act(G, s, { t: "chooseCard", card: cardUid(uid) }).state;
    const keep = (s: GameState) => act(G, s, { t: "doneChoosing" }).state;
    /** uids: 1 the card, 2 boot and lens, 3 lips and key, 4 a boot, 5 a key; in the hand in this order. */
    const dealt = (kase: string, order: number[], up = false) => setHand(begin(kase, [at("the_old_one_two", up), "bl_a", "lk_a", "boot_a", "key_a"]), order);

    it("hits for 8, then the card on either side of it, one of the two, may go on the case at once, over the limit, and counts for the Hunch at the turn's end", () => {
      const hit = play(G, dealt("bg_arena", [2, 1, 3, 4, 5]), 1, 1);
      expect([hp(hit, 1), asks(hit)]).toEqual([192, [2, 3]]);
      const s = choose(hit, 3);
      expect([caseShape(s), enc(s).pending, where(s, 1), where(s, 3), enc(s).spent]).toEqual([["2/40"], null, "discard", "discard", 1]);
      expect(observe(G, s).screen).toMatchObject({ spendLimit: 2 });
      // Boot and lens now, lips and key before: four different symbols, a Hunch.
      expect(caseShape(end(G, s, [2]))).toEqual(["5/40"]);
      expect(caseShape(end(G, keep(hit), [2]))).toEqual(["2/40"]);
    });

    it("asks nothing with nothing beside it that you could spend; upgraded it asks for both, one at a time", () => {
      expect(asks(play(G, dealt("bg_arena", [1]), 1, 1))).toBe(null);
      const dead = edit(dealt("bg_arena", [1, 3, 4, 5]), (c) => void (enc(c).piles.hand[1]!.dead = true));
      expect(asks(play(G, dead, 1, 1))).toBe(null);
      const both = play(G, dealt("bg_arena", [2, 1, 3, 4, 5], true), 1, 1);
      expect([...asks(both)!].sort()).toEqual([2, 3]);
      const one = choose(both, 2);
      expect([asks(one), handUids(one)]).toEqual([[2, 3], [3, 4, 5]]);
      expect(observe(G, one).legal.map((l) => l.key)).toEqual(["chooseCard:3", "doneChoosing"]);
      expect(caseShape(end(G, choose(one, 3), []))).toEqual(["5/40"]);
    });

    it("asks only for a card of which something would come: a step takes it, or it does something as it is spent", () => {
      const beside = (card: string) => asks(play(G, setHand(begin("bg_books", [at("the_old_one_two"), card]), [1, 2]), 1, 1));
      expect([beside("boot_a"), beside("book_a"), beside("haymaker")]).toEqual([null, [2], [2]]);
    });

    it("goes on the step you put it on, where two would take it", () => {
      const s = play(G, dealt("bg_two", [2, 1, 4, 3, 5]), 1, 1);
      const on = (step: string) => caseShape(act(G, s, { t: "chooseCard", card: cardUid(4), on: stepKey(step) }).state);
      expect([on("left"), on("right")]).toEqual([["1/5", "0/5"], ["0/5", "1/5"]]);
    });

    // Regression (a player, 2026-12-24): the choice was still open while the card was spent, so nothing that a spend sets off happened.
    it("does the card's Spent: text at once, so Haymaker beside it gives its Grit for the next blow", () => {
      const s = choose(play(G, setHand(begin("bg_arena", [at("the_old_one_two"), "haymaker", "boot_a"]), [1, 2, 3]), 1, 1), 2);
      expect([me(s).statuses.grit, enc(s).pending]).toEqual([1, null]);
    });

    it("pays for a step the card fills, there and then: Closing Argument hits everybody", () => {
      const s = edit(setHand(begin("bg_two", [at("the_old_one_two"), "boot_a", "closing_argument", "key_a"]), [1, 2]), (c) => {
        enc(c).piles.habits.push(cardUid(3));
        enc(c).progress.beats[0]!.steps[0]!.placed = 4;
      });
      const hit = play(G, s, 1, 1);
      expect(hp(hit, 2)! - hp(choose(hit, 2), 2)!).toBe(14);
    });
  });

  it.each([false, true])("Spit on Your Hands (upgraded %s) played deals 7 and gives no Grit", (u) => {
    const s = play(G, begin("bg_arena", [at("spit_on_your_hands", u)]), 1, 2);
    expect([hp(s, 1), hp(s, 2), me(s).energy, me(s).statuses.grit]).toEqual([200, 193, 2, 0]);
  });
  it.each([false, true])("Spit on Your Hands (upgraded %s) spent places its symbols and gains 1 Grit at the end of the turn, dealing nothing", (u) => {
    const s = end(G, begin("bg_arena", [at("spit_on_your_hands", u)]), [1]);
    expect(me(s).statuses.grit).toBe(1);
    expect([hp(s, 1), hp(s, 2)]).toEqual([200, 200]);
    expect(caseShape(s)).toEqual(["2/40"]);
  });

  it.each([[false, 1], [true, 3]])("Sucker Punch (upgraded %s) applies %i Exposed, the first before any of its three hits", (u, x) => {
    const s = begin("bg_arena", [at("sucker_punch", u)]);
    const after = play(G, s, 1, 1);
    expect([hp(after, 1), status(after, 1, "exposed"), hp(after, 2)]).toEqual([188, x, 200]);
  });

  it.each([[false, 200], [true, 185]])("Combination (upgraded %s) hits 5 once for each card played before it this turn, and the other man is left with %i", (u, other) => {
    const s = begin("bg_arena", [at("combination", u), "book_a", "book_a", "book_a"]);
    expect(hp(play(G, s, 1, u ? undefined : 1), 1)).toBe(200);
    const three = play(G, play(G, play(G, s, 2), 3), 4);
    const after = play(G, three, 1, u ? undefined : 1);
    expect([hp(after, 1), hp(after, 2)]).toEqual([185, other]);
    // Grit pays on every hit.
    expect(hp(play(G, withGrit(three, 2), 1, u ? undefined : 1), 1)).toBe(200 - 3 * 7);
  });
  it("Combination in combat prints the number of hits", () => {
    const s = play(G, play(G, begin("bg_arena", ["combination", "book_a", "book_a"]), 2), 3);
    const v = observe(G, s).screen;
    expect(v.view === "encounter" && v.hand.find((h) => h.uid === 1)?.text).toBe("Deal 5 damage twice.");
  });

  it.each([[false, 0, 4, 2], [false, 4, 16, 2], [true, 3, 15, 2], [true, 4, 18, 3]])("Iron Jaw (upgraded %s) with %i Grit gains %i Block and leaves %i energy", (u, grit, n, energy) => {
    const s = play(G, withGrit(begin("bg_arena", [at("iron_jaw", u)]), grit), 1);
    expect([me(s).block, me(s).energy]).toEqual([n, energy]);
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

  it.each([[false, 0], [true, 2]])("Low Blow (upgraded %s) deals 6, then applies Exposed equal to your Grit, and %i Bleeding", (u, bleeding) => {
    const none = play(G, begin("bg_arena", [at("low_blow", u)]), 1, 1);
    expect([hp(none, 1), status(none, 1, "exposed")]).toEqual([194, 0]);
    const two = play(G, withGrit(begin("bg_arena", [at("low_blow", u)]), 2), 1, 1);
    // Grit adds to the hit; the Exposed lands after it.
    expect([hp(two, 1), status(two, 1, "exposed"), status(two, 1, "bleeding"), hp(two, 2)]).toEqual([192, 2, bleeding, 200]);
  });

  it.each([[false, 1], [true, 3]])("Throw Him Out (upgraded %s): a kill deals 10 to every enemy left, Fills 1 and leaves %i energy; a target that lives does none of it", (u, energy) => {
    const kill = play(G, begin("bg_dummy", [at("throw_him_out", u)]), 1, 1);
    expect([enc(kill).enemies.map((e) => e.uid as number), hp(kill, 2), caseShape(kill), me(kill).energy]).toEqual([[2], 190, ["1/40"], energy]);
    const miss = play(G, begin("bg_dummy", [at("throw_him_out", u)]), 1, 2);
    expect([hp(miss, 2), hp(miss, 1), caseShape(miss)]).toEqual([186, 5, ["0/40"]]);
  });
  // Rules 68, 180 and 54: the kill that clears the room brings the next wave in at once, and the splash, read as its part
  // starts, lands on them; they are just in and sit out the coming enemy turn.
  it("Throw Him Out: the splash after the kill that clears the room hits the wave it brings in", () => {
    let s = withGrit(begin("bg_wave", ["throw_him_out"]), 2);
    s = play(G, s, 1, 1);
    expect(enc(s).enemies.map((e) => [e.enemy, e.hp, e.justIn])).toEqual([[POST, 200 - 12, true], [POST, 200 - 12, true]]);
  });

  it.each([[false, 3, 6], [true, 2, 5]])("Bad Temper (upgraded %s) costs 2 and has given %i Grit by turn 2 and %i by turn 3", (u, two, three) => {
    let s = play(G, begin("bg_arena", [at("bad_temper", u)]), 1);
    expect([where(s, 1), me(s).energy, me(s).statuses.grit]).toEqual(["habits", 1, 0]);
    s = end(G, s);
    expect([enc(s).turn, me(s).statuses.grit]).toEqual([2, two]);
    s = end(G, s);
    expect([enc(s).turn, me(s).statuses.grit]).toEqual([3, three]);
  });

});

// ---------------------------------------------------------------------------
// Grifter

describe("Grifter", () => {
  it.each([[false, 0], [true, 2]])("Get Under His Skin (upgraded %s) applies 2 Exposed to the chosen enemy, and %i to the other", (u, other) => {
    const s = play(G, begin("bg_arena", [at("get_under_his_skin", u)]), 1, u ? undefined : 2);
    expect([status(s, 2, "exposed"), status(s, 1, "exposed"), me(s).energy]).toEqual([2, other, 2]);
  });

  it.each([[false, 2], [true, 3]])("Cheap Shot (upgraded %s) deals 6, then applies 3 Bleeding, and leaves %i energy", (u, energy) => {
    const s = begin("bg_arena", [at("cheap_shot", u)]);
    expect(hits(s, 1, 1)).toEqual([6]);
    const after = play(G, s, 1, 1);
    expect([hp(after, 1), status(after, 1, "bleeding"), hp(after, 2), me(after).energy]).toEqual([194, 3, 200, energy]);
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
    const s = end(G, play(G, withShaken(begin("bg_arena", ["get_under_his_skin"]), 1, 1), 1, 1));
    expect([status(s, 1, "exposed"), status(s, 1, "shaken")]).toEqual([2, 0]);
    expect([status(end(G, s), 1, "exposed")]).toEqual([1]);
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

// ---------------------------------------------------------------------------
// The doubled pool's Bruiser cards (2026-12-19): each one's effect, and what its upgrade changes.

describe("Bruiser, the doubled pool", () => {

  it.each([0, 3])("Stare Down with %i Grit applies that much Shaken to the chosen enemy only; upgraded, to every enemy", (g) => {
    const base = play(G, withGrit(begin("bg_arena", ["stare_down"]), g), 1, 1);
    expect([status(base, 1, "shaken"), status(base, 2, "shaken"), me(base).energy, me(base).statuses.grit]).toEqual([g, 0, 2, g]);
    const up = play(G, withGrit(begin("bg_arena", [at("stare_down", true)]), g), 1);
    expect([status(up, 1, "shaken"), status(up, 2, "shaken")]).toEqual([g, g]);
  });

  it.each([false, true])("Lead With Your Chin (upgraded %s) costs 0: 3 Grit and 2 Exposed on you; upgraded, 2 Exposed on every enemy too", (u) => {
    const s = play(G, begin("bg_arena", [at("lead_with_your_chin", u)]), 1);
    expect([me(s).energy, me(s).statuses.grit, me(s).statuses.exposed, status(s, 1, "exposed"), status(s, 2, "exposed")]).toEqual([3, 3, 2, u ? 2 : 0, u ? 2 : 0]);
  });
  it("Lead With Your Chin's price: the Biters' attacks of 3 land as 4 on you", () => {
    const sober = end(G, begin("bg_biters", ["book_a"]));
    const chin = end(G, play(G, begin("bg_biters", ["lead_with_your_chin"]), 1));
    expect([sober.run.hp, chin.run.hp]).toEqual([70 - 3 - 3 - 1, 70 - 4 - 4 - 1]);
  });

  // At 0 Block and no Grit it comes to no damage, and lands no hit (the doubled pool's review, 2026-12-20: a counted
  // damage of 0 told "takes 0").
  it.each([[false, 0, 0], [false, 7, 7], [true, 0, 4], [true, 7, 11]])("Stiff-Arm (upgraded %s) with %i Block hits for %i, an Attack that Grit adds to, and the Block stands", (u, b, n) => {
    const s = withBlock(begin("bg_arena", [at("stiff_arm", u)]), b);
    expect(hits(s, 1, 1)).toEqual(n === 0 ? [] : [n]);
    expect(hits(withGrit(s, 2), 1, 1)).toEqual([n + 2]);
    const after = play(G, s, 1, 1);
    expect([hp(after, 1), me(after).block]).toEqual([200 - n, b + (u ? 4 : 0)]);
  });

  it.each([[false, 194], [true, 194]])("Hothead (upgraded %s) costs 2, and its own 2 Grit leaves every enemy at %i, the Habit in play first (rule 5)", (u, left) => {
    const s = play(G, begin("bg_arena", [at("short_fuse", u)]), 1);
    expect([where(s, 1), me(s).energy, me(s).statuses.grit, hp(s, 1), hp(s, 2)]).toEqual(["habits", 1, 2, left, left]);
  });
  it("Hothead: each gain of Grit, however small, is 6 to every enemy: Spit on Your Hands spent gains 1 at the turn's end", () => {
    const s = end(G, play(G, begin("bg_arena", ["short_fuse", "spit_on_your_hands"]), 1), [2]);
    expect([me(s).statuses.grit, hp(s, 1), hp(s, 2)]).toEqual([3, 188, 188]);
  });
  it("Hothead upgraded: each gain hits every enemy for 3 a Grit, counted after the gain", () => {
    const s = end(G, play(G, begin("bg_arena", [at("short_fuse", true), "spit_on_your_hands"]), 1), [2]);
    expect([me(s).statuses.grit, hp(s, 1), hp(s, 2)]).toEqual([3, 185, 185]);
  });

  it.each([false, true])("Working Stiff (upgraded %s): each boot card spent gains 2 Grit, a wild card counting (rule 2); a key card gains none", (u) => {
    const s = play(G, begin("bg_arena", [at("working_stiff", u), "boot_a", "wild_a", "key_a"]), 1);
    const landed = u ? 2 : 0;
    expect([where(s, 1), me(s).energy, me(s).statuses.grit]).toEqual(["habits", 2, landed]);
    expect(me(end(G, s, [2, 3])).statuses.grit).toBe(landed + 4);
    expect(me(end(G, s, [2, 4])).statuses.grit).toBe(landed + 2);
    expect(me(end(G, s, [4])).statuses.grit).toBe(landed);
  });
  it("Working Stiff upgraded: the Floor's wild gains 2 Grit as well", () => {
    // Two key cards spent where only books are asked for: neither places, so the Floor gives its wild (rule 29).
    const spent = (u: boolean) => end(G, play(G, begin("bg_books", [at("working_stiff", u), "key_a", "key_a"]), 1), [2, 3]);
    expect([caseShape(spent(false)), me(spent(false)).statuses.grit, me(spent(true)).statuses.grit]).toEqual([["1/40"], 0, 2 + 2]);
  });

  it.each([false, true])("Make an Example (upgraded %s): a kill applies 2 Shaken (upgraded, and 2 Exposed) to every enemy left; a target that lives, none", (u) => {
    const kill = play(G, begin("bg_dummy", [at("make_an_example", u)]), 1, 1);
    expect([enc(kill).enemies.map((e) => e.uid as number), status(kill, 2, "shaken"), status(kill, 2, "exposed")]).toEqual([[2], 2, u ? 2 : 0]);
    const lives = play(G, begin("bg_dummy", [at("make_an_example", u)]), 1, 2);
    expect([hp(lives, 2), status(lives, 1, "shaken"), status(lives, 2, "shaken"), status(lives, 2, "exposed")]).toEqual([189, 0, 0, 0]);
  });

  it.each([false, true])("Play Possum (upgraded %s): 10 Block now, 3 Grit as the next turn starts; upgraded, 2 Shaken on every enemy too", (u) => {
    let s = play(G, begin("bg_arena", [at("rope_a_dope", u)]), 1);
    expect([me(s).block, me(s).statuses.grit, status(s, 1, "shaken"), status(s, 2, "shaken")]).toEqual([10, 0, u ? 2 : 0, u ? 2 : 0]);
    s = end(G, s);
    expect([enc(s).turn, me(s).statuses.grit]).toEqual([2, 3]);
  });

  it.each([
    [false, 0, [4]],
    [false, 2, [6, 6, 6]],
    [true, 0, [6, 6]],
    [true, 2, [6, 6, 6, 6]],
  ])("Pile On (upgraded %s) on a target with %i Exposed hits %j: once, plus once for each Exposed, read after the upgrade's own", (u, x, n) => {
    expect(hits(withStatus(begin("bg_arena", [at("pile_on", u)]), 1, "exposed", x), 1, 1)).toEqual(n);
  });

  it("Mop the Floor: a kill on your turn deals 5 to every enemy, which may kill again and deal 5 more", () => {
    let s = play(G, begin("bg_dummies", ["mop_the_floor", "spit_on_your_hands"]), 1);
    s = play(G, s, 2, 1);
    expect([enc(s).enemies.map((e) => e.enemy), hp(s, 3)]).toEqual([[POST], 190]);
  });
  it("Mop the Floor upgraded deals its 5 as it lands, already in play, so it starts its own chain (rule 5)", () => {
    const base = play(G, begin("bg_dummies", ["mop_the_floor"]), 1);
    const up = play(G, begin("bg_dummies", [at("mop_the_floor", true)]), 1);
    expect([enc(base).enemies.length, hp(base, 3)]).toEqual([3, 200]);
    expect([enc(up).enemies.map((e) => e.enemy), hp(up, 3)]).toEqual([[POST], 185]);
  });

  it.each([[false, [7]], [true, [7, 7]]])("One for the Road (upgraded %s) costs 0: hits %j, then 1 Grit and 1 Drunk", (u, n) => {
    const s = begin("bg_arena", [at("one_for_the_road", u)]);
    expect(hits(s, 1, 1)).toEqual(n);
    const after = play(G, s, 1, 1);
    expect([me(after).energy, me(after).statuses.grit, me(after).drunk, hp(after, 1)]).toEqual([3, 1, 1, 200 - 7 * n.length]);
  });
  it("One for the Road is a Drink card: Mean Drunk gains its 2 Grit after the card's own 1", () => {
    const s = play(G, play(G, begin("bg_arena", ["mean_drunk", "one_for_the_road"]), 1), 2, 1);
    expect([me(s).statuses.grit, me(s).drunk]).toEqual([3, 1]);
  });

  it.each([false, true])("Last Man Standing (upgraded %s) costs 2: the Block you hold as your turn ends is dealt to every enemy", (u) => {
    let s = play(G, begin("bg_arena", [at("last_man_standing", u), "duck"]), 1);
    expect([where(s, 1), me(s).energy, me(s).block]).toEqual(["habits", 1, u ? 10 : 0]);
    s = end(G, play(G, s, 2));
    expect([hp(s, 1), hp(s, 2)]).toEqual([200 - (u ? 15 : 5), 200 - (u ? 15 : 5)]);
  });
  it("Last Man Standing: the Block it deals still stands for the enemy turn", () => {
    const s = end(G, play(G, play(G, begin("bg_biters", ["last_man_standing", "duck"]), 1), 2));
    // 5 Block takes both Biters' 3 and 3 but 1; the Scene's 1 is not an attack.
    expect([hp(s, 1), hp(s, 2), s.run.hp]).toEqual([45, 45, 70 - 1 - 1]);
  });

  it.each([[4, ["0/40"]], [5, ["1/40"]]])("Hard-Boiled: at the start of your turn with %i Grit the case shows %j", (g, shape) => {
    const s = end(G, withGrit(play(G, begin("bg_arena", ["hard_boiled"]), 1), g));
    expect([enc(s).turn, caseShape(s)]).toEqual([2, shape]);
  });
  it("Hard-Boiled gains 3 Grit as it lands, a little short of its own 5; upgraded it gains the 5", () => {
    const next = (u: boolean, g: number) => end(G, play(G, withGrit(begin("bg_arena", [at("hard_boiled", u)]), g), 1));
    expect([next(false, 0), next(false, 2), next(true, 0)].map((s) => [me(s).statuses.grit, caseShape(s)])).toEqual([[3, ["0/40"]], [5, ["1/40"]], [5, ["1/40"]]]);
  });
});

// ---------------------------------------------------------------------------
// The doubled pool's Grifter cards (2026-12-19): each one's effect, and what its upgrade changes.

describe("Grifter, the doubled pool", () => {
  it.each([[false, 107, 101, 0], [false, 106, 88, 0], [true, 107, 101, 6], [true, 106, 88, 0]])("Kick Him When He's Down (upgraded %s) on a man with %i of 200 health leaves him %i and %i Bleeding", (u, had, left, b) => {
    const s = play(G, edit(begin("bg_arena", [at("kick_him_when_down", u)]), (x) => void (enc(x).enemies[0]!.hp = had)), 1, 1);
    expect([hp(s, 1), status(s, 1, "bleeding"), status(s, 2, "bleeding")]).toEqual([left, b, 0]);
  });

  it.each([false, true])("Bad Alibi (upgraded %s): 2 Exposed on the target (upgraded, every enemy), and a card drawn (upgraded, two)", (u) => {
    const s = play(G, begin("bg_arena", [at("bad_alibi", u)]), 1, u ? null : 1);
    expect([status(s, 1, "exposed"), status(s, 2, "exposed"), handUids(s).length, me(s).energy]).toEqual([2, u ? 2 : 0, 4 + (u ? 2 : 1), 2]);
  });

  it.each([
    [false, 0, 1],
    [false, 3, 4],
    [true, 0, 2],
    [true, 3, 4],
  ])("Spill It (upgraded %s) on a target with %i different statuses draws %i, the upgrade's own Shaken counted", (u, kinds, n) => {
    let s = begin("bg_arena", [at("spill_it", u)]);
    if (kinds === 3) s = withStatus(withStatus(withStatus(s, 1, "exposed", 1), 1, "shaken", 1), 1, "bleeding", 1);
    const after = play(G, s, 1, 1);
    expect([handUids(after).length, status(after, 1, "shaken")]).toEqual([4 + n, (kinds === 3 ? 1 : 0) + (u ? 1 : 0)]);
  });

  it("Words Cut Deep: each Exposed you apply to an enemy is 4 Bleeding on it; Shaken is not", () => {
    let s = play(G, begin("bg_arena", ["word_gets_around", "bad_alibi", "sweet_talk"]), 1);
    s = play(G, s, 2, 1);
    expect([status(s, 1, "exposed"), status(s, 1, "bleeding"), status(s, 2, "bleeding")]).toEqual([2, 4, 0]);
    s = play(G, s, 3, 2);
    expect([status(s, 2, "shaken"), status(s, 2, "bleeding")]).toEqual([2, 0]);
  });
  it("Words Cut Deep upgraded: its own 2 Exposed on every enemy, the Habit already in play, gives each 4 Bleeding (rule 5)", () => {
    const base = play(G, begin("bg_arena", ["word_gets_around"]), 1);
    const up = play(G, begin("bg_arena", [at("word_gets_around", true)]), 1);
    expect([where(base, 1), me(base).energy, status(base, 1, "exposed"), status(base, 1, "bleeding")]).toEqual(["habits", 2, 0, 0]);
    expect([status(up, 1, "exposed"), status(up, 1, "bleeding"), status(up, 2, "exposed"), status(up, 2, "bleeding")]).toEqual([2, 4, 2, 4]);
  });
  it("Words Cut Deep with Con Artist: one Exposed is two applications, 5 damage each", () => {
    let s = play(G, play(G, begin("bg_arena", ["word_gets_around", "con_artist", "bad_alibi"]), 1), 2);
    s = play(G, s, 3, 1);
    expect([hp(s, 1), status(s, 1, "bleeding")]).toEqual([190, 4]);
  });

  it.each([[0, false], [1, true]])("Lose His Nerve on a target with %i Shaken applies 2, and at 3 or more that enemy hesitates (%s); it Exhausts", (pre, held) => {
    const s = play(G, withShaken(begin("bg_biters", ["lose_his_nerve"]), 1, pre), 1, 1);
    expect([status(s, 1, "shaken"), status(s, 2, "shaken"), hesitates(s), where(s, 1)]).toEqual([pre + 2, 0, [held, false], "exhausted"]);
  });
  it("Lose His Nerve upgraded applies 2 Shaken to every enemy, and only the target hesitates; it still Exhausts", () => {
    const s = play(G, withShaken(begin("bg_biters", [at("lose_his_nerve", true)]), 1, 1), 1, 1);
    expect([status(s, 1, "shaken"), status(s, 2, "shaken"), hesitates(s), where(s, 1)]).toEqual([3, 2, [true, false], "exhausted"]);
  });

  it.each([[0, 2], [2, 6]])("Bleed Him Dry on a target with %i different statuses applies %i Bleeding, counted before its own lands", (kinds, b) => {
    let s = begin("bg_arena", ["bleed_him_dry"]);
    if (kinds === 2) s = withStatus(withStatus(s, 1, "exposed", 1), 1, "shaken", 1);
    expect(status(play(G, s, 1, 1), 1, "bleeding")).toBe(b);
  });
  it("Bleed Him Dry upgraded, spent, applies 2 Bleeding to every enemy, which ticks as they act (rule 77); the base spent does nothing", () => {
    const spent = (u: boolean) => end(G, begin("bg_arena", [at("bleed_him_dry", u)]), [1]);
    expect([hp(spent(false), 1), status(spent(false), 1, "bleeding")]).toEqual([200, 0]);
    expect([hp(spent(true), 1), hp(spent(true), 2), status(spent(true), 1, "bleeding"), status(spent(true), 2, "bleeding")]).toEqual([198, 198, 1, 1]);
  });

  it.each([false, true])("Buy Him a Drink (upgraded %s) costs 0: 2 Shaken and 2 Exposed on the target (upgraded, every enemy), and 1 Drunk", (u) => {
    const s = play(G, begin("bg_arena", [at("buy_him_a_drink", u)]), 1, u ? null : 1);
    expect([me(s).energy, me(s).drunk, status(s, 1, "shaken"), status(s, 1, "exposed"), status(s, 2, "shaken"), status(s, 2, "exposed")]).toEqual([3, 1, 2, 2, u ? 2 : 0, u ? 2 : 0]);
  });
  it("Buy Him a Drink is a Drink card: Mean Drunk gains 2 Grit", () => {
    const s = play(G, play(G, begin("bg_arena", ["mean_drunk", "buy_him_a_drink"]), 1), 2, 1);
    expect(me(s).statuses.grit).toBe(2);
  });

  it.each([[0, 1], [2, 3]])("Put the Screws On on a target with %i Shaken applies 1 more, then Exposed equal to its Shaken: %i", (pre, n) => {
    const s = play(G, withShaken(begin("bg_arena", ["lean_on_him"]), 1, pre), 1, 1);
    expect([status(s, 1, "shaken"), status(s, 1, "exposed"), status(s, 2, "exposed")]).toEqual([n, n, 0]);
  });
  it("Put the Screws On upgraded, spent, applies 1 Exposed to every enemy; the base spent does nothing", () => {
    const spent = (u: boolean) => end(G, begin("bg_arena", [at("lean_on_him", u)]), [1]);
    expect([status(spent(false), 1, "exposed"), status(spent(true), 1, "exposed"), status(spent(true), 2, "exposed")]).toEqual([0, 1, 1]);
  });

  it.each([false, true])("The Dirt on Him (upgraded %s): 2 Shaken as it lands (upgraded, on every enemy); a Hunch puts 2 Exposed (upgraded, and 4 Bleeding) on every enemy", (u) => {
    let s = play(G, begin("bg_arena", [at("the_dirt_on_him", u), "bl_a", "lk_a"]), 1, u ? null : 1);
    expect([where(s, 1), status(s, 1, "shaken"), status(s, 2, "shaken")]).toEqual(["habits", 2, u ? 2 : 0]);
    s = end(G, s, [2, 3]);
    // The Exposed you put on is kept at its first drop (rule 76); Bleeding ticks as the enemy acts and loses 1 (rule 77).
    expect([status(s, 1, "exposed"), status(s, 2, "exposed"), status(s, 1, "bleeding"), hp(s, 2)]).toEqual([2, 2, u ? 3 : 0, u ? 196 : 200]);
  });
  it("The Dirt on Him: a turn's spends that show 3 different symbols are no Hunch, and put nothing on", () => {
    const s = end(G, play(G, begin("bg_arena", ["the_dirt_on_him", "bl_a", "key_a"]), 1, 1), [2, 3]);
    expect([status(s, 1, "exposed"), status(s, 2, "exposed")]).toEqual([0, 0]);
  });

  it.each([false, true])("Fast Talk (upgraded %s): 1 Shaken (upgraded, and 1 Exposed) on every enemy, and a third card may be spent this turn", (u) => {
    const s = play(G, begin("bg_arena", [at("fast_talk", u), "boot_a", "key_a", "wild_a"]), 1);
    expect([status(s, 1, "shaken"), status(s, 2, "shaken"), status(s, 1, "exposed"), status(s, 2, "exposed")]).toEqual([1, 1, u ? 1 : 0, u ? 1 : 0]);
    expect(caseShape(end(G, s, [2, 3, 4]))).toEqual(["3/40"]);
    expect(accepted(G, begin("bg_arena", ["boot_a", "key_a", "wild_a"]), spendAction([1, 2, 3].map(cardUid)))).toBe(false);
  });

  it("Long Memory: Exposed and Shaken on enemies do not drop; Bleeding still does", () => {
    const held = (memory: boolean) => {
      let s = begin("bg_arena", memory ? ["long_memory", at("rumor_mill", true)] : ["book_a", at("rumor_mill", true)]);
      s = play(G, play(G, s, 1, null), 2, 1);
      return end(G, end(G, s));
    };
    expect([status(held(true), 1, "exposed"), status(held(true), 1, "shaken"), status(held(true), 1, "bleeding")]).toEqual([1, 1, 2]);
    expect([status(held(false), 1, "exposed"), status(held(false), 1, "shaken"), status(held(false), 1, "bleeding")]).toEqual([0, 0, 2]);
  });
  it("Long Memory upgraded applies 2 Exposed and 2 Shaken to every enemy as it lands", () => {
    const base = play(G, begin("bg_arena", ["long_memory"]), 1);
    const up = play(G, begin("bg_arena", [at("long_memory", true)]), 1);
    expect([where(base, 1), status(base, 1, "exposed"), status(base, 1, "shaken")]).toEqual(["habits", 0, 0]);
    expect([status(up, 1, "exposed"), status(up, 1, "shaken"), status(up, 2, "exposed"), status(up, 2, "shaken")]).toEqual([2, 2, 2, 2]);
  });

  it.each([[false, "exhausted"], [true, "discard"]])("Curtains (upgraded %s) hits the target's Bleeding three times, Grit on each, and the Bleeding stays; it goes to the %s pile", (u, pile) => {
    const s = withBleeding(begin("bg_arena", [at("curtains", u)]), 1, 5);
    expect(hits(s, 1, 1)).toEqual([5, 5, 5]);
    expect(hits(withGrit(s, 2), 1, 1)).toEqual([7, 7, 7]);
    const after = play(G, s, 1, 1);
    expect([hp(after, 1), status(after, 1, "bleeding"), where(after, 1)]).toEqual([185, 5, pile]);
  });
});
