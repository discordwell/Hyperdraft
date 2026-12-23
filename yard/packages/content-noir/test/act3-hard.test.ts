// What Act 3's people do on Hard before anybody is down: the man of a hard case is at
// something as you walk in (core `EnemySlot.hardAtIt`), and whoever comes in later does something as he comes (`EnemySlot.hardOnIn`).

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "@yard/core";
import { observe, opsIn, progressSteps } from "@yard/core";
import { noir as shipped } from "../src/index.ts";
import { damage } from "../src/dsl.ts";
import { act, attackCard, edit, enc, end, gameWith, setHand, start, sym } from "./verify/helpers.ts";

const made = gameWith({ cards: [sym("one_lips", "lips"), sym("one_boot", "boot"), sym("one_book", "book"), attackCard("one_blow", ["lens"], [damage(5)])] });
/** With turn 1 as it is played: nobody swings on it. */
const game = { ...made, content: { ...made.content, tuning: shipped.content.tuning } };
const open = (kase: string, difficulty: "hard" | "regular", card = "one_lips"): GameState =>
  edit(start(game, { case: kase, deck: Array<string>(40).fill(card), difficulty }), (x) => { x.run.hp = x.run.maxHp = 500; });
const asks = (s: GameState, key: string): number => { const g = progressSteps(enc(s).progress).find((x) => x.key === key)!.def.goals.find((x) => x.goal === "symbols")!; return g.goal === "symbols" ? g.count : 0; };
const of = (s: GameState, enemy: string) => enc(s).enemies.find((e) => e.enemy === enemy)!;

describe("the man of a hard case of Act 3 on Hard", () => {
  const rows: readonly { kase: string; who: string; move: string; stop: "lips" | "boot"; done: (s: GameState) => number }[] = [
    { kase: "the_quiet_house", who: "matron_pruce", move: "locks_the_linen_room", stop: "boot", done: (s) => asks(s, "the_linen_room") - asks(open("the_quiet_house", "hard"), "the_linen_room") },
    { kase: "the_croupier", who: "valentine_orr", move: "stands_you_a_drink", stop: "lips", done: (s) => enc(s).player.drunk },
    { kase: "every_death_in_harrow", who: "penhallow", move: "finds_your_page", stop: "lips", done: (s) => progressSteps(enc(s).progress)[0]!.placed },
  ];
  for (const r of rows) it(`${r.kase}: ${r.move} on turn 1, no blow in it, and a card with ${r.stop} stops it`, () => {
    const s = open(r.kase, "hard", `one_${r.stop}`), him = of(s, r.who);
    expect([him.intent?.action, him.justIn]).toEqual([r.move, false]);
    const move = shipped.content.enemies[r.who as never] as (typeof shipped.content.enemies)[keyof typeof shipped.content.enemies];
    const does = move.pattern.actions.find((a) => a.id === r.move)!;
    expect(opsIn(does.hardEffect ?? does.effect).some((op) => op.op === "attack")).toBe(false);
    const after = end(game, s);
    expect(r.done(after)).toBeGreaterThan(0);
    expect(of(after, r.who).intent?.action).not.toBe(r.move);
    expect(r.done(end(game, act(game, s, { t: "answer", enemy: him.uid, card: enc(s).piles.hand[0]!.uid as CardUid }).state))).toBe(0);
  });

  it("two of them have two sides: the drink and the open book give you something, and take something of your next turn", () => {
    const energy = (kase: string) => enc(end(game, open(kase, "hard"))).player.energy;
    const three = enc(end(game, open("the_undertaker", "hard"))).player.energy;
    expect([energy("the_croupier"), energy("every_death_in_harrow")]).toEqual([three + 1, three - 1]);
  });

  it("begins with his own order on Regular, on turn 2", () => {
    for (const r of rows) expect([r.kase, of(open(r.kase, "regular"), r.who).justIn, of(open(r.kase, "regular"), r.who).intent?.action === r.move]).toEqual([r.kase, true, false]);
  });
});

