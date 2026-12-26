// Act 3's fights (fights.md; mechanics case/rooms/act3/): the act's own rule, people who get up again; what a room once showed
// and did not do; and what one keeps of yours. Played by the real rules, with a few plain cards of this file's own.

import { describe, expect, it } from "vitest";
import type { CardDef, Difficulty, Game, GameState, Op, RelicDef, RelicId, Sym } from "@yard/core";
import { endTurnPlan, legalActions, observe, opsIn, progressSteps, relicId } from "@yard/core";
import type { CaseView } from "@yard/mechanics";
import { noir as shipped } from "../src/index.ts";
import { damage } from "../src/dsl.ts";
import { act, attackCard, edit, enc, end as endOf, gameWith, play as playOf, see as seeOf, setHand, skill, start, sym } from "./verify/helpers.ts";

const BLOCK: Op = { op: "block", amount: 5 }, HIT = damage(9);
const cards: Record<string, CardDef> = Object.fromEntries([
  sym("lips", "lips"), sym("book", "book"),
  attackCard("sweep", ["key", "lens"], [{ op: "damage", amount: 900, times: 1, target: { sel: "allEnemies" } }]),
  attackCard("knows", ["lips", "key"], [{ op: "damage", amount: 900, times: 1, target: { sel: "allEnemies" } }]),
  attackCard("blow", ["lips", "book"], [damage(60)]),
  attackCard("heavy", ["boot"], [HIT, BLOCK], 2),
  attackCard("both_ways", ["lips"], [HIT, BLOCK]),
  attackCard("flurry_", ["lips"], [{ op: "damage", amount: 3, times: 3, target: { sel: "chosen" } }]),
  attackCard("counts_grit", ["lips"], [{ op: "damage", amount: { base: 9, per: 2, of: { count: "statusStacks", status: "grit", target: { sel: "player" } } }, times: 1, target: { sel: "chosen" } }]),
  attackCard("counts_damage", ["lips"], [HIT, { op: "block", amount: { base: 0, per: 1, of: { count: "dealt" } } }]),
  skill("scries", ["lips"], [{ op: "scry", n: 2 }]),
  { ...skill("prize", ["key"], [{ op: "draw", n: 1 }]), rarity: "rare" } as CardDef,
].map((c) => [c.id, c]));
const AWNING: RelicDef = { id: relicId("awning_"), name: "Awning", rarity: "common", passives: { triggers: [{ on: "encounterStart", when: null, effect: [{ op: "block", amount: 8 }] }], statics: [] } };
const made = gameWith({ cards: Object.values(cards), relics: [AWNING] });
/** With turn 1 as it is played: nobody swings on it. */
const game: Game = { ...made, content: { ...made.content, tuning: shipped.content.tuning } };

/** The case with these cards on top of a deck of the last of them. */
const at = (id: string, card: string | readonly string[] = "sweep", more: { difficulty?: Difficulty; relics?: string[]; hp?: number } = {}): GameState => {
  const top = [card].flat();
  return edit(start(game, { case: id, deck: [...top, ...Array<string>(40 - top.length).fill(top.at(-1)!)], difficulty: more.difficulty ?? "regular", relics: more.relics ?? [] }), (x) => { x.run.hp = more.hp ?? 900; x.run.maxHp = Math.max(70, x.run.hp); });
};
const see = (s: GameState) => seeOf(s, game);
const end = (s: GameState, n = 0): GameState => endOf(game, s, see(s).hand.slice(0, n).map((c) => c.uid as number).sort((a, b) => a - b));
/** The first card of the hand, at this enemy or at nobody in particular. */
const play = (s: GameState, foe: number | null = null): GameState => playOf(game, s, see(s).hand[0]!.uid, foe);
const foe = (s: GameState, enemy: string) => see(s).enemies.find((e) => (e.enemy as string) === enemy);
const press = (s: GameState, key: string | undefined): GameState => act(game, s, legalActions(game, s).find((l) => l.key === key)!.action).state;
const over = (s: GameState) => s.run.lastEncounter;

