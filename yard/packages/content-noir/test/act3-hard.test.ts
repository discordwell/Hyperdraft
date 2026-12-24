// What Act 3's people do on Hard before anybody is down: the man of a hard case is at
// something as you walk in (core `EnemySlot.hardAtIt`), and whoever comes in later does something as he comes (`EnemySlot.hardOnIn`).

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "@yard/core";
import { observe, opsIn, progressSteps } from "@yard/core";
import { noir as shipped } from "../src/index.ts";
import { damage } from "../src/dsl.ts";
import { act, attackCard, edit, enc, end, gameWith, setHand, start, sym } from "./verify/helpers.ts";

const made = gameWith({ cards: [sym("one_lips", "lips"), sym("one_boot", "boot"), sym("one_book", "book"), sym("one_key", "key"), attackCard("one_blow", ["lens"], [damage(5)]), attackCard("dear_blow", ["lens"], [damage(5)], 1)] });
/** With turn 1 as it is played: nobody swings on it. */
const game = { ...made, content: { ...made.content, tuning: shipped.content.tuning } };
const open = (kase: string, difficulty: "hard" | "regular", card = "one_lips"): GameState =>
  edit(start(game, { case: kase, deck: Array<string>(40).fill(card), difficulty }), (x) => { x.run.hp = x.run.maxHp = 500; });
const asks = (s: GameState, key: string): number => { const g = progressSteps(enc(s).progress).find((x) => x.key === key)!.def.goals.find((x) => x.goal === "symbols")!; return g.goal === "symbols" ? g.count : 0; };
/** What Amos Crale says he hits for. */
const shownHit = (s: GameState): number | undefined => { const v = observe(game, s).screen; const p = v.view === "encounter" ? v.enemies.find((e) => e.enemy === "amos_crale")?.intent?.parts[0] : undefined; return p?.part === "hit" ? p.perHit : undefined; };
/** Makes this card of the deck another. */
const print = (x: GameState, uid: number, card: string): void => { (x.run.deck as unknown as Record<number, { card: string }>)[uid]!.card = card; };
const of = (s: GameState, enemy: string) => enc(s).enemies.find((e) => e.enemy === enemy)!;