describe("whoever comes into a case of Act 3 later, on Hard", () => {
  it("is called in Every Death in Harrow as the October books are found, the usher with his hush and the lamplighter with his lamp", () => {
    const found = (difficulty: "hard" | "regular"): GameState => { const s = edit(open("every_death_in_harrow", difficulty, "one_book"), (x) => { const st = progressSteps(enc(x).progress)[0]!; st.placed = asks(x, "the_october_ledgers") - 1; }); return end(game, s, [enc(s).piles.hand[0]!.uid]); };
    const [hard, regular] = [found("hard"), found("regular")];
    // Called as the turn ends, so the first of its two turns is that one.
    expect([enc(hard).enemies.map((e) => [e.enemy, e.intent?.action]).slice(2), enc(hard).player.statuses.shaken]).toEqual([[["lamplighter", "holds_the_lamp_on_you"], ["usher", "show_you_out"]], 1]);
    expect([enc(regular).enemies.length, enc(regular).player.statuses.shaken]).toEqual([2, 0]);
  });

  it("does something as he comes, and the sign of who comes says it the turn before", () => {
    // The Croupier's first usher: due on turn 3, and a turn sooner on Hard.
    const said = (s: GameState): string | null => { const v = observe(game, s).screen; return v.view === "encounter" ? v.scene.tell?.text ?? null : null; };
    const hard = open("the_croupier", "hard"), regular = end(game, open("the_croupier", "regular"));
    expect([said(hard), said(regular)]).toEqual(["1 Usher comes in; then gain 2 Shaken", "1 Usher comes in"]);
    expect([enc(end(game, hard)).player.statuses.shaken, enc(end(game, regular)).player.statuses.shaken]).toEqual([2, 0]);
  });

  it("is there to do it: before the League knows, the coal cellar's crawlers come with no usher, and nobody says hush", () => {
    const said = (flags: string[]): string | null => {
      let s = edit(start(game, { case: "rats_in_the_coal_cellar_act3", deck: Array<string>(40).fill("one_lips"), flags, difficulty: "hard" }), (x) => { x.run.hp = x.run.maxHp = 500; });
      s = end(game, s);
      const v = observe(game, s).screen;
      return v.view === "encounter" ? v.scene.tell?.text ?? null : null;
    };
    expect([said([]), said(["league_knows"])]).toEqual(["2 Pale Crawlers come in", "2 Pale Crawlers and 1 Usher come in; then gain 2 Shaken"]);
  });

  it("can come to make a move that is shown at the door and stopped before it bites: the lamp in The Midnight Reading", () => {
    const s = open("the_midnight_reading", "hard");
    const told = end(game, s);
    const v = observe(game, told).screen;
    const first = v.view === "encounter" ? v.scene.tell?.arrivals[0]?.first : undefined;
    expect([first?.action, first?.stop?.symbol]).toEqual(["holds_the_lamp_on_you", "boot"]);
    const lit = end(game, told);
    expect([enc(lit).player.statuses.exposed, of(lit, "lamplighter").intent?.action]).toEqual([0, "holds_the_lamp_on_you"]);
    // Shown on turn 3, made as it ends, and it bites on turn 4.
    expect(enc(end(game, lit)).player.statuses.exposed).toBe(2);
    expect(of(end(game, end(game, open("the_midnight_reading", "regular"))), "usher")).toBeDefined();
  });

  it("never comes with a blow", () => {
    const blows = Object.values(shipped.content.cases).filter((c) => c.act === 3).flatMap((c) => c.waves.flatMap((w) => w.enemies).flatMap((e) => opsIn(e.hardOnIn ?? []).filter((op) => op.op === "attack" || op.op === "damage").map(() => c.id)));
    expect(blows).toEqual([]);
  });
});

describe("whoever is up again with your next turn, on Hard (core `EnemyDef.getsUp.soon`)", () => {
  const upIn = (s: GameState): number | undefined => { const v = observe(game, s).screen; return v.view === "encounter" ? (v.down ?? []).map((d) => d.up - v.turn)[0] : undefined; };
  /** The fight with this one of it one blow from the floor, and these of it gone. */
  const felled = (kase: string, difficulty: "hard" | "regular", who: string, gone: string): GameState => {
    const s = edit(open(kase, difficulty), (x) => { enc(x).enemies.find((e) => e.enemy === who)!.hp = 1; enc(x).enemies = enc(x).enemies.filter((e) => e.enemy !== gone); });
    return act(game, setHand(edit(s, (x) => { x.run.deck[1 as never]!.card = "one_blow" as never; }), [1]), { t: "play", card: 1 as CardUid, target: of(s, who).uid }).state;
  };
  it("Amos Crale while one of his sons stands, and Matron Pruce once nobody is asleep in the ward", () => {
    expect((["hard", "regular"] as const).map((d) => [upIn(felled("the_undertaker", d, "amos_crale", "")), upIn(felled("the_undertaker", d, "amos_crale", "pallbearer"))])).toEqual([[1, 3], [3, 3]]);
    expect((["hard", "regular"] as const).map((d) => [upIn(felled("the_quiet_house", d, "matron_pruce", "")), upIn(felled("the_quiet_house", d, "matron_pruce", "ward_sleeper"))])).toEqual([[3, 1], [3, 3]]);
    const up = end(game, felled("the_quiet_house", "hard", "matron_pruce", "ward_sleeper"));
    expect([of(up, "matron_pruce") !== undefined, enc(up).turn]).toEqual([true, 2]);
  });
});

describe("The Bailiff's Movers on Hard", () => {
  it("each carry out the Habit you took up last, a card with a boot stops it, and it comes back when he is down", () => {
    const habit = shipped.content.cards; const two = Object.values(habit).filter((c) => c.type === "habit").slice(0, 2).map((c) => c.id);
    let s = edit(open("the_bailiff_calls", "hard"), (x) => { x.run.deck[1 as never]!.card = two[0]!; x.run.deck[2 as never]!.card = two[1]!; x.run.deck[3 as never]!.card = "one_boot" as never; x.run.deck[4 as never]!.card = "one_blow" as never; for (const k of ["draw", "hand", "discard"] as const) enc(x).piles[k as "draw"] = enc(x).piles[k as "draw"]?.filter((c) => ![1, 2].includes((c as { uid?: number }).uid ?? (c as number))) as never; enc(x).piles.habits = [1, 2] as never; });
    s = setHand(end(game, s), [3, 4]);
    const mover = of(s, "the_bailiffs_mover");
    expect(mover.intent?.action).toBe("carries_one_out");
    const took = end(game, s);
    expect([enc(took).piles.habits, enc(took).taken?.map((t) => [t.card, t.by])]).toEqual([[1], [[2, mover.uid]]]);
    expect(enc(end(game, act(game, s, { t: "answer", enemy: mover.uid, card: 3 as CardUid }).state)).piles.habits).toEqual([1, 2]);
    const back = act(game, setHand(edit(took, (x) => { of(x, "the_bailiffs_mover").hp = 1; }), [4]), { t: "play", card: 4 as CardUid, target: mover.uid }).state;
    expect([enc(back).taken ?? [], enc(back).piles.hand.map((h) => [h.uid, h.free])]).toEqual([[], [[2, true]]]);
  });
});