describe("people who get up again", () => {
  it("lie still for two turns of yours, then stand at their old places with less than they had", () => {
    let s = play(at("two_drunks_swinging_act3"));
    const { down } = see(s);
    expect([see(s).enemies, down!.map((d) => d.up)]).toEqual([[], [4, 4]]);
    for (let turn = 2; turn <= 3; turn++) { s = end(s); expect(see(s).enemies.filter((e) => down!.some((d) => d.uid === e.uid))).toEqual([]); }
    s = end(s);
    expect(see(s).down).toBeUndefined();
    for (const d of down!) {
      const up = see(s).enemies.find((e) => e.uid === d.uid)!;
      expect([up.hp, up.intent === null]).toEqual([d.hp, false]);
      expect(up.hp).toBeLessThan(up.maxHp);
    }
  });

  // B43: the boss lay beaten and there were still steps to fill.
  it("an elite beaten with steps still open gets up; once they are filled he stays down, and the case is done", () => {
    const s = play(at("every_death_in_harrow"));
    expect(see(s).down?.map((d) => d.name)).toContain("The County Recorder");
    const last = edit(s, (x) => {
      const [ledgers, signature] = progressSteps(enc(x).progress);
      ledgers!.filled = true;
      signature!.placed = signature!.def.goals.find((g) => g.goal === "symbols")!.count - 1;
    });
    expect(over(end(last, 1))).toMatchObject({ result: "victory", way: "cracked" });
  });

  it("the Undertaker on Hard: the sign on him before, the words over him as he lies there and the turn he stands are one number", () => {
    const s = edit(at("the_undertaker", "blow", { difficulty: "hard" }), (x) => void (enc(x).enemies.find((e) => e.enemy === "amos_crale")!.hp = 1));
    const sign = foe(s, "amos_crale")!.traits!.find((t) => t.id === "gets_up")!.n;
    const down = play(s, foe(s, "amos_crale")!.uid);
    let up = down;
    while (foe(up, "amos_crale") === undefined) up = end(up);
    expect([see(down).down![0]!.up - see(down).turn, see(up).turn - see(down).turn]).toEqual([sign, sign]);
    // He shows his blow a whole turn of yours before it lands.
    expect([foe(up, "amos_crale")!.intent === null, up.run.hp]).toEqual([false, down.run.hp]);
  });
});

describe("Act 3 on Hard", () => {
  it("whoever comes in later never comes with a blow", () => {
    const blows = Object.values(shipped.content.cases).filter((c) => c.act === 3).filter((c) => c.waves.flatMap((w) => w.enemies).some((e) => opsIn(e.hardOnIn ?? []).some((op) => op.op === "attack" || op.op === "damage")));
    expect(blows.map((c) => c.id)).toEqual([]);
  });

  // Regression: the page the Recorder reads you ran on into the step after it.
  it("Every Death in Harrow: the page he reads never runs on into the step after it", () => {
    const near = edit(at("every_death_in_harrow", "lips", { difficulty: "hard" }), (x) => { const [first] = progressSteps(enc(x).progress); first!.placed = first!.def.goals.find((g) => g.goal === "symbols")!.count - 1; });
    expect(progressSteps(enc(end(near)).progress).map((x) => [x.filled, x.placed > 0])).toEqual([[true, true], [false, false], [false, false]]);
  });

  it("a room with nobody left who would hit you is not left to you: the next man is told at once, on Regular he comes on his turn", () => {
    const felled = (difficulty: Difficulty): GameState => {
      const s = edit(at("every_death_in_harrow", "blow", { difficulty }), (x) => { const e = enc(x); e.enemies = e.enemies.filter((y) => y.enemy !== "lamplighter"); e.enemies[0]!.hp = 1; });
      return play(s, see(s).enemies[0]!.uid);
    };
    const [hard, regular] = [felled("hard"), felled("regular")];
    expect([hard, regular].map((s) => [see(s).scene.tell !== null, foe(end(s), "lamplighter") !== undefined])).toEqual([[true, true], [false, false]]);
  });
});