describe("the man of a hard case of Act 3 on Hard", () => {
  const rows: readonly { kase: string; who: string; move: string; stop: "lips" | "boot"; done: (s: GameState) => number }[] = [
    { kase: "the_quiet_house", who: "matron_pruce", move: "locks_the_linen_room", stop: "boot", done: (s) => asks(s, "the_linen_room") - asks(open("the_quiet_house", "hard"), "the_linen_room") },
    { kase: "the_croupier", who: "valentine_orr", move: "raises_the_stake", stop: "lips", done: (s) => (of(s, "valentine_orr").intent?.action === "comes_up_red_higher" ? 1 : 0) },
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

  it("two of them have two sides, and the sign says both: Orr gives you energy for a dearer red, the Recorder your page while the next of his callers comes in", () => {
    const sees = (x: GameState) => { const v = observe(game, x).screen; if (v.view !== "encounter") throw new Error("the fight is over"); return v; };
    const parts = (kase: string) => sees(open(kase, "hard")).enemies[0]!.intent?.parts.map((p) => p.part);
    expect([parts("the_croupier"), parts("every_death_in_harrow")]).toEqual([["energy", "mech"], ["fill", "call"]]);

    const table = open("the_croupier", "hard");
    const [let_, stopped] = [end(game, table), end(game, act(game, table, { t: "answer", enemy: of(table, "valentine_orr").uid, card: enc(table).piles.hand[0]!.uid as CardUid }).state)];
    const red = (x: GameState) => sees(x).enemies[0]!.intent!.parts.flatMap((p) => (p.part === "hit" ? [p.perHit] : []))[0]!;
    expect([sees(let_).energy - sees(stopped).energy, red(let_) - red(stopped)]).toEqual([2, 14]);
    // And the rule says what a red costs from then on.
    const line = (x: GameState) => (sees(x).mech?.["case"] as { says: { line: string } }).says.line;
    expect([line(let_), line(stopped)]).toEqual([expect.stringContaining("you pay 34, and 20 more"), expect.stringContaining("you pay 20, and 20 more")]);
    // His own black is no dearer, and the red after it is.
    const later = (x: GameState) => { const black = end(game, x); return [of(black, "valentine_orr").intent?.action, of(end(game, black), "valentine_orr").intent?.action]; };
    expect([later(let_), later(stopped)]).toEqual([["comes_up_black", "comes_up_red_higher"], ["comes_up_black", "comes_up_red"]]);

    // Regression (2026-12-24): the step whose filling stops his page never said so, for no pattern of his has that move.
    const books = (x: GameState) => sees(x).beats[0]!.steps[0]!.onFill;
    expect([books(open("every_death_in_harrow", "hard")), books(open("every_death_in_harrow", "regular"))]).toEqual(["When it fills, the County Recorder's Finds Your Page becomes Hesitate.", null]);

    const read = end(game, open("every_death_in_harrow", "hard"));
    expect(enc(read).enemies.map((e) => e.enemy)).toEqual(["penhallow", "lamplighter", "lamplighter"]);
    expect(progressSteps(enc(read).progress).map((x) => x.placed)).toEqual([3, 0, 0]);
  });

  it("the page never runs on into the step after it, and once you have found the books yourself there is nothing to read you", () => {
    const near = edit(open("every_death_in_harrow", "hard"), (x) => { progressSteps(enc(x).progress)[0]!.placed = asks(x, "the_october_ledgers") - 1; });
    expect(progressSteps(enc(end(game, near)).progress).map((x) => [x.filled, x.placed])).toEqual([[true, asks(near, "the_october_ledgers")], [false, 0], [false, 0]]);
    const found = end(game, edit(near, (x) => { print(x, enc(x).piles.hand[0]!.uid, "one_book"); }), [enc(near).piles.hand[0]!.uid]);
    expect(enc(found).enemies.map((e) => e.enemy)).toEqual(["penhallow", "lamplighter"]);
  });

  it("begins with his own order on Regular, on turn 2", () => {
    for (const r of rows) expect([r.kase, of(open(r.kase, "regular"), r.who).justIn, of(open(r.kase, "regular"), r.who).intent?.action === r.move]).toEqual([r.kase, true, false]);
  });
});

describe("whoever comes into a case of Act 3 later, on Hard", () => {
  it("comes one after another in Every Death in Harrow, the lamplighter with his lamp and a turn later the usher with his hush", () => {
    const callers = (difficulty: "hard" | "regular"): GameState[] => {
      let s = edit(open("every_death_in_harrow", difficulty), (x) => { enc(x).enemies.find((e) => e.enemy === "penhallow")!.intent = null; });
      const out: GameState[] = [];
      for (let n = 0; n < 8 && out.length < 2; n++) { const before = enc(s).enemies.length; s = end(game, s); if (enc(s).enemies.length > before) out.push(s); }
      return out;
    };
    const [hard, regular] = [callers("hard"), callers("regular")];
    const came = (s: GameState) => { const e = enc(s).enemies.find((x) => x.uid === Math.max(...enc(s).enemies.map((y) => y.uid)))!; return [e.enemy, e.intent?.action]; };
    expect(hard.map(came)).toEqual([["lamplighter", "holds_the_lamp_on_you"], ["usher", "show_you_out"]]);
    const turns = [hard, regular].map((two) => two.map((s) => enc(s).turn));
    expect(turns.every(([first, second]) => first! < second!)).toBe(true);
    expect([enc(hard[1]!).player.statuses.shaken > 0, enc(regular[1]!).player.statuses.shaken]).toEqual([true, 0]);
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

  it("can come to make a move that is shown at the door and stopped before it bites: the lamp in Every Death in Harrow", () => {
    const door = (x: GameState) => { const v = observe(game, x).screen; return v.view === "encounter" ? v.scene.tell?.arrivals[0]?.first : undefined; };
    // The Recorder says nothing on turn 1, so his callers come on their own turn.
    let told = edit(open("every_death_in_harrow", "hard"), (x) => { of(x, "penhallow").intent = null; });
    for (let n = 0; n < 8 && door(told) === undefined; n++) told = end(game, told);
    expect([door(told)?.action, door(told)?.stop?.symbol]).toEqual(["holds_the_lamp_on_you", "boot"]);
    const lit = end(game, told);
    expect([enc(lit).player.statuses.exposed, enc(lit).enemies.at(-1)?.intent?.action]).toEqual([0, "holds_the_lamp_on_you"]);
    // Shown on his first turn, made as it ends, and it bites on the next.
    expect(enc(end(game, lit)).player.statuses.exposed).toBe(2);
  });

  it("never comes with a blow", () => {
    const blows = Object.values(shipped.content.cases).filter((c) => c.act === 3).flatMap((c) => c.waves.flatMap((w) => w.enemies).flatMap((e) => opsIn(e.hardOnIn ?? []).filter((op) => op.op === "attack" || op.op === "damage").map(() => c.id)));
    expect(blows).toEqual([]);
  });
});

/** The fight with this one of it one blow from the floor, and these of it gone. */
const felled = (kase: string, difficulty: "hard" | "regular", who: string, gone: string): GameState => {
  const s = edit(open(kase, difficulty), (x) => { enc(x).enemies.find((e) => e.enemy === who)!.hp = 1; enc(x).enemies = enc(x).enemies.filter((e) => e.enemy !== gone); });
  // The last card of the hand: The Midnight Reading reads the first out, and nobody plays that.
  const card = enc(s).piles.hand.at(-1)!.uid;
  return act(game, setHand(edit(s, (x) => { print(x, card, "one_blow"); }), [card]), { t: "play", card, target: of(s, who).uid }).state;
};

describe("a room with nobody left who would hit you, on Hard (core `WaveDef.ifQuiet`)", () => {
  const seesComing = (s: GameState): string | null => { const v = observe(game, s).screen; return v.view === "encounter" ? v.scene.tell?.text ?? null : null; };
  it("is not left to you: in Every Death in Harrow, with the Recorder and his lamplighter down, the next one is told at once; on Regular he comes on his turn", () => {
    const [hard, regular] = (["hard", "regular"] as const).map((d) => felled("every_death_in_harrow", d, "penhallow", "lamplighter"));
    expect([seesComing(hard!), seesComing(regular!)]).toEqual(["1 Lamplighter comes in", null]);
    expect([of(end(game, hard!), "lamplighter") !== undefined, of(end(game, regular!), "lamplighter") !== undefined]).toEqual([true, false]);
  });

  it("brings one man and not all: in Every Death in Harrow the lamplighter alone, and the usher only once he is down too", () => {
    const s = felled("every_death_in_harrow", "hard", "penhallow", "lamplighter");
    expect([enc(s).enemies.length, seesComing(s)]).toEqual([0, "1 Lamplighter comes in"]);
    const next = end(game, s);
    expect([enc(next).enemies.map((e) => e.enemy), seesComing(next)]).toEqual([["lamplighter"], null]);
  });
});

describe("The Midnight Reading's second man (core `WaveDef.hardFromTheStart`)", () => {
  const CALLER = "lamplighter_for_the_name";
  it("is in the room as you walk in on Hard, swings from turn 2, and nobody comes in after him; on Regular he comes in as before", () => {
    const [hard, regular] = (["hard", "regular"] as const).map((d) => open("the_midnight_reading", d));
    expect([hard!, regular!].map((s) => [enc(s).enemies.map((e) => e.enemy), enc(s).waves.length])).toEqual([[["usher_at_the_station", "guy_merrill", CALLER], 0], [["usher_at_the_station", "guy_merrill"], 1]]);
    const next = end(game, hard!);
    expect([next.run.hp, of(next, CALLER).intent?.action]).toEqual([500, "comes_for_the_name"]);
  });

  it("stands beside an Usher who takes a second full hand, on Hard alone: half as much again as an Usher elsewhere", () => {
    const usher = (kase: string, d: "hard" | "regular") => enc(open(kase, d)).enemies.find((e) => e.enemy.startsWith("usher"))!.maxHp;
    const [hard, regular] = (["hard", "regular"] as const).map((d) => usher("the_midnight_reading", d) / usher("the_civic_improvement_ball", d));
    expect(hard).toBeCloseTo(1.5, 1);
    expect(regular).toBeCloseTo(1, 1);
  });

  it("is stopped by the lips the first step asks for: the card on the air is a symbol on the step or a turn without him", () => {
    const s = end(game, open("the_midnight_reading", "hard"));
    const read = enc(s).piles.hand[0]!.uid as CardUid;
    const placed = (x: GameState) => progressSteps(enc(x).progress)[0]!.placed;
    const step = end(game, s, [read]), stop = end(game, act(game, s, { t: "answer", enemy: of(s, CALLER).uid, card: read }).state);
    expect([placed(step) - placed(s), placed(stop) - placed(s)]).toEqual([1, 0]);
    expect(stop.run.hp - step.run.hp).toBe(33);
  });
});

describe("The Midnight Reading's steps on Hard (core `BeatDef.nextTurn`, `CaseDef.hardBeats`)", () => {
  const sees = (x: GameState) => { const v = observe(game, x).screen; if (v.view !== "encounter") throw new Error("the fight is over"); return v; };
  const track = (x: GameState) => sees(x).beats.map((b) => [b.state, b.steps[0]!.placed]);
  /** One symbol short of the open step, with one of its own on top of the hand and one of the step after it next. */
  const short = (x: GameState, own: string, after: string): GameState => edit(x, (y) => {
    const open = progressSteps(enc(y).progress).find((st) => !st.filled)!;
    open.placed = asks(y, open.key) - 1;
    [own, after].forEach((card, i) => print(y, enc(y).piles.hand[i]!.uid, card));
  });
  const spend = (x: GameState, n: number) => end(game, x, enc(x).piles.hand.slice(0, n).map((h) => h.uid));

  it("open a turn apart, the last of them there only on Hard: what is over as one is done is lost, so the case takes three turns at least", () => {
    const start = open("the_midnight_reading", "hard"), [six, four, three] = ["read_them_something_else", "cut_the_tower", "take_the_list"].map((k) => asks(start, k));
    expect([track(start), sees(start).beats.map((b) => b.nextTurn === true)]).toEqual([[["open", 0], ["locked", 0], ["locked", 0]], [false, true, true]]);
    const tower = spend(short(start, "one_book", "one_key"), 2);
    expect(track(tower)).toEqual([["done", six], ["open", 0], ["locked", 0]]);
    const list = spend(short(tower, "one_key", "one_lips"), 2);
    expect(track(list)).toEqual([["done", six], ["done", four], ["open", 0]]);
    expect(enc(list).turn).toBe(3);
    expect(three).toBeGreaterThan(1);
    expect(track(spend(list, 1)).at(-1)).toEqual(["open", 1]);
  });

  it("run on into each other on Regular, and the cut tower closes the case", () => {
    const tower = spend(short(open("the_midnight_reading", "regular"), "one_book", "one_key"), 2);
    expect(track(tower)).toEqual([["done", 5], ["open", 1]]);
    expect(spend(short(tower, "one_key", "one_lips"), 1).screen.screen).not.toBe("encounter");
  });
});

describe("whoever is up again with your next turn, on Hard (core `EnemyDef.getsUp.soon`)", () => {
  const upIn = (s: GameState): number | undefined => { const v = observe(game, s).screen; return v.view === "encounter" ? (v.down ?? []).map((d) => d.up - v.turn)[0] : undefined; };
  it("is Matron Pruce once nobody is asleep in the ward", () => {
    expect((["hard", "regular"] as const).map((d) => [upIn(felled("the_quiet_house", d, "matron_pruce", "")), upIn(felled("the_quiet_house", d, "matron_pruce", "ward_sleeper"))])).toEqual([[3, 1], [3, 3]]);
    const up = end(game, felled("the_quiet_house", "hard", "matron_pruce", "ward_sleeper"));
    expect([of(up, "matron_pruce") !== undefined, enc(up).turn]).toEqual([true, 2]);
  });

  describe("is Amos Crale while a Pallbearer stands", () => {
    const sign = (s: GameState) => { const v = observe(game, s).screen; return v.view === "encounter" ? v.enemies.find((e) => e.enemy === "amos_crale")?.traits?.find((t) => t.id === "gets_up") : undefined; };
    /** The turn he is on his feet again after a fall on this one, played on from there. */
    const stands = (s: GameState): number => { const from = enc(s).turn; let x = s; for (let n = 0; n < 6 && of(x, "amos_crale") === undefined; n++) x = end(game, x); return enc(x).turn - from; };
    const one = (difficulty: "hard" | "regular", gone: string): readonly [GameState, GameState] => {
      const s = edit(open("the_undertaker", difficulty), (x) => { print(x, 1, "one_blow"); enc(x).enemies.find((e) => e.enemy === "amos_crale")!.hp = 1; enc(x).enemies = enc(x).enemies.filter((e) => e.enemy !== gone); });
      return [s, act(game, setHand(s, [1]), { t: "play", card: 1 as CardUid, target: of(s, "amos_crale").uid }).state];
    };

    it("and what the sign on him said before, what it says over him as he lies there and when he stands are one number", () => {
      const [before, down] = one("hard", "");
      expect([sign(before)?.n, upIn(down), stands(down)]).toEqual([1, 1, 1]);
      // He shows his blow a whole turn of yours before it lands.
      const up = end(game, down);
      expect([of(up, "amos_crale").intent?.action, up.run.hp]).toEqual(["takes_your_measure", down.run.hp]);
    });

    it("and falling while they act, of what he bleeds, he is up with your next turn as the sign said", () => {
      const s = edit(open("the_undertaker", "hard"), (x) => { const him = of(x, "amos_crale"); him.hp = 1; him.statuses.bleeding = 5; });
      const next = end(game, s), him = of(next, "amos_crale");
      expect([sign(s)?.n, him.falls, enc(next).turn]).toEqual([1, 1, enc(s).turn + 1]);
      expect(him.hp).toBeGreaterThan(1);
    });

    it("and with the sons beaten first he lies there, though another comes in while they act: that one lifts him a turn later, if you let him stand", () => {
      const [before, down] = one("hard", "pallbearer");
      expect([sign(before)?.n, upIn(down)]).toEqual([3, 3]);
      const next = end(game, down);
      expect([of(next, "amos_crale"), of(next, "pallbearer") !== undefined, upIn(next)]).toEqual([undefined, true, 1]);
      const alone = edit(next, (x) => { enc(x).enemies = []; });
      expect([upIn(alone), stands(next)]).toEqual([2, 1]);
    });

    it("and on Regular he keeps his own time, whoever stands", () => {
      const [before, down] = one("regular", "");
      expect([sign(before)?.n, upIn(down), stands(down)]).toEqual([undefined, 3, 3]);
    });

    it("and the register read, they go home and he lies there", () => {
      const [, down] = one("hard", "");
      const near = setHand(edit(down, (x) => { print(x, 2, "one_book"); progressSteps(enc(x).progress).find((st) => st.key === "the_register")!.placed = asks(x, "the_register") - 1; }), [2]);
      const read = end(game, near, [2]);
      expect([of(read, "pallbearer"), of(read, "amos_crale"), upIn(read)]).toEqual([undefined, undefined, 2]);
      expect(stands(near) === 1 && stands(read) === 2).toBe(true);
    });
  });
});

describe("What Amos Crale hits for on Hard", () => {
  it("is more for each of the sons you beat, and no more for those the register sends home", () => {
    const s = end(game, open("the_undertaker", "hard", "one_book"));
    const beat = edit(s, (x) => { print(x, 1, "one_blow"); for (const e of enc(x).enemies) if (e.enemy === "pallbearer") e.hp = 1; });
    const son = of(beat, "pallbearer").uid;
    const one = act(game, setHand(beat, [1]), { t: "play", card: 1 as CardUid, target: son }).state;
    const alone = shownHit(s)!;
    expect(shownHit(one)).toBeGreaterThan(alone);
    const near = setHand(edit(s, (x) => { print(x, 2, "one_book"); progressSteps(enc(x).progress).find((st) => st.key === "the_register")!.placed = asks(x, "the_register") - 1; }), [2]);
    const read = end(game, near, [2]);
    expect([of(read, "pallbearer"), shownHit(read), near.run.hp - read.run.hp]).toEqual([undefined, alone, alone]);
  });
});

describe("The Undertaker's box on Hard", () => {
  const BOX = "the_one_thats_nailed_shut";
  /** Turn 1 with one dear card, a key and three plain cards, the whole deck in your hand. */
  const nailing = (): GameState => edit(start(game, { case: "the_undertaker", deck: ["one_boot", "one_key", "dear_blow", "one_book", "one_blow"], difficulty: "hard" }), (x) => { x.run.hp = x.run.maxHp = 500; });
  const uid = (s: GameState, card: string): CardUid => enc(s).piles.hand.find((h) => s.run.deck[h.uid]!.card === card)!.uid;
  const marked = (s: GameState): readonly number[] | undefined => { const v = observe(game, s).screen; return v.view === "encounter" ? (v.mech!["case"] as { now: { marked: { cards: number[] } | null } }).now.marked?.cards : undefined; };
  const goesIn = (s: GameState): number | undefined => { const v = observe(game, s).screen, p = v.view === "encounter" ? v.enemies.find((e) => e.enemy === "amos_crale")!.intent!.parts.find((x) => x.part === "mech") : undefined; return p?.part === "mech" ? p.n : undefined; };
  const inIt = (s: GameState): readonly number[] => (enc(s).taken ?? []).map((t) => t.card);

  it("gets the best card you begin turn 1 with, marked in your hand, as the turn ends, spent or not, and is nailed 2 more", () => {
    const s = nailing(), him = of(s, "amos_crale"), dear = uid(s, "dear_blow");
    expect([marked(s), goesIn(s)]).toEqual([[dear], 1]);
    for (const spent of [[], [dear]]) {
      const took = end(game, s, spent);
      expect([enc(took).taken?.map((t) => [t.card, t.by]), asks(took, BOX) - asks(s, BOX), marked(took)]).toEqual([[[dear, him.uid]], 2, undefined]);
    }
  });
  it("gets it at once where you play it, its work done", () => {
    const s = nailing(), him = of(s, "amos_crale"), dear = uid(s, "dear_blow");
    const played = act(game, s, { t: "play", card: dear, target: him.uid }).state;
    expect([him.hp - of(played, "amos_crale").hp, inIt(played), goesIn(played), marked(played)]).toEqual([5, [dear], 0, undefined]);
    const over = end(game, played);
    expect([inIt(over), asks(over, BOX) - asks(s, BOX)]).toEqual([[dear], 2]);
  });
  it("gets nothing once a card with a key is put on him, and the best card is yours to play", () => {
    const s = nailing(), him = of(s, "amos_crale"), dear = uid(s, "dear_blow");
    const answered = act(game, s, { t: "answer", enemy: him.uid, card: uid(s, "one_key") }).state;
    expect(marked(answered)).toBeUndefined();
    const over = end(game, act(game, answered, { t: "play", card: dear, target: him.uid }).state);
    expect([inIt(over), asks(over, BOX)]).toEqual([[], asks(s, BOX)]);
  });
  it("gives the card back free when it opens", () => {
    const s = nailing(), dear = uid(s, "dear_blow");
    const near = edit(end(game, s), (x) => { progressSteps(enc(x).progress).find((st) => st.key === BOX)!.placed = asks(x, BOX) - 1; });
    const opened = end(game, near, [uid(near, "one_key")]);
    expect([inIt(opened), enc(opened).piles.hand.find((h) => h.uid === dear)?.free]).toEqual([[], true]);
  });
  it("is two nails more on Regular", () => {
    const s = end(game, open("the_undertaker", "regular"));
    expect(enc(end(game, s)).taken ?? []).toEqual([]);
  });
});

describe("The Bailiff's Movers on Hard", () => {
  it("each carry out the Habit you took up last, a card with a boot stops it, and it comes back when he is down", () => {
    const habit = shipped.content.cards; const two = Object.values(habit).filter((c) => c.type === "habit").slice(0, 2).map((c) => c.id);
    let s = edit(open("the_bailiff_calls", "hard"), (x) => { print(x, 1, two[0]!); print(x, 2, two[1]!); print(x, 3, "one_boot"); print(x, 4, "one_blow"); const { piles } = enc(x), out = (uid: number): boolean => uid > 2; piles.hand = piles.hand.filter((h) => out(h.uid)); piles.window = piles.window.filter(out); piles.unseen = piles.unseen.filter(out); piles.habits = [1, 2] as CardUid[]; });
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