describe("The Other Mr. Sloane", () => {
  const CASE = "the_other_mr_sloane", HIM = "the_other_mr_sloane";
  /** Your turn 2, the first he acts at the end of. */
  const second = (card: string, difficulty: Difficulty = "regular"): GameState => end(at(CASE, card, { difficulty }));
  const costs = (s: GameState): number => s.run.hp - end(s).run.hp;
  const his = (s: GameState) => see(s).enemies.find((e) => e.name === "The Other Mr. Sloane");

  it("plays your next cards from turn 2 on, as they lie face up, one more of them on Hard", () => {
    const up = (["regular", "hard"] as const).map((difficulty) => {
      const s = second("both_ways", difficulty), n = see(s).faceUp ?? 0;
      expect([costs(at(CASE, "both_ways", { difficulty })), costs(s), his(end(s))!.block]).toEqual([0, n * 9, n * 5]);
      return n;
    });
    expect(up[1]).toBe(up[0]! + 1);
  });

  // Regression (somebody new to him, 2026-12-24): his step said "Defeat him, or 13 of any symbol: whichever comes first", and
  // beaten on turn 3 he lay there and the fight went on.
  it("beaten before the first two steps are done he gets up again, and his own step says so until they are", () => {
    const says = (x: GameState) => (see(x).beats[1]!.steps[0]!.onFill ?? "").includes("gets up again until every other step is done");
    let s = at(CASE, "knows", { hp: 9000 });
    expect([says(s), see(play(s)).down?.length]).toEqual([true, 1]);
    while (!see(s).beats[0]!.steps.every((x) => x.filled)) s = end(s, 2);
    expect([says(s), over(play(s))?.result]).toEqual([false, "victory"]);
  });

  // Regression (the players, 2026-12-24): he hit with your Grit in every hit of your cards, so that one turn of his took 46 of
  // 61 health.
  it.each(["both_ways", "flurry_", "counts_grit"])("has your cards and not your Grit: %s", (card) => {
    const bare = second(card), angry = edit(bare, (x) => { enc(x).player.statuses.grit = 5; });
    expect([endTurnPlan(game, angry, "")!.lost, costs(angry)]).toEqual([costs(bare), costs(bare)]);
  });

  // Regression (seen on the page, 2026-12-24): Gumshoe+ before him says "Gain Block equal to the damage dealt", and he had none
  // of it: what counted was the damage of your own last card.
  it("has the Block of a card that counts the damage it dealt by the damage he deals with it", () => {
    const s = second("counts_damage");
    const plan = endTurnPlan(game, s, "")!.actors.flatMap((a) => (a.intent?.parts ?? []).flatMap((p) => (p.part === "block" ? [p.amount] : [])));
    expect([plan.reduce((a, b) => a + b, 0), his(end(s))!.block]).toEqual([costs(s), costs(s)]);
  });
});

describe("what a room of Act 3 showed and did not do", () => {
  describe("Lindauer's", () => {
    // Regression (2026-12-24): the one in the doorway went on showing his 12 after a scry had held him, while the sum said 0.
    it("a scry holds them all there and then, so nobody shows a blow that does not come", () => {
      const s = end(at("after_hours_at_lindauers", "scries"));
      expect(see(s).incoming.total).toBeGreaterThan(0);
      const looking = play(s), held = press(looking, legalActions(game, looking)[0]!.key);
      expect(see(held).enemies.filter((e) => e.intent !== null && !e.intent.hesitate)).toEqual([]);
      expect([see(held).incoming.total, held.run.hp - end(held).run.hp]).toEqual([0, 0]);
    });

    // Regression (a player, 2026-12-23): two of them hit for 26 each on turn 4, and nothing on turn 3 had said so.
    it("whoever takes his last step shows the blow it brings him to, a whole turn before it lands", () => {
      const swing = "has_you_by_the_lapels";
      let s = at("after_hours_at_lindauers", "book"), told = 0;
      for (let turn = 1; turn <= 5; turn++) {
        const was = new Map(see(s).enemies.map((e) => [e.uid, e] as const));
        s = end(s);
        for (const e of see(s).enemies.filter((x) => x.intent?.action === swing)) {
          const { intent, next } = was.get(e.uid)!;
          // One who had you by the lapels already goes on, and is not told twice.
          expect(next?.text).toBe(intent?.action === swing ? undefined : e.intent!.text);
          if (intent?.action !== swing) told++;
        }
      }
      expect(told).toBeGreaterThan(1);
    });
  });

  // Regression (a player's run, 2026-12-23): the plan had the swings and the change of places in one number, so on that turn the
  // heart said nothing was lost.
  it("The Funhouse: the plan has what the swings leave you and what you get, each by itself, on that turn and no other", () => {
    const s = at("the_funhouse", "book", { hp: 60 }), after = end(s);
    const { lost, had, gets, foe: who } = endTurnPlan(game, s, "")!.trade!;
    expect([who, lost, had, gets]).toEqual([see(s).enemies[0]!.uid, see(s).incoming.total, see(after).enemies[0]!.hp, after.run.hp]);
    expect(endTurnPlan(game, after, "")!.trade).toBeUndefined();
  });

  // Regression (2026-12-24): the sign said how many stand up next turn and nobody's row said who.
  it("the Wake: whoever stands up next shows it, as many as the sign says, and those are who swing", () => {
    let s = at("the_wake_for_augie_sloane", [...Array<string>(5).fill("heavy"), "sweep"]);
    const rises = (x: GameState): number[] => see(x).enemies.filter((e) => e.next !== undefined).map((e) => e.uid);
    const up = (x: GameState): number[] => see(x).enemies.filter((e) => (e.intent?.parts.length ?? 0) > 0).map((e) => e.uid);
    // A word to the second of them, and he stands beside the first.
    s = press(s, legalActions(game, s).find((l) => l.action.t === "answer" && l.action.enemy === see(s).enemies[1]!.uid)!.key);
    const counts: number[] = [];
    for (let turn = 1; turn <= 4; turn++) {
      const [was, next] = [up(s), rises(s)], says = Number((see(s).mech!["case"] as unknown as { now: { sign: { n: string } } }).now.sign.n);
      expect(next).toHaveLength(says);
      counts.push(says);
      s = end(s);
      expect(up(s)).toEqual([...was, ...next].sort((a, b) => a - b));
    }
    expect([Math.max(...counts), Math.min(...counts)]).toEqual([2, 0]);
  });

  // Regression (2026-12-24): a card that would go off in your hand was the one burned, and the fire's own blow was called that card's.
  it("the Reading Room on Hard: what the fire hits for is the fire's, and what goes off in your hand is each card's own", () => {
    const s = at("the_reading_room", "lit_stick", { difficulty: "hard" }), { hand, incoming } = see(s);
    // The first of them is what the fire takes.
    expect(incoming.fromHand!.map((x) => x.card)).toEqual(hand.slice(1).map((c) => c.uid));
    expect(incoming.early!.total).toBe(see(at("the_reading_room", "book", { difficulty: "hard" })).incoming.early!.total);
    expect(s.run.hp - end(s).run.hp).toBe(incoming.lost);
  });

  // Regression (2026-12-24): what a relic gives as the fight opens stayed in front of you.
  it("Walk Tuesday Home: your Block is his, a relic's as you walk in too, and when he goes down nobody pays", () => {
    const tuesday = (x: GameState) => see(x).enemies.find((e) => e.name === "Old Tuesday")!;
    let s = at("walk_tuesday_home", "heavy", { relics: [AWNING.id] });
    expect([see(s).block, tuesday(s).block]).toEqual([0, 8]);
    s = play(s, see(s).enemies.find((e) => e.name !== "Old Tuesday")!.uid);
    expect([see(s).block, tuesday(s).block]).toEqual([0, 8 + 5]);
    for (let t = 0; t < 14 && s.screen.screen === "encounter"; t++) s = end(s);
    expect([over(s)?.way, s.run.flags.map(String).includes("tuesday_taken")]).toEqual(["unpaid", true]);
  });
});

describe("what a case of Act 3 keeps of yours", () => {
  it("Strand at My Door: tell him nothing and you wake a day later in the cell, unpaid", () => {
    const s = end(at("strand_at_my_door", "blow"), 1), told = end(end(at("strand_at_my_door", "blow"), 1), 1);
    expect([see(told).turn, over(told)]).toEqual([3, null]);
    let t = s;
    while (t.screen.screen === "encounter") t = end(t);
    // The case's own day goes too.
    expect([over(t)?.way, t.run.day - s.run.day]).toEqual(["unpaid", 2]);
  });

  it("the Bailiff: the newest relic is off until you read the writ, and left alone he leaves with one", () => {
    const relics = Object.keys(shipped.content.relics).slice(0, 7);
    const off = (x: GameState): string[] => observe(game, x).run.relics.filter((r) => r.off === true).map((r) => r.relic);
    let s = end(at("the_bailiff_calls", "blow", { relics })), read = s;
    expect(off(s)).toEqual([relics.at(-1)]);
    for (let t = 0; t < 4 && off(read).length > 0; t++) read = end(read, 2);
    expect(off(read)).toEqual([]);
    for (let t = 0; t < 8 && s.screen.screen === "encounter"; t++) s = end(s);
    expect([s.screen.screen === "encounter", s.run.relics.length]).toEqual([false, relics.length - 1]);
  });

  it("the Toll: the card he is paid with is out of the deck for good", () => {
    let s = end(at("the_toll_on_hill_road"), 2);
    const { deck } = s.run, paid = legalActions(game, s).find((l) => l.action.t === "answer" && l.action.card !== null)!;
    const card = paid.action.t === "answer" ? paid.action.card! : 0;
    s = press(s, paid.key);
    for (let t = 0; t < 9 && s.screen.screen === "encounter"; t++) s = end(s, 2);
    expect([over(s)?.way, Object.keys(deck).filter((uid) => !(uid in s.run.deck))]).toEqual(["cracked", [String(card)]]);
  });

  // The rule of Hard (2026-12-25): a cheap card kept back until the good one was played paid him, so the last gates cost nothing.
  it("the Toll: on Hard he wants the best card the turn began with and no other, on Regular the dearest you hold", () => {
    // On the first turn he asks for nothing: the second hand is the one he looks over.
    const deck = [...Array<string>(5).fill("heavy"), "heavy", "prize", ...Array<string>(3).fill("heavy"), "prize", "heavy"];
    const begins = (difficulty: Difficulty): GameState => end(at("the_toll_on_hill_road", deck, { difficulty }));
    const takes = (s: GameState): (string | null)[] => legalActions(game, s).flatMap(({ action: a }) => (a.t !== "answer" ? [] : [a.card === null ? "money" : (s.run.deck[a.card]!.card as string)]));
    const played = (s: GameState): GameState => playOf(game, s, see(s).hand.find((h) => (h.card as string) === "prize")!.uid);
    const [hard, regular] = [begins("hard"), begins("regular")];
    // The card it draws is as good, and is not the one he saw.
    expect([hard, played(hard), regular, played(regular)].map(takes)).toEqual([["money", "prize"], ["money"], ["money", "heavy"], ["money", "heavy"]]);
  });
});
