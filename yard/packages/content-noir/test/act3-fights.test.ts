// Act 3's fights (docs/yard/four-dollars/fights.md): the act's own rule, people who get up again, as a player meets it.

import { describe, expect, it } from "vitest";
import type { CardDef, EventBlock, FlagId, Game, GameEvent, GameState, RelicDef, RelicId } from "@yard/core";
import { buildExampleState, cardId, caseId, endTurnPlan, legalAction, legalActions, observe, relicId, step } from "@yard/core";
import { LEAGUE_KNOWS, PAY_BOOK, STRAND_DOWN, TENANTS_OUT } from "../src/act3/flags.ts";
import { LT_STRAND, MRS_SABO } from "../src/favors.ts";
import { noir } from "../src/index.ts";

const face = (amount: number, target: "allEnemies" | "chosen") => ({ cost: 0, keywords: [], effect: [{ op: "damage", amount, times: 1, target: { sel: target } }] });
const card = (id: string, symbols: string[], f: ReturnType<typeof face>) => ({ id: cardId(id), name: id, rarity: "common", archetype: "neutral", type: "attack", symbols, base: f, upgraded: f }) as unknown as CardDef;
const SWEEP = card("test_sweep", ["key", "lens"], face(900, "allEnemies"));
/** Puts one man down; pitched, a word or a line in a book. */
const PUNCH = card("test_punch", ["lips", "book"], face(60, "chosen"));
/** The same blow, and it works both of the Other Mr. Sloane's first steps. */
const KNOWS = card("test_knows", ["lips", "key"], face(900, "allEnemies"));
/** Costs two, hits for nine, and covers you for five. */
const HEAVY = card("test_heavy", ["boot"], { cost: 2, keywords: [], effect: [{ op: "damage", amount: 9, times: 1, target: { sel: "chosen" } }, { op: "block", amount: 5 }] } as unknown as ReturnType<typeof face>);
/** A lens and a key, and it costs two. */
const LOOKS = card("test_looks", ["lens", "key"], { cost: 2, keywords: [], effect: [{ op: "damage", amount: 9, times: 1, target: { sel: "chosen" } }, { op: "block", amount: 5 }] } as unknown as ReturnType<typeof face>);
/** Neither hits nor covers. */
const NOTHING = card("test_nothing", ["book"], { cost: 0, keywords: [], effect: [{ op: "gainGrit", n: 1 }] } as unknown as ReturnType<typeof face>);
/** Hits for nine, covers you for five, and costs nothing. */
const BOTH = card("test_both", ["lips"], { cost: 0, keywords: [], effect: [{ op: "damage", amount: 9, times: 1, target: { sel: "chosen" } }, { op: "block", amount: 5 }] } as unknown as ReturnType<typeof face>);
/** Hits for nine and covers for the damage it dealt. */
const COUNTS = card("test_counts", ["lips"], { cost: 0, keywords: [], effect: [{ op: "damage", amount: 9, times: 1, target: { sel: "chosen" } }, { op: "block", amount: { base: 0, per: 1, of: { count: "dealt" } } }] } as unknown as ReturnType<typeof face>);
/** Hits three times for three; and for nine, and two more for each Grit of yours. */
const FLURRY = card("test_flurry", ["lips"], { cost: 0, keywords: [], effect: [{ op: "damage", amount: 3, times: 3, target: { sel: "chosen" } }] } as unknown as ReturnType<typeof face>);
const GRITS = card("test_grits", ["lips"], { cost: 0, keywords: [], effect: [{ op: "damage", amount: { base: 9, per: 2, of: { count: "statusStacks", status: "grit", target: { sel: "player" } } }, times: 1, target: { sel: "chosen" } }] } as unknown as ReturnType<typeof face>);
/** Makes him Hesitate; and turns him on his own. */
const HOLDS = card("test_holds", ["lips"], { cost: 0, keywords: [], effect: [{ op: "changeIntent", target: { sel: "chosen" }, to: "hesitate" }] } as unknown as ReturnType<typeof face>);
const FRIEND = card("test_friend", ["lips"], { cost: 0, keywords: [], effect: [{ op: "turnAround", target: { sel: "chosen" } }] } as unknown as ReturnType<typeof face>);
/** Shows you the next two cards. */
const SCRIES = card("test_scries", ["lips"], { cost: 0, keywords: [], effect: [{ op: "scry", n: 2 }] } as unknown as ReturnType<typeof face>);
/** The best card there is here, though it costs nothing: it draws one. */
const PRIZE = { ...card("test_prize", ["key"], { cost: 0, keywords: [], effect: [{ op: "draw", n: 1 }] } as unknown as ReturnType<typeof face>), rarity: "rare" } as CardDef;
/** Eight Block as the case opens. */
const AWNING: RelicDef = { id: relicId("test_awning"), name: "test_awning", rarity: "common", passives: { triggers: [{ on: "encounterStart", when: null, effect: [{ op: "block", amount: 8 }] }], statics: [] } };
const game: Game = { ...noir, content: { ...noir.content, relics: { ...noir.content.relics, [AWNING.id]: AWNING }, cards: { ...noir.content.cards, [SWEEP.id]: SWEEP, [KNOWS.id]: KNOWS, [PUNCH.id]: PUNCH, [HEAVY.id]: HEAVY, [LOOKS.id]: LOOKS, [NOTHING.id]: NOTHING, [BOTH.id]: BOTH, [COUNTS.id]: COUNTS, [FLURRY.id]: FLURRY, [GRITS.id]: GRITS, [HOLDS.id]: HOLDS, [FRIEND.id]: FRIEND, [SCRIES.id]: SCRIES, [PRIZE.id]: PRIZE } } };

const start = (id: string, deck: CardDef = SWEEP, flags: readonly FlagId[] = [], hp = 900, relics: readonly RelicId[] = [], difficulty: "regular" | "hard" = "regular", length = 20): GameState =>
  buildExampleState(game, { case: caseId(id), difficulty, act: 3, hp, gold: 0, deck: Array.from({ length }, (_, i) => ({ label: `c${i}`, card: deck.id, upgraded: false })), relics: [...relics], flags, shuffles: [], picks: [], enemies: {} });
const act = (s: GameState, key: string): GameState => {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(key);
  return r.state;
};
const punch = (s: GameState, uid: number): GameState => act(s, `play:${seen(s).hand[0]!.uid}:e${uid}`);
/** The turn ended with so many of the hand pitched. */
const pitch = (s: GameState, n: number): GameState => act(s, `endTurn:${seen(s).hand.slice(0, n).map((c) => c.uid).sort((a, b) => a - b).join(",")}`);
const sweep = (s: GameState): GameState => act(s, `play:${seen(s).hand[0]!.uid}`);
const seen = (s: GameState) => {
  const v = observe(game, s).screen;
  if (v.view !== "encounter") throw new Error("the fight is over");
  return v;
};

describe("people who get up again", () => {
  it("lie still for your next two turns, then stand at their old places with half their health, and swing at the end of that turn", () => {
    let s = sweep(start("two_drunks_swinging_act3"));
    const before = seen(s);
    expect(before.enemies).toEqual([]);
    expect(before.down?.map((d) => [d.name, d.up, d.hp])).toEqual([["Usher", 4, 23], ["Usher", 4, 23]]);
    for (let t = 2; t <= 3; t++) {
      s = act(s, "endTurn:");
      expect(seen(s).turn).toBe(t);
      expect(seen(s).enemies.filter((e) => e.name === "Usher")).toEqual([]);
    }
    const hp = s.run.hp;
    s = act(s, "endTurn:");
    const ushers = seen(s).enemies.filter((e) => e.name === "Usher");
    expect(ushers.map((e) => [e.uid, e.hp])).toEqual(before.down!.map((d) => [d.uid, 23]));
    expect(ushers.every((e) => e.intent !== null)).toBe(true);
    expect(seen(s).down).toBeUndefined();
    expect(hp).toBeGreaterThan(0);
  });

  it("an ordinary case closes the moment everybody is down at once with nobody left to come", () => {
    let s = start("two_drunks_swinging_act3");
    // Every room he meets goes down in a card; the case still waits for the last people to have come.
    let turns = 0;
    while (s.screen.screen === "encounter") {
      turns = seen(s).turn;
      s = seen(s).enemies.length > 0 ? sweep(s) : act(s, "endTurn:");
    }
    expect(turns).toBe(5);
    expect(s.run.lastEncounter).toMatchObject({ result: "victory", way: "passed" });
  });

  it("an elite beaten with steps still open gets up; once the steps are filled he stays down where he lies, and the case is done", () => {
    let s = sweep(start("every_death_in_harrow"));
    expect(s.screen.screen).toBe("encounter");
    expect(seen(s).down?.map((d) => d.name)).toContain("The County Recorder");
    if (s.screen.screen !== "encounter") throw new Error("over");
    // One symbol short on every step but his, as spends would leave them.
    s = structuredClone(s);
    if (s.screen.screen !== "encounter") throw new Error("over");
    const [ledgers, signature] = s.screen.enc.progress.beats.flatMap((b) => b.steps);
    ledgers!.filled = true;
    signature!.placed = 4;
    s = act(s, `endTurn:${seen(s).hand[0]!.uid}`);
    expect(s.run.lastEncounter).toMatchObject({ result: "victory", way: "cracked" });
  });
});

describe("the Wrong Husband", () => {
  it("feels on both what lands on one, and two put down leave a widow, the wrong one to beat all the same, and no pay", () => {
    let s = punch(start("the_wrong_husband", PUNCH), 1);
    expect(seen(s).enemies.map((e) => e.hp)).toEqual([40, 40]);
    s = punch(s, 2);
    expect(seen(s).enemies.map((e) => e.name)).toEqual(["The Wrong One"]);
    s = punch(punch(pitch(s, 0), 3), 3);
    expect(s.run.lastEncounter).toMatchObject({ result: "victory", way: "passed" });
    expect(s.run.gold).toBe(0);
    expect(s.run.favors ?? []).toEqual([]);
  });

  it("stands up alone once he is found out, and beaten then, pays, and Mrs. Sabo owes you one", () => {
    let s = start("the_wrong_husband", PUNCH);
    while (seen(s).enemies.length > 1) s = pitch(s, 2);
    expect(seen(s).enemies.map((e) => e.name)).toEqual(["The Wrong One"]);
    s = punch(punch(s, 3), 3);
    expect(s.run.lastEncounter).toMatchObject({ way: "cracked" });
    expect(s.run.gold).toBeGreaterThanOrEqual(20);
    s = act(s, "skipCard");
    expect(s.run.favors).toEqual([MRS_SABO]);
  });
});

describe("Strand at My Door", () => {
  it("costs nothing on a turn you tell him something and hit nobody; the second turn you do not, you wake a day later in the cell", () => {
    expect(seen(pitch(pitch(start("strand_at_my_door", PUNCH), 1), 1)).spendLimit).toBe(2);
    let s = pitch(start("strand_at_my_door", PUNCH, [], 70), 1);
    s = pitch(punch(s, 1), 1);
    expect(seen(s).spendLimit).toBe(1);
    const { day, hp } = s.run;
    s = act(s, "endTurn:");
    expect(s.run.lastEncounter).toMatchObject({ result: "victory", way: "unpaid" });
    // The two guests on the stairs swing before he takes you in, and the case's own day goes too.
    expect(s.run.hp).toBe(hp - 2 * 12 + 20);
    expect(s.run.day).toBe(day + 2);
  });

  it("pays a favor when he turns round, and a policeman in every ordinary case when he is put down", () => {
    let told = start("strand_at_my_door", PUNCH);
    while (told.screen.screen === "encounter") told = pitch(told, 2);
    expect(told.run.favors).toEqual([LT_STRAND]);
    let down = start("strand_at_my_door", PUNCH);
    while (down.screen.screen === "encounter") down = punch(down, 1);
    expect(down.run.favors ?? []).toEqual([]);
    expect(down.run.flags).toContain(STRAND_DOWN);
    expect(seen(start("stop_press")).enemies.length + 1).toBe(seen(start("stop_press", SWEEP, [STRAND_DOWN])).enemies.length);
  });
});

describe("the Undertaker", () => {
  it("hits on Hard for what his line says on Hard", () => {
    const hits = (["regular", "hard"] as const).map((difficulty) => {
      // He is nailing the box as you walk in, and hits from the second turn on.
      const v = seen(act(start("the_undertaker", PUNCH, [], 900, [], difficulty), "endTurn:"));
      const said = Number(/He hits for (\d+),/.exec((v.mech!["case"] as { says: { line: string } }).says.line)![1]);
      expect(v.enemies.find((e) => e.name === "Amos Crale")!.intent!.parts[0]).toMatchObject({ part: "hit", perHit: said });
      return said;
    });
    expect(hits[1]).toBeGreaterThan(hits[0]!);
  });

  it("hits harder for every man beaten in the room", () => {
    const crale = (s: GameState) => seen(s).enemies.find((e) => e.name === "Amos Crale")!.intent!.parts[0];
    let s = act(start("the_undertaker", PUNCH), "endTurn:");
    expect(crale(s)).toMatchObject({ part: "hit", perHit: 10 });
    s = punch(s, 2);
    expect(crale(s)).toMatchObject({ perHit: 16 });
    s = punch(s, 3);
    expect(crale(s)).toMatchObject({ perHit: 22 });
  });
});

describe("Stop the Presses", () => {
  const asks = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.progress.beats.flatMap((b) => b.steps.map((x) => (x.def.goals[0] as { count: number }).count)) : []);
  const says = (s: GameState) => (seen(s).mech!["case"] as { says: { short: string } }).says.short;

  it("prints what you did: hit one of them, and a man who read it comes in; hit nobody, and the step that is open asks 1 more", () => {
    const s = start("stop_press", PUNCH);
    const [here, asked] = [seen(s).enemies.length, asks(s)];
    expect(says(s)).toBe("NOTHING TO SEE: asks 1 more");
    const quiet = act(s, "endTurn:");
    expect([seen(quiet).enemies.length, asks(quiet)]).toEqual([here, [asked[0]! + 1, ...asked.slice(1)]]);
    const hit = act(s, legalActions(game, s).find((l) => l.action.t === "play" && l.action.target === seen(s).enemies[0]!.uid)!.key);
    expect(says(hit)).toBe("SLOANE RUNS WILD: 1 more man");
    const loud = act(hit, "endTurn:");
    expect([seen(loud).enemies.length + (seen(loud).down?.length ?? 0), asks(loud)]).toEqual([here + 1, asked]);
  });

  it("prints nothing more once the foreman is asked", () => {
    let s = start("stop_press");
    const enc = (s.screen as { enc: { progress: { beats: { steps: { filled: boolean }[] }[] } } }).enc;
    enc.progress.beats[0]!.steps[0]!.filled = true;
    enc.progress.beats[1]!.steps[0]!.filled = true;
    const asked = asks(s);
    expect(says(s)).toBe("The foreman stopped the paper");
    s = act(s, "endTurn:");
    expect(asks(s)).toEqual(asked);
  });
});

describe("Forty Men at the Pay Window", () => {
  /** The first cards of the hand that still show a symbol: where three of them stand, two of five. */
  const dry = (s: GameState) => seen(s).hand.filter((c) => c.symbols.length > 0).map((c) => c.uid);
  const pay = (s: GameState, n: number) => act(s, `endTurn:${dry(s).slice(0, n).sort((a, b) => a - b).join(",")}`);

  it("as you draw, each man on his feet takes the symbols off a card for the turn; one on the floor touches none", () => {
    const s = start("forty_men_at_the_pay_window", PUNCH);
    expect([seen(s).hand.length, dry(s).length]).toEqual([5, 2]);
    expect((seen(s).mech!["case"] as { now: { marked: { cards: number[] } } }).now.marked.cards).toHaveLength(3);
    const two = act(punch(punch(s, 1), 2), "endTurn:");
    expect(dry(two).length).toBe(seen(two).hand.length - 1);
  });

  it("pays a man off for two symbols, or for one while he is down, and the next in line steps up", () => {
    let s = pay(start("forty_men_at_the_pay_window"), 1);
    expect(seen(s).enemies.map((e) => e.uid)).toEqual([1, 2, 3]);
    s = pay(s, 1);
    expect(seen(s).enemies.map((e) => e.uid)).toEqual([2, 3, 4]);
    s = pay(punch(start("forty_men_at_the_pay_window", PUNCH), 2), 1);
    expect(seen(s).enemies.map((e) => e.uid)).toEqual([1, 3, 4]);
    expect(seen(s).down).toBeUndefined();
  });

  it("takes money for a symbol once a turn: it pays the man on his back", () => {
    const sale = (x: GameState) => legalActions(game, x).filter((l) => l.key.includes("buy:")).map((l) => l.key);
    let s = start("forty_men_at_the_pay_window", PUNCH);
    s.run.gold = 50;
    s = punch(s, 2);
    s = act(s, sale(s)[0]!);
    expect([seen(s).enemies.map((e) => e.uid), s.run.gold, sale(s)]).toEqual([[1, 3, 4], 35, []]);
    expect(sale(act(s, "endTurn:"))).toHaveLength(1);
  });

  it("gives the pay book and a lamp for six men paid, and nothing for six men down", () => {
    let s = start("forty_men_at_the_pay_window");
    while (s.screen.screen === "encounter") s = pay(s, 2);
    expect(s.run.flags).toContain(PAY_BOOK);
    expect(s.run.kit?.map((p) => p.kind)).toEqual(["candle"]);
    s = start("forty_men_at_the_pay_window");
    while (s.screen.screen === "encounter") s = seen(s).enemies.length > 0 ? sweep(s) : act(s, "endTurn:");
    expect(s.run.lastEncounter).toMatchObject({ way: "passed" });
    expect(s.run.gold).toBe(0);
  });
});

describe("Pruitt Against the Ashworth Trust", () => {
  const COURT = "pruitt_against_the_ashworth_trust";
  const windows = (s: GameState) => seen(s).windows;
  const mends = (s: GameState) => seen(s).scene.intent!.parts;

  it("he gets back 10 for each lit window, and a witness puts out the one over their place in the row", () => {
    // One blow of 60 a turn, and Rosa sworn with the lips of three cards.
    let s = start(COURT, PUNCH);
    expect(windows(s)).toEqual([true, true, true, true, true]);
    s = punch(s, 1);
    expect(mends(s)).toEqual([{ part: "mend", amount: 50, who: "ashworth_in_court", name: "Corwin Ashworth" }]);
    for (let t = 0; t < 2 && windows(s)!.every(Boolean); t++) s = pitch(s, 2);
    const lit = windows(s)!.filter(Boolean).length;
    expect(lit).toBeLessThan(5);
    s = punch(s, 1);
    expect(mends(s)[0]).toMatchObject({ amount: lit * 10 });
  });

  it("he stands again however often he is beaten, until everybody who will speak has", () => {
    let s = start(COURT, SWEEP);
    s = sweep(s);
    expect(seen(s).down!.map((d) => [d.name, d.up])).toEqual([["Corwin Ashworth", 4]]);
    for (let t = 2; t <= 4; t++) s = act(s, "endTurn:");
    expect(seen(s).enemies.map((e) => e.name)).toContain("Corwin Ashworth");
  });
});

describe("The Midnight Incline", () => {
  const TOP = "the_midnight_incline";
  const wall = (s: GameState) => seen(s).beats[0]!.steps.map((x) => [x.name, x.life!.lost ? "lost" : x.filled ? "home" : (x.life!.left ?? "waits")]);
  const him = (s: GameState) => seen(s).enemies.find((e) => e.enemy === "ashworth_at_the_top");
  const at = (s: GameState) => him(s)!.uid;
  /** What one sleeper is worth to him, as the fight says it. */
  const each = (s: GameState) => seen(s).beats[0]!.steps[0]!.life!.each;
  const flags = (s: GameState) => s.run.flags.filter((f) => f.endsWith("_walked_down"));

  it("what he is dealt comes out of the sleepers one after another, and each gets up as his", () => {
    let s = start(TOP, PUNCH);
    const [life, all] = [each(s), him(s)!.hp];
    expect(all).toBeGreaterThan(5 * life);
    expect(wall(s)).toEqual([["Nell Pacek", life], ["Doc Hennessy", "waits"], ["Rosa Quill", "waits"], ["Old Tuesday", "waits"], ["Ida Pruitt", "waits"]]);
    for (let t = 0; t < 3 && wall(s)[0]![1] !== "lost"; t++) s = punch(s, at(s));
    const dealt = all - him(s)!.hp;
    expect(wall(s).slice(0, 2)).toEqual([["Nell Pacek", "lost"], ["Doc Hennessy", 2 * life - dealt]]);
    expect(him(s)!.maxHp).toBe(all - life);
    expect(seen(s).enemies.map((e) => e.name)).toContain("Nell Pacek");
    expect(seen(s).stage.people.map((p) => p.name)).not.toContain("Nell Pacek");
    expect(flags(s)).toEqual([]);
  });

  it("a name said in time takes that one's health off him and brings nobody up", () => {
    let s = start(TOP, PUNCH);
    const [life, all] = [each(s), him(s)!.hp];
    for (let t = 0; t < 2 && flags(s).length === 0; t++) s = pitch(s, 2);
    expect(flags(s).length).toBeGreaterThan(0);
    expect(him(s)!.hp).toBe(all - life * flags(s).length);
    expect(him(s)!.hp).toBe(him(s)!.maxHp);
    expect(wall(s).map((x) => x[1])).not.toContain("lost");
  });

  it("one blow can cost all five, and he is beaten with them", () => {
    const s = sweep(start(TOP, SWEEP));
    expect(s.screen.screen).not.toBe("encounter");
    expect(s.run.lastEncounter).toMatchObject({ result: "victory" });
    expect(flags(s)).toEqual([]);
  });
});

describe("Act 3's elites", () => {
  const foe = (s: GameState, name: string) => seen(s).enemies.filter((e) => e.name === name);
  const end = (s: GameState) => act(s, "endTurn:");

  it("the Quiet House: three cards wake nobody, the fourth wakes one, who swings once and lies down again", () => {
    let s = start("the_quiet_house", NOTHING);
    const up = () => foe(s, "Sleeper").filter((e) => e.traits?.some((t) => t.id === "asleep") !== true).length;
    for (let i = 0; i < 3; i++) s = sweep(s);
    expect(up()).toBe(0);
    s = sweep(s);
    expect(up()).toBe(1);
    const hp = s.run.hp;
    s = end(s);
    expect(s.run.hp).toBeLessThan(hp);
    expect(up()).toBe(0);
  });

  it("the Quiet House: a blow that lands on a sleeper wakes him", () => {
    const TAP = card("test_tap", ["boot"], { ...face(5, "chosen") });
    (game.content.cards as Record<string, CardDef>)[TAP.id] = TAP;
    let s = start("the_quiet_house", TAP);
    const [first, second] = foe(s, "Sleeper");
    s = punch(s, first!.uid);
    const asleep = (uid: number) => seen(s).enemies.find((e) => e.uid === uid)!.traits?.some((t) => t.id === "asleep") === true;
    expect([asleep(first!.uid), asleep(second!.uid)]).toEqual([false, true]);
  });

  // A bleeding sleeper woke as the enemy turn began and swung with nothing over his head to say so.
  it("the Quiet House: bleeding wakes nobody", () => {
    const CUT = card("test_cut", ["boot"], { cost: 0, keywords: [], effect: [{ op: "applyStatus", status: "bleeding", stacks: 3, target: { sel: "allEnemies" } }] } as unknown as ReturnType<typeof face>);
    (game.content.cards as Record<string, CardDef>)[CUT.id] = CUT;
    // Just in, nobody bleeds on turn 1.
    let s = end(start("the_quiet_house", CUT));
    const due = seen(s).incoming.afterBlock;
    s = sweep(s);
    const hp = foe(s, "Sleeper")[0]!.hp;
    const mine = s.run.hp;
    s = end(s);
    expect(foe(s, "Sleeper")[0]!.hp).toBeLessThan(hp);
    expect(mine - s.run.hp).toBe(due);
  });

  it("the Croupier: on red your next card's cost hits you, on black it is energy next turn", () => {
    let s = end(start("the_croupier", HEAVY));
    expect(seen(s).window.map((c) => c.name)).toEqual(["test_heavy"]);
    const hp = s.run.hp;
    s = end(s);
    expect(hp - s.run.hp).toBe(2 * 18);
    const usual = seen(s).energy;
    s = end(s);
    expect(seen(s).energy).toBe(usual + 2);
  });

  it("the Croupier: his wheel looked into makes a black of the red that is due, and then it asks to be looked into again; the rule's sign says the color he shows", () => {
    const shows = (x: GameState) => {
      const v = seen(x), says = (v.mech!["case"] as { says: { short: string; sign: { pic: string } } }).says;
      return [foe(x, "Valentine Orr")[0]!.intent!.action, v.optional!.filled, says.sign.pic, says.short.split(":")[0]!.split(" ")[0]];
    };
    const s = start("the_croupier", LOOKS);
    const black = pitch(s, 2), red = end(s);
    expect([shows(red), shows(black)]).toEqual([["comes_up_red", false, "fist", "Red"], ["black_for_red", true, "energy", "Black"]]);
    expect([red.run.hp - end(red).run.hp, black.run.hp - end(black).run.hp]).toEqual([2 * 18, 0]);
    // It has paid, his own black is next, and the red after it is a red again.
    const paid = end(black);
    expect([seen(paid).energy - seen(black).energy, shows(paid), shows(end(paid))]).toEqual([2, ["comes_up_black", false, "energy", "Black"], ["comes_up_red", false, "fist", "Red"]]);
    // It asks the same again: its own number on Hard, and no more words than the one that counts.
    const asks = (x: GameState) => seen(x).optional!.goals;
    expect([asks(paid), asks(start("the_croupier", LOOKS, [], 900, [], "hard"))]).toEqual([3, 4].map((count) => [{ goal: "symbols", accepts: ["lens", "key"], count }]));
  });

  describe("the Other Mr. Sloane", () => {
    const CASE = "the_other_mr_sloane";
    const him = (x: GameState) => foe(x, "The Other Mr. Sloane")[0]!;
    const lost = (s: GameState) => endTurnPlan(game, s, "")!.lost;
    /** Your turn 2, the first he acts at the end of. */
    const second = (deck: CardDef, difficulty: "regular" | "hard" = "regular", relics: readonly RelicId[] = []) => end(start(CASE, deck, [], 900, relics, difficulty, 30));
    /** The signature is one symbol short. */
    const nearly = (s: GameState): GameState => {
      const x = structuredClone(s);
      if (x.screen.screen !== "encounter") throw new Error("over");
      const signed = x.screen.enc.progress.beats[0]!.steps[0]!;
      signed.placed = signed.def.goals[0]!.goal === "symbols" ? signed.def.goals[0]!.count - 1 : 0;
      return x;
    };

    it("does nothing on turn 1; from turn 2 on he plays your next two cards every turn, three on Hard, and throws one that neither hits nor covers", () => {
      for (const [difficulty, cards, thrown] of [["regular", 2, 5], ["hard", 3, 10]] as const) {
        const first = start(CASE, HEAVY, [], 900, [], difficulty, 30);
        expect([seen(first).faceUp, end(first).run.hp]).toEqual([0, 900]);
        let s = end(first);
        for (let turn = 2; turn <= 4; turn++) {
          const next = end(s);
          expect([seen(s).faceUp, s.run.hp - next.run.hp, him(next).block]).toEqual([cards, cards * 9, cards * 5]);
          s = next;
        }
        const none = second(NOTHING, difficulty);
        expect(none.run.hp - end(none).run.hp).toBe(cards * thrown);
      }
    });

    it("has your Block until it's settled who signed: it covers him and nothing of it you, and what is left of it then comes back before he acts", () => {
      const s = second(BOTH);
      const played = act(s, `play:${seen(s).hand[0]!.uid}:e${him(s).uid}`);
      expect([seen(played).block, him(played).block, lost(played)]).toEqual([0, 5, 2 * 9]);
      expect(played.run.hp - end(played).run.hp).toBe(2 * 9);
      const near = nearly(played), key = `${seen(near).hand[0]!.uid}`;
      expect(endTurnPlan(game, near, key)!.lost).toBe(2 * 9 - 5);
      const settled = act(near, `endTurn:${key}`);
      expect([near.run.hp - settled.run.hp, him(settled).block]).toEqual([2 * 9 - 5, 2 * 5]);
      // And from then on it is yours, and he has what your cards give him in his own hands.
      const mine = act(settled, `play:${seen(settled).hand[0]!.uid}:e${him(settled).uid}`);
      expect([seen(mine).block, him(mine).block]).toEqual([5, 2 * 5 - 9]);
    });

    // Regression (somebody new to him, 2026-12-24): his step said "Defeat him, or 13 of any symbol: whichever comes first", and
    // beaten on turn 3 he lay there and the fight went on.
    it("beaten before the first two steps are done he gets up again, and his own step says so until they are", () => {
      const his = (x: GameState) => seen(x).beats[1]!.steps[0]!.onFill;
      const until = "The Other Mr. Sloane gets up again until every other step is done.";
      let s = start(CASE, KNOWS, [], 9000);
      expect(his(s)).toContain(until);
      expect(seen(sweep(s)).down).toHaveLength(1);
      while (!seen(s).beats[0]!.steps.every((x) => x.filled)) s = pitch(s, 2);
      expect(his(s) ?? "").not.toContain(until);
      expect(observe(game, sweep(s)).screen.view).not.toBe("encounter");
    });

    it("gives back what you gave him this turn, and keeps what is his own", () => {
      let s = end(second(BOTH));
      expect(him(s).block).toBe(10);
      s = act(s, `play:${seen(s).hand[0]!.uid}:e${him(s).uid}`);
      expect(him(s).block).toBe(10 - 9 + 5);
      const near = nearly(s);
      const l = legalAction(game, near, `endTurn:${seen(near).hand[0]!.uid}`)!, r = step(game, near, l.action);
      if (!r.ok) throw new Error("not played");
      const flat = (xs: readonly (EventBlock | GameEvent)[]): readonly GameEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
      const over = flat(r.events).flatMap((e) => (e.e === "block" && (e.from ?? e.to) !== undefined ? [[e.unit.unit, e.delta, e.after]] : []));
      expect(over).toEqual([["enemy", -5, 1], ["player", 5, 5]]);
    });

    // Regression (the players, 2026-12-24): he hit with your Grit in every hit of your cards, so that one turn of his took
    // 46 of 61 health.
    it("has your cards and not your Grit: they hit for what is printed on them, one that counts your Grit too", () => {
      for (const c of [BOTH, FLURRY, GRITS]) {
        const bare = second(c), angry = structuredClone(bare);
        if (angry.screen.screen !== "encounter") throw new Error("over");
        angry.screen.enc.player.statuses.grit = 5;
        expect([lost(bare), lost(angry)]).toEqual([2 * 9, 2 * 9]);
        expect(angry.run.hp - end(angry).run.hp).toBe(2 * 9);
      }
    });

    // Regression (seen on the page, 2026-12-24): Gumshoe+ before him says "Gain Block equal to the damage dealt", and he
    // had none of it: what counted was the damage of your own last card.
    it("has the Block of a card that counts the damage it dealt by the damage he deals with it", () => {
      const s = second(COUNTS);
      expect(endTurnPlan(game, s, "")!.actors.flatMap((a) => (a.intent?.parts ?? []).flatMap((p) => (p.part === "block" ? [p.amount] : [])))).toEqual([9, 9]);
      expect(him(end(s)).block).toBe(18);
    });

    it("has the Block a relic gives by itself as well, and what is a turn old does not come back", () => {
      const s = start(CASE, NOTHING, [], 900, [AWNING.id]);
      expect([seen(s).block, him(s).block]).toEqual([0, 8]);
      // Settled on turn 1 it is yours again; on turn 2 yours would long be gone.
      const fills = (x: GameState) => act(nearly(x), `endTurn:${seen(x).hand[0]!.uid}`);
      expect(him(fills(s)).block).toBe(0);
      expect(him(end(s)).block).toBe(8);
      const before = end(s);
      expect(before.run.hp - fills(before).run.hp).toBe(2 * 5);
    });

    it("held for a turn he plays nothing, and no card lies there for him", () => {
      const s = second(HOLDS);
      expect(endTurnPlan(game, s, "")!.actors[0]!.plays).toHaveLength(2);
      const held = act(s, `play:${seen(s).hand[0]!.uid}:e${him(s).uid}`);
      expect([seen(held).faceUp, endTurnPlan(game, held, "")!.actors[0]!.plays, held.run.hp - end(held).run.hp]).toEqual([0, undefined, 0]);
    });

    // His cards are blows to come for a card of yours that counts them, and one that counts them is itself among his: in his
    // hands nobody is about to attack, so it counts none, and nothing asks round in a ring.
    it("your cards that count who is about to attack count him, and in his own hands they count nobody", () => {
      for (const upgraded of [false, true]) {
        const sleeve = { id: cardId("sleeve_card") };
        const deck = Array.from({ length: 30 }, (_, i) => ({ label: `c${i}`, card: i % 2 === 0 ? sleeve.id : HEAVY.id, upgraded }));
        let s = buildExampleState(game, { case: caseId(CASE), difficulty: "hard", act: 3, hp: 900, gold: 0, deck, relics: [], flags: [], shuffles: [], picks: [], enemies: {} });
        s = end(s);
        const v = seen(s), names = v.window.slice(0, 3).map((c) => s.run.deck[c.uid]!.card);
        const [hits, thrown] = [names.filter((c) => c === HEAVY.id).length, names.filter((c) => c === sleeve.id).length];
        const mine = v.hand.find((c) => s.run.deck[c.uid]!.card === sleeve.id)!;
        const played = act(s, `play:${mine.uid}`);
        // One man about to attack, or as many blows as he strikes: a thrown card is one as well.
        expect(him(played).block).toBe(upgraded ? 5 * (hits + thrown) : 5);
        expect(s.run.hp - end(s).run.hp).toBe(9 * hits + 10 * thrown);
      }
    });

    it("turned round by a friend of yours, he hits nobody, alone as he is, and plays nothing; your cards stay on top", () => {
      const s = second(FRIEND);
      const turned = act(s, `play:${seen(s).hand[0]!.uid}:e${him(s).uid}`);
      expect([him(turned).hp, him(turned).intent!.hesitate, seen(turned).window]).toEqual([him(s).hp, true, seen(s).window]);
      expect(turned.run.hp - end(turned).run.hp).toBe(0);
    });
  });

  // A player, 2026-12-23: his step "began at 4 of 5, and nobody says why". It was a relic of his own.
  it("a step that a relic of yours has begun says which one", () => {
    const fresh = (relics: RelicId[]) => start("the_other_mr_sloane", PUNCH, [], 900, relics);
    const steps = (s: GameState) => seen(s).beats[0]!.steps.map((x) => [x.placed, x.startedBy, x.startRelic]);
    const press = "press_card" as RelicId;
    const none = [0, undefined, undefined];
    // Which of the two it begins is his to say, so it goes down with the first card he plays.
    expect([steps(fresh([press])), seen(fresh([press])).given]).toEqual([[none, none], [{ relic: press, name: "Press Card", n: 1 }]]);
    const first = seen(fresh([press]));
    expect(steps(act(fresh([press]), `play:${first.hand[0]!.uid}:e${first.enemies[0]!.uid}`))).toEqual([[1, ["Press Card"], press], none]);
    expect(steps(fresh([]))).toEqual([none, none]);
  });

  it("the Bailiff: the newest relic is off, reading the writ brings it back, and with his last tag he leaves with one", () => {
    const relics = Object.keys(noir.content.relics).slice(0, 7) as RelicId[];
    let s = start("the_bailiff_calls", PUNCH, [], 900, relics);
    const off = () => observe(game, s).run.relics.filter((r) => r.off === true).map((r) => r.relic);
    expect(off()).toEqual([]);
    s = end(s);
    expect([off(), s.run.hp]).toEqual([[relics[6]], 900]);
    s = end(s);
    expect(off()).toEqual([relics[5], relics[6]]);
    let read = s;
    for (let t = 0; t < 4 && observe(game, read).run.relics.some((r) => r.off === true); t++) read = pitch(read, 2);
    expect(observe(game, read).run.relics.filter((r) => r.off === true)).toEqual([]);
    for (let t = 0; t < 6 && s.screen.screen === "encounter"; t++) s = end(s);
    expect(s.screen.screen).not.toBe("encounter");
    expect(s.run.relics).toEqual(relics.filter((r) => r !== relics[1]));
    expect(s.run.gold).toBe(0);
  });
});

describe("the Bailiff's blow", () => {
  // What the page foretells is what happens (docs/yard/four-dollars/hard-round-2.md, 2).
  it("on Hard takes two of your Block for each one it stops, and a Mover's takes one, as the page says before the turn ends", () => {
    const s = act(start("the_bailiff_calls", NOTHING, [], 900, Object.keys(noir.content.relics).slice(0, 3) as RelicId[], "hard"), "endTurn:");
    const [lott, mover] = seen(s).incoming.bySource;
    const up = structuredClone(s);
    if (up.screen.screen !== "encounter") throw new Error("the fight is over");
    up.screen.enc.player.block = 2 * lott!.total + 4;
    expect(seen(up).incoming.bySource.map((x) => [x.actor, x.afterBlock])).toEqual([[lott!.actor, 0], [mover!.actor, mover!.total - 4]]);
    expect(up.run.hp - act(up, "endTurn:").run.hp).toBe(mover!.total - 4);
  });
});

describe("the Bailiff's writ", () => {
  it("read on turn 1 leaves him nothing in writing: no tag goes on that turn or later", () => {
    const relics = Object.keys(noir.content.relics).slice(0, 3) as RelicId[];
    const BOOKS = { ...PUNCH, id: cardId("test_books"), symbols: ["book", "book"] } as unknown as CardDef;
    (game.content.cards as unknown as Record<string, CardDef>)[BOOKS.id] = BOOKS;
    let s = pitch(start("the_bailiff_calls", BOOKS, [], 900, relics), 2);
    expect(seen(s).beats[0]!.steps[0]!.filled).toBe(true);
    for (let t = 0; t < 3; t++, s = act(s, "endTurn:")) expect(observe(game, s).run.relics.filter((r) => r.off === true)).toEqual([]);
  });
});

describe("Act 3's rooms", () => {
  const EXHAUST = card("test_exhaust", ["boot"], { cost: 0, keywords: ["exhaust"], effect: [{ op: "block", amount: 1 }] } as unknown as ReturnType<typeof face>);
  const LENS = card("test_lens", ["lens"], { cost: 0, keywords: [], effect: [{ op: "block", amount: 1 }] } as unknown as ReturnType<typeof face>);
  const cards = game.content.cards as unknown as Record<string, CardDef>;
  cards[EXHAUST.id] = EXHAUST;
  cards[LENS.id] = LENS;
  const intentOf = (s: GameState, i = 0): string | undefined => seen(s).enemies[i]?.intent?.name;

  it("the Dead Letter Office: an Exhausted card is back in hand next turn, and the postmaster hits harder for it", () => {
    let s = start("dead_letter_office", EXHAUST);
    expect(seen(s).hand.map((c) => c.name)).toContain("Burn the Letter");
    const gone = seen(s).hand.filter((c) => c.card === EXHAUST.id).slice(0, 2).map((c) => c.uid);
    for (const uid of gone) s = act(s, `play:${uid}`);
    s = act(s, "endTurn:");
    expect(seen(s).hand.map((c) => c.uid)).toEqual(expect.arrayContaining(gone));
    const t = seen(s).enemies[0]!.traits!.find((x) => x.id === "returned")!;
    expect(t.n).toBe(2);
    const hp = s.run.hp;
    const { amount } = (noir.content.enemies as unknown as Record<string, { pattern: { actions: { effect: { op: string; amount: number }[] }[] } }>)["dedrick_loom"]!.pattern.actions[0]!.effect[0]!;
    const sorter = (noir.content.enemies as unknown as Record<string, { pattern: { actions: { effect: { op: string; amount: number }[] }[] } }>)["night_sorter"]!.pattern.actions[0]!.effect[0]!;
    const each = Number(/(\d+) harder/.exec(t.says)![1]);
    s = act(s, "endTurn:");
    expect(hp - s.run.hp).toBe(amount + each + sorter.amount);
  });

  it("Lindauer's: a lens holds the nearest where she stands, and one left alone comes to arm's length and swings", () => {
    let s = start("after_hours_at_lindauers", LENS);
    const offs = (x: GameState) => seen(x).enemies.slice(0, 2).map((e) => e.traits!.find((t) => t.id === "steps_off")!.n);
    expect(offs(s)).toEqual([2, 2]);
    s = pitch(s, 1);
    expect(offs(s)).toEqual([2, 1]);
    s = act(s, "endTurn:");
    expect(offs(s)).toEqual([1, 0]);
    // The one in the doorway swings on the turns he is not in it: his swing is this turn's one blow.
    const hp = s.run.hp, his = seen(s).incoming.total;
    s = pitch(s, 1);
    expect(hp - s.run.hp).toBeLessThan(his);
    expect(offs(s)).toEqual([0, 0]);
    expect(intentOf(s)).toBe("Has You by the Lapels");
  });

  // Regression (2026-12-24): the one in the doorway went on showing his 12 after a scry had held him, while the sum said 0.
  it("Lindauer's: a scry holds them all there and then, so nobody shows a blow that does not come", () => {
    const s = act(start("after_hours_at_lindauers", SCRIES), "endTurn:");
    expect(seen(s).incoming.total).toBeGreaterThan(0);
    const looking = act(s, `play:${seen(s).hand[0]!.uid}`);
    const held = act(looking, legalActions(game, looking)[0]!.key);
    expect(seen(held).enemies.flatMap((e) => (e.intent === null || e.intent.hesitate ? [] : [e.intent.text]))).toEqual([]);
    expect(seen(held).incoming.total).toBe(0);
    expect(act(held, "endTurn:").run.hp).toBe(held.run.hp);
  });

  // Regression (a player, 2026-12-23): two of them hit for 26 each on turn 4, and nothing on turn 3 had said so.
  it("Lindauer's: whoever takes his last step shows the blow it brings him to, a whole turn before it lands", () => {
    const swing = "has_you_by_the_lapels";
    let s = start("after_hours_at_lindauers", NOTHING);
    let blows = 0;
    for (let turn = 1; turn <= 5; turn++) {
      const was = new Map(seen(s).enemies.map((e) => [e.uid, e] as const));
      s = act(s, "endTurn:");
      for (const e of seen(s).enemies.filter((x) => x.intent?.action === swing)) {
        const { intent, next } = was.get(e.uid)!;
        // One who had you by the lapels already goes on, and is not told twice.
        expect(intent?.action === swing ? next : next?.text).toBe(intent?.action === swing ? undefined : e.intent!.text);
        blows++;
      }
    }
    expect(blows).toBeGreaterThan(4);
  });

  it("the Funhouse: his health for yours as the third turn ends, standing or lying", () => {
    let s = start("the_funhouse", NOTHING, [], 60);
    for (let t = 1; t < 3; t++) s = act(s, "endTurn:");
    const his = seen(s).enemies[0]!.hp;
    const blow = 60 - s.run.hp;
    expect(blow).toBeGreaterThan(0);
    const swing = seen(s).incoming.total;
    const mine = s.run.hp;
    s = act(s, "endTurn:");
    expect(s.run.hp).toBe(Math.min(his, s.run.maxHp));
    expect(seen(s).enemies[0]!.hp).toBe(mine - swing);
  });

  // Regression (a player's run, 2026-12-23): the plan had the swings and the change of places in one number, so on that turn the heart said nothing was lost.
  it("the Funhouse: the plan has what the swings leave you and what you get, each by itself, on that turn and no other", () => {
    let s = start("the_funhouse", NOTHING, [], 60);
    for (let t = 1; t < 3; t++) {
      expect(endTurnPlan(game, s, "")!.trade).toBeUndefined();
      s = act(s, "endTurn:");
    }
    const foe = seen(s).enemies[0]!;
    const { lost, had, gets, foe: who } = endTurnPlan(game, s, "")!.trade!;
    const after = act(s, "endTurn:");
    expect([who, lost, had, gets]).toEqual([foe.uid, seen(s).incoming.total, seen(after).enemies[0]!.hp, after.run.hp]);
  });

  it("the Free Clinic: a pint is a symbol, each dearer than the last, and never your last health", () => {
    let s = start("the_leagues_free_clinic", NOTHING, [], 17);
    s = act(s, "mech:case:buy:out_the_back");
    expect(s.run.hp).toBe(12);
    s = act(s, "mech:case:buy:the_cold_room");
    expect(s.run.hp).toBe(4);
    expect(legalAction(game, s, "mech:case:buy:the_cold_room")).toBeNull();
    const rows = seen(s).beats.flatMap((b) => b.steps.map((x) => x.placed));
    expect(rows).toEqual([0, 1, 1]);
  });

  it("Around the Block: after the third turn the street is as it was, the case is not, and they have more Grit", () => {
    let s = start("around_the_block", PUNCH, [], 200);
    const first = seen(s).hand.map((c) => c.uid);
    s = punch(s, seen(s).enemies[0]!.uid);
    s = pitch(s, 1);
    const filled = seen(s).beats.flatMap((b) => b.steps.map((x) => x.placed)).reduce((a, b) => a + b, 0);
    expect(filled).toBeGreaterThan(0);
    s = act(s, "endTurn:");
    expect(s.run.hp).toBeLessThan(200);
    s = act(s, "endTurn:");
    expect(seen(s).turn).toBe(4);
    expect(s.run.hp).toBe(200);
    expect(seen(s).enemies.map((e) => [e.hp === e.maxHp, e.statuses.grit])).toEqual(Array.from({ length: 4 }, () => [true, 2]));
    expect(seen(s).hand.map((c) => c.uid)).toEqual(first);
    expect(seen(s).beats.flatMap((b) => b.steps.map((x) => x.placed)).reduce((a, b) => a + b, 0)).toBe(filled);
  });

  /** All your energy on the lid, then two cards. */
  const push = (s: GameState): GameState => {
    for (;;) {
      const buy = legalActions(game, s).find((x) => x.key.startsWith("mech:case:buy:"));
      if (buy === undefined) return pitch(s, 2);
      s = act(s, buy.key);
      if (s.screen.screen !== "encounter") return s;
    }
  };

  it("Ten Cards: in the dark every card counts 1 on the lid, whatever it shows, and so does every 2 energy", () => {
    const s = start("ten_cards", SWEEP);
    const on = (x: GameState) => (x.screen.screen === "encounter" ? x.screen.enc.progress.beats[0]!.steps.reduce((n, b) => n + b.placed, 0) : -1);
    expect(seen(s).hand.every((c) => c.symbols.join() === "wild")).toBe(true);
    expect(on(pitch(s, 2)) - on(s)).toBe(2);
    const bought = act(s, legalActions(game, s).find((l) => l.key.includes("buy:"))!.key);
    expect([on(bought) - on(s), seen(s).energy - seen(bought).energy]).toEqual([1, 2]);
  });

  it("Ten Cards: ten in hand and no more; he takes the one on the right as each turn ends, and put down he gives them all back, free; only the steps open the lid", () => {
    let s = start("ten_cards", SWEEP);
    expect(seen(s).hand.length).toBe(10);
    expect(seen(s).unseenCount).toBe(0);
    const hp = s.run.hp;
    const right = seen(s).hand.at(-1)!.uid;
    s = act(s, "endTurn:");
    expect([seen(s).hand.length, s.run.hp]).toEqual([9, hp]);
    expect(seen(s).enemies[0]!.holds?.map((c) => c.uid)).toEqual([right]);
    s = act(s, "endTurn:");
    expect(seen(s).hand.length).toBe(8);
    expect(s.run.hp).toBeLessThan(hp);
    s = sweep(s);
    const free = s.screen.screen === "encounter" ? s.screen.enc.piles.hand.filter((c) => c.free === true).length : -1;
    expect([seen(s).hand.length, free]).toEqual([9, 2]);
    s = act(s, "endTurn:");
    expect(seen(s).hand.length).toBe(9);
    while (s.screen.screen === "encounter") s = push(s);
    expect(s.run.lastEncounter).toMatchObject({ result: "victory" });
  });

  it("Ten Cards: one of the cards still in your hand is made better, and none of the others can be", () => {
    let s = sweep(start("ten_cards", SWEEP));
    let held: number[] = [];
    while (s.screen.screen === "encounter") {
      held = seen(s).hand.map((c) => c.uid);
      s = push(s);
    }
    for (let i = 0; i < 8 && s.screen.screen !== "study"; i++) {
      const l = legalActions(game, s);
      s = act(s, (l.find((x) => /skip|pass|leave|none/i.test(x.key)) ?? l[0]!).key);
    }
    expect(s.screen.screen).toBe("study");
    const picks = legalActions(game, s).flatMap((x) => (x.action.t === "upgrade" ? [x.action.card] : []));
    expect(held).toEqual(expect.arrayContaining(picks));
    expect(picks.length).toBeGreaterThanOrEqual(held.length - 2);
    expect(picks.length).toBeLessThan(10);
  });

  it("the Wake: five hold your five dearest; one answered gives his back, free, and stands, and one more of the row stands every turn", () => {
    let s = buildExampleState(game, { case: caseId("the_wake_for_augie_sloane"), difficulty: "regular", act: 3, hp: 900, gold: 0, deck: Array.from({ length: 20 }, (_, i) => ({ label: `c${i}`, card: (i < 5 ? HEAVY : SWEEP).id, upgraded: false })), relics: [], flags: [], shuffles: [], picks: [], enemies: {} });
    const swings = (x: GameState) => seen(x).enemies.map((e) => (e.intent?.parts.length ?? 0) > 0);
    const sign = (x: GameState) => ((n) => [n.short, n.sign.n])((seen(x).mech as unknown as { case: { now: { short: string; sign: { n: string } } } }).case.now);
    expect(seen(s).enemies.map((e) => e.holds?.map((c) => c.card))).toEqual(Array.from({ length: 5 }, () => [HEAVY.id]));
    // Regression (the Wake, 2026-12-24): the sign said how many stand up next turn and nobody's row said who. He shows the
    // blow he comes up with behind what he does now, and one on his feet already shows it once.
    const rises = (x: GameState) => seen(x).enemies.map((e) => e.next !== undefined);
    expect(sign(s)).toEqual(["Another stands up next turn", "+1"]);
    expect(rises(s)).toEqual([true, false, false, false, false]);
    // A lens for the second of them.
    s = act(s, legalActions(game, s).find((l) => l.action.t === "answer" && l.action.enemy === seen(s).enemies[1]!.uid)!.key);
    expect(seen(s).hand.filter((c) => c.card === HEAVY.id).map((c) => c.cost)).toEqual([0]);
    expect(seen(s).enemies[1]!.answer, "he has nothing more to give").toBeUndefined();
    expect(sign(s)).toEqual(["2 more stand up next turn", "+2"]);
    expect(rises(s)).toEqual([true, true, false, false, false]);
    s = act(s, "endTurn:");
    expect(s.run.hp).toBe(900);
    expect(swings(s)).toEqual([true, true, false, false, false]);
    // The second of them was the next to stand, and is up.
    expect(sign(s)).toEqual(["Nobody else stands up next turn", "+0"]);
    expect(rises(s)).toEqual([false, false, false, false, false]);
    s = act(s, "endTurn:");
    expect(swings(s)).toEqual([true, true, false, false, false]);
    expect(sign(s)).toEqual(["Another stands up next turn", "+1"]);
    expect(rises(s)).toEqual([false, false, true, false, false]);
    s = act(s, "endTurn:");
    expect(swings(s)).toEqual([true, true, true, false, false]);
  });

  it("the Wake: beat a mourner and the next along the row takes what he held, and a word to that one gets both back", () => {
    let s = buildExampleState(game, { case: caseId("the_wake_for_augie_sloane"), difficulty: "regular", act: 3, hp: 900, gold: 0, deck: Array.from({ length: 20 }, (_, i) => ({ label: `c${i}`, card: (i < 5 ? HEAVY : PUNCH).id, upgraded: false })), relics: [], flags: [], shuffles: [], picks: [], enemies: {} });
    const beat = (x: GameState, i: number): GameState => { const uid = seen(x).enemies[i]!.uid; return punch(punch(x, uid), uid); };
    s = beat(s, 1);
    expect(seen(s).hand.filter((c) => c.card === HEAVY.id)).toEqual([]);
    expect(seen(s).enemies.map((e) => e.holds?.length)).toEqual([1, 2, 1, 1]);
    // The last of the row hands on to the front of it.
    const round = beat(s, 3);
    expect(seen(round).enemies.map((e) => e.holds?.length)).toEqual([2, 2, 1]);
    const said = act(s, legalActions(game, s).find((l) => l.action.t === "answer" && l.action.enemy === seen(s).enemies[1]!.uid)!.key);
    expect(seen(said).hand.filter((c) => c.card === HEAVY.id).map((c) => c.cost)).toEqual([0, 0]);
  });

  it("Lot Thirty-One: a card pays what it costs until the lot is sold, and its own symbols after", () => {
    const shows = (x: GameState) => seen(x).hand[0]!.symbols;
    expect(shows(start("lot_thirty_one", SWEEP))).toEqual([]);
    let s = start("lot_thirty_one", HEAVY);
    expect(shows(s)).toEqual(["wild", "wild"]);
    // 2 paid of the 4 it stands at, and then 4 more where it stands at 5.
    s = pitch(pitch(s, 1), 2);
    expect(seen(s).beats[0]!.steps[0]!.filled).toBe(true);
    s = act(s, "endTurn:");
    expect(shows(s)).toEqual(["boot"]);
    // What was paid over the price goes to no step of the case after it, and on the lot beside it.
    expect(seen(s).optional!.placed).toBeGreaterThan(0);
    expect(seen(s).beats[1]!.steps.map((x) => x.placed)).toEqual([0, 0]);
  });

  describe("Lot Thirty-One's other bidders", () => {
    const asks = (x: GameState) => { const l = seen(x).beats[0]!.steps[0]!; return [l.placed, l.goals[0]!.goal === "symbols" ? l.goals[0]!.count : 0]; };

    it("bid before your money is counted, three times between them, and not from the floor", () => {
      let s = start("lot_thirty_one", HEAVY);
      const [, first] = asks(s);
      s = pitch(s, 1);
      expect(asks(s)).toEqual([2, first! + 1]);
      for (let i = 0; i < 4; i++) s = act(s, "endTurn:");
      expect(asks(s)).toEqual([2, first! + 3]);
      expect(seen(s).enemies.filter((e) => ["Mrs. Van Alst", "Mr. Thorne"].includes(e.name)).map((e) => (e.intent as { parts?: readonly { part: string }[] } | null)?.parts?.[0]?.part)).toEqual(["hit", "hit"]);
      // Gold is topped there and then, while they have a bid left and one of them is up to make it.
      const money = (x: GameState): GameState => { let y: GameState = { ...x, run: { ...x.run, gold: 75 } }; for (let i = 0; i < 5; i++) y = act(y, legalActions(game, y).find((l) => l.key.includes("buy:"))!.key); return y; };
      expect(asks(money(start("lot_thirty_one", HEAVY)))).toEqual([5, first! + 3]);
      const floored = act(sweep(start("lot_thirty_one", SWEEP)), "endTurn:");
      expect(asks(floored)).toEqual([0, first]);
    });
  });

  describe("Five Chairs", () => {
    const names = (x: GameState) => seen(x).enemies.map((e) => e.name);
    const UNDER: Readonly<Record<string, string>> = { "Buckled Shoes": "Judge Amory", "Hobnailed Boots": "Commissioner Haig", "Crocodile Shoes": "Mr. Lindauer", "Red Sandals": "Bishop Carrow", "Gray Spats": "Alderman Ashworth" };
    const found = (x: GameState) => seen(x).beats[0]!.steps[0]!.filled;

    it("the man nearest you gets up at the end of every turn, where he sat, and his shoes said who he is", () => {
      let s = start("five_chairs", SWEEP);
      const [barber, ...chairs] = names(s);
      expect([barber, [...chairs].sort()]).toEqual(["The Barber", Object.keys(UNDER).sort()]);
      for (let up = 1; up <= 3; up++) {
        s = act(s, "endTurn:");
        expect(names(s).filter((n) => n !== "Flatfoot on the Take").slice(1)).toEqual([...chairs.slice(0, up).map((c) => UNDER[c]), ...chairs.slice(up)]);
      }
    });

    it("a card spent on a chair lifts its towel now; Ashworth's finds him, and so does the tray, or waiting for him", () => {
      const s = start("five_chairs", SWEEP);
      const at = (shoes: string) => seen(s).enemies.find((e) => e.name === shoes)!.uid;
      const lift = (shoes: string) => act(s, legalActions(game, s).find((l) => l.action.t === "answer" && l.key.includes(`e${at(shoes)}`))!.key);
      expect([names(lift("Red Sandals")).includes("Bishop Carrow"), found(lift("Red Sandals"))]).toEqual([true, false]);
      expect([names(lift("Gray Spats")).includes("Alderman Ashworth"), found(lift("Gray Spats"))]).toEqual([true, true]);
      let tray = s;
      while (!found(tray)) tray = pitch(tray, 1);
      expect(names(tray)).toContain("Alderman Ashworth");
      let waits = s;
      while (!names(waits).includes("Alderman Ashworth")) waits = act(waits, "endTurn:");
      expect(found(waits)).toBe(true);
    });

    it("what you bring that fills symbols before the first turn finds him too", () => {
      const s = start("five_chairs", SWEEP, [], 900, [relicId("float"), relicId("press_card")]);
      expect(found(s)).toBe(true);
      expect(names(s)).toContain("Alderman Ashworth");
    });

    const razor = (x: GameState) => seen(x).enemies.find((e) => e.name === "The Barber")!.intent?.text;
    const lifted = (x: GameState, shoes: string) => act(x, legalActions(game, x).find((l) => l.action.t === "answer" && l.key.includes(`e${seen(x).enemies.find((e) => e.name === shoes)!.uid}`))!.key);

    it("the razor takes 5 more for each of his friends who is up, and less once you've beaten one; the bishop and Ashworth are none", () => {
      const s = start("five_chairs", PUNCH);
      const [judge, bishop] = [lifted(s, "Buckled Shoes"), lifted(s, "Red Sandals")];
      expect([razor(s), razor(judge), razor(bishop), razor(lifted(s, "Gray Spats"))]).toEqual(["A Close Shave 10", "A Close Shave 15", "A Close Shave 10", "A Close Shave 10"]);
      let t = act(lifted(judge, "Crocodile Shoes"), "endTurn:");
      const up = Object.values(UNDER).slice(0, 3).filter((n) => names(t).includes(n));
      expect(razor(t)).toBe(`A Close Shave ${10 + 5 * up.length}`);
      const amory = seen(t).enemies.find((e) => e.name === "Judge Amory")!.uid;
      while (names(t).includes("Judge Amory")) t = punch(t, amory);
      expect(razor(t)).toBe(`A Close Shave ${10 + 5 * (up.length - 1)}`);
    });

    it("Lindauer's look makes nobody else's blow heavier: the turn after it, each still takes what stands on him", () => {
      // It was 2 Exposed on you, and on Hard a room that hit for 25 on one turn hit for 96 on the next.
      for (const difficulty of ["regular", "hard"] as const) {
        let s = act(lifted(start("five_chairs", NOTHING, [], 900, [], difficulty), "Crocodile Shoes"), "endTurn:");
        const says = (who: string) => seen(s).enemies.find((e) => e.name === who)?.intent?.text;
        expect(says("Mr. Lindauer")).toBe("Sizes You Up: 2 Shaken on you");
        s = act(s, "endTurn:");
        const { base, per } = difficulty === "hard" ? { base: 14, per: 7 } : { base: 10, per: 5 };
        const friends = ["Judge Amory", "Commissioner Haig", "Mr. Lindauer"].filter((n) => names(s).includes(n)).length;
        expect(razor(s)).toBe(`A Close Shave ${base + per * friends}`);
        const heads = seen(s).enemies.map((e) => Number(/^\D*(\d+)$/.exec(e.intent?.text ?? "")?.[1] ?? 0));
        expect(seen(s).incoming.total).toBe(heads.reduce((a, b) => a + b, 0));
      }
    });

    it("the bishop forgives you after the razor, and the screen says so while you still have a choice", () => {
      let s = start("five_chairs", SWEEP, [], 60);
      const chair = seen(s).enemies.find((e) => e.name === "Red Sandals")!.uid;
      s = act(act(s, legalActions(game, s).find((l) => l.action.t === "answer" && l.key.includes(`e${chair}`))!.key), "endTurn:");
      const shown = seen(s);
      const bishop = shown.enemies.find((e) => e.name === "Bishop Carrow")!;
      expect([bishop.intent?.text, bishop.intent?.nothing]).toEqual(["Forgives You: heals 5", null]);
      expect(act(s, "endTurn:").run.hp).toBe(s.run.hp - shown.incoming.afterBlock + 5);
    });

    // Nothing gets better by staying in a fight that is won (the owner, 2026-12-24, ADDENDUM-487): on Hard he heals nobody.
    it("on Hard, with the bishop up, every head shows a lighter blow, that is what lands, and nobody is healed", () => {
      const s = start("five_chairs", SWEEP, [], 60, [], "hard");
      // Both with one towel lifted, so that the same men get up: his, or Ashworth's.
      const [without, withHim] = [lifted(s, "Gray Spats"), lifted(s, "Red Sandals")];
      expect(Number(/\d+/.exec(razor(withHim)!)![0])).toBeLessThan(Number(/\d+/.exec(razor(without)!)![0]));
      let t = withHim;
      for (let turn = 1; turn <= 3; turn++) {
        const shown = seen(t).incoming;
        const next = act(t, "endTurn:");
        expect(next.run.hp).toBe(t.run.hp - shown.afterBlock);
        t = next;
      }
      expect(t.run.hp).toBeLessThan(s.run.hp);
      expect(seen(t).enemies.find((e) => e.name === "Bishop Carrow")!.traits?.map((x) => x.id)).toContain("stands_between");
    });
  });

  it("the Midnight Reading: the dearest card in hand is read out and cannot be played, only spent; with the man at the microphone down, two are", () => {
    const plays = (x: GameState) => legalActions(game, x).filter((l) => l.action.t === "play");
    const s = act(start("the_midnight_reading", SWEEP), "endTurn:");
    expect(plays(s).length).toBe(seen(s).hand.length - 1);
    expect(legalActions(game, s).some((l) => l.key === `endTurn:${seen(s).hand[0]!.uid}`)).toBe(true);
    const after = act(act(s, plays(s)[0]!.key), "endTurn:");
    expect(plays(after).length).toBe(seen(after).hand.length - 2);
  });

  it("the Client Wants to Go: left alone they take him, the case pays money and no card, and he stands beside Ashworth at the end", () => {
    let s = start("the_client_wants_to_go", SWEEP);
    for (let t = 0; t < 9 && s.screen.screen === "encounter"; t++) s = act(s, "endTurn:");
    expect(s.run.lastEncounter).toMatchObject({ result: "victory" });
    expect(s.run.gold).toBeGreaterThanOrEqual(75);
    expect(s.run.flags).toContain("lund_went");
  });

  it("the Toll: a gate a turn however much is spent, and the card he is paid with is out of the deck for good", () => {
    let s = pitch(start("the_toll_on_hill_road", SWEEP), 2);
    expect(seen(s).beats.map((b) => b.steps[0]!.filled)).toEqual([true, false, false, false, false]);
    const cards = Object.keys(s.run.deck).length;
    const paid = legalActions(game, s).find((l) => l.action.t === "answer")!;
    expect(paid.action).toMatchObject({ t: "answer", card: seen(s).hand.map((c) => c.uid).find((u) => u === (paid.action as { card: number }).card) });
    s = act(s, paid.key);
    for (let t = 0; t < 9 && s.screen.screen === "encounter"; t++) s = pitch(s, 2);
    expect(s.run.lastEncounter).toMatchObject({ result: "victory", way: "cracked" });
    expect(Object.keys(s.run.deck).length).toBe(cards - 1);
  });

  // The rule of Hard (2026-12-25): a cheap card kept back until the good one was played paid him, so the last gates cost nothing.
  it("the Toll: on Hard he wants the best card the turn began with and no other, on Regular the dearest you hold", () => {
    // On the first turn he asks for nothing: the second hand is the one he looks over.
    const labels = ["a", "b", "c", "d", "e", "prize", "f", "g", "h", "i", "later"];
    const at = (difficulty: "regular" | "hard"): GameState =>
      act(buildExampleState(game, { case: caseId("the_toll_on_hill_road"), difficulty, act: 3, hp: 900, gold: 99, deck: labels.map((label) => ({ label, card: label === "prize" || label === "later" ? PRIZE.id : HEAVY.id, upgraded: false })), relics: [], flags: [], shuffles: [labels], picks: [], enemies: {} }), "endTurn:");
    /** What he would take now: money, or a card by its name. */
    const takes = (s: GameState): string[] => legalActions(game, s).flatMap(({ action: a }) => (a.t !== "answer" ? [] : [a.card === null ? "money" : seen(s).hand.find((h) => h.uid === a.card)!.card as string]));
    const prizePlayed = (s: GameState): GameState => act(s, `play:${seen(s).hand.find((h) => h.card === PRIZE.id)!.uid}`);
    const hard = at("hard"), regular = at("regular");
    expect([takes(hard), takes(regular)]).toEqual([["money", PRIZE.id], ["money", HEAVY.id]]);
    // The card it draws is as good, and is not the one he saw.
    expect([takes(prizePlayed(hard)), takes(prizePlayed(regular))]).toEqual([["money"], ["money", HEAVY.id]]);
  });

  // Regression (2026-12-24): what a relic gives as the fight opens stayed in front of you.
  it("Walk Tuesday Home: the Block a relic gives you as you walk in is his too, through your first turn", () => {
    const s = start("walk_tuesday_home", HEAVY, [], 900, [AWNING.id]);
    expect([seen(s).block, seen(s).enemies.find((e) => e.name === "Old Tuesday")!.block]).toEqual([0, 8]);
  });

  it("Walk Tuesday Home: they swing at him until you hit one; your Block is his; when he goes down nobody pays", () => {
    let s = act(start("walk_tuesday_home", HEAVY), "endTurn:");
    const tuesday = (x: GameState) => seen(x).enemies.find((e) => e.name === "Old Tuesday")!;
    const hp = tuesday(s).hp;
    s = act(s, "endTurn:");
    expect([s.run.hp, tuesday(s).hp < hp]).toEqual([900, true]);
    s = punch(s, seen(s).enemies.find((e) => e.name.startsWith("Lamplighter"))!.uid);
    expect([seen(s).block, tuesday(s).block]).toEqual([0, 5]);
    s = act(s, "endTurn:");
    expect(s.run.hp).toBeLessThan(900);
    for (let t = 0; t < 12 && s.screen.screen === "encounter"; t++) s = act(s, "endTurn:");
    expect(s.run.lastEncounter).toMatchObject({ result: "victory", way: "unpaid" });
    expect([s.run.gold, s.run.flags.includes("tuesday_taken" as FlagId)]).toEqual([0, true]);
  });

  it("Grudge Night: a case closed by beating everybody sends a man, and he brings his money", () => {
    // Two whatever the run did.
    let s = start("grudge_night", SWEEP);
    expect(seen(s).enemies.length).toBe(2);
    // Each has a brother, who comes in where he went down, and a brother has none.
    s = sweep(s);
    expect(seen(s).enemies.map((e) => [e.enemy as string, e.cast])).toEqual([["somebodys_brother", "his kid brother"], ["somebodys_cousin", "his kid brother"]]);
    s = sweep(s);
    expect([s.run.lastEncounter?.way, s.run.gold, s.run.byFists]).toEqual(["passed", 18, 1]);
    // Each of them takes one drink from you, and the brother who comes in for him one of his own.
    let d = start("grudge_night", SWEEP);
    d = { ...d, run: { ...d.run, gold: 200 } };
    const round = (x: GameState): string | undefined => legalActions(game, x).find((l) => l.key.includes("buy:"))?.key;
    d = act(act(d, round(d)!), round(d)!);
    expect([d.run.gold, seen(d).beats[0]!.steps[0]!.placed, round(d)]).toEqual([180, 2, undefined]);
    expect(round(sweep(d))).toBeDefined();
    // One closed by its steps is held against nobody.
    let t = start("the_toll_on_hill_road", SWEEP);
    for (let i = 0; i < 9 && t.screen.screen === "encounter"; i++) t = pitch(t, 2);
    expect(t.run.byFists).toBeUndefined();
  });

  it("Five at Table: whoever does two things is alive; the dead named close the case, and somebody living takes his money with him", () => {
    let s = start("five_at_table", SWEEP);
    s = { ...s, run: { ...s.run, gold: 100 } };
    for (let t = 0; t < 3; t++) s = act(s, "endTurn:");
    const alive = seen(s).enemies.filter((e) => e.traits?.some((x) => x.id === "alive")).map((e) => e.uid);
    const say = (x: GameState, uid: number) => act(x, legalActions(game, x).find((l) => l.action.t === "answer" && l.action.enemy === uid)!.key);
    // By the fourth turn both of the living have shown it.
    expect(alive.length).toBe(2);
    const wrong = say(s, alive[0]!);
    expect([wrong.run.gold, seen(wrong).beats[0]!.steps[0]!.goals.length, seen(wrong).enemies.length]).toEqual([85, 1, 4]);
    for (const uid of seen(s).enemies.map((e) => e.uid).filter((u) => !alive.includes(u))) {
      if (!legalActions(game, s).some((l) => l.action.t === "answer")) s = act(s, "endTurn:");
      s = say(s, uid);
    }
    expect(s.run.lastEncounter).toMatchObject({ result: "victory", way: "cracked" });
    expect(s.run.gold).toBe(150);
  });

  it("Five at Table: the card The Old One-Two has you spend names one of them dead, over the limit", () => {
    let s = act(start("five_at_table", noir.content.cards["the_old_one_two" as keyof typeof noir.content.cards] as CardDef), "endTurn:");
    const limit = seen(s).spendLimit;
    s = act(s, legalActions(game, s).find((l) => l.action.t === "play")!.key);
    s = act(s, `chooseCard:${seen(s).hand[0]!.uid}>@e2`);
    expect([seen(s).enemies.some((e) => e.uid === 2), seen(s).spendLimit]).toEqual([false, limit]);
  });
});

describe("the Reading Room", () => {
  const books = (x: GameState): number => (seen(x).mech!["case"] as { now: { left: { n: number } } }).now.left.n;

  /** The same turn with only the first `n` cards left in the hand. */
  const holding = (x: GameState, n: number): GameState => {
    const s = { ...x, screen: structuredClone(x.screen) } as GameState;
    const { piles } = (s.screen as unknown as { enc: { piles: { hand: { uid: number }[]; discard: number[] } } }).enc;
    piles.discard.push(...piles.hand.splice(n).map((h) => h.uid));
    return s;
  };

  it("burns the cheapest card you kept as your turn ends, or a book when you kept none; with every Lamplighter down it is out", () => {
    const s = start("the_reading_room", PUNCH);
    const kept = act(s, "endTurn:");
    expect([books(kept), seen(kept).exhausted.length]).toEqual([3, 1]);
    // All of them played: nothing is left in the hand to burn.
    expect(books(act(holding(s, 0), "endTurn:"))).toBe(2);
    const lamp = seen(s).enemies.find((e) => e.enemy === "lamplighter")!.uid;
    const out = act(punch(s, lamp), "endTurn:");
    expect([books(out), seen(out).exhausted.length]).toEqual([3, 0]);
  });

  it("on Hard one card is for the fire, and it hits you for every other you keep, from turn 1, as the screen said before; with every Lamplighter down it does not", () => {
    const s = start("the_reading_room", PUNCH, [], 900, [], "hard");
    const lost = (x: GameState): number => x.run.hp - act(x, "endTurn:").run.hp;
    const { hand } = seen(s);
    const each = lost(holding(s, 2));
    expect(each).toBeGreaterThan(0);
    expect([0, 1, 3].map((n) => lost(holding(s, n)))).toEqual([0, 0, 2 * each]);
    const all = (hand.length - 1) * each;
    expect(endTurnPlan(game, s, "")).toMatchObject({ lost: all, early: { total: all, afterBlock: all } });
    expect(lost(s)).toBe(all);
    // A card you spend is not kept.
    expect(s.run.hp - act(s, `endTurn:${hand[0]!.uid}`).run.hp).toBe(all - each);
    expect(lost(punch(s, seen(s).enemies.find((e) => e.enemy === "lamplighter")!.uid))).toBe(0);
    // On Regular it only burns the one.
    expect(lost(start("the_reading_room", PUNCH))).toBe(0);
  });

  // Regression (2026-12-24): a card that would go off in your hand was the one burned, and the fire's own blow was called that card's.
  it("on Hard what the fire hits for is the fire's, and what goes off in your hand is each card's own", () => {
    const s = start("the_reading_room", noir.content.cards["lit_stick" as CardDef["id"]]!, [], 900, [], "hard");
    const { hand, incoming } = seen(s);
    const each = incoming.fromHand![0]!.total;
    expect(incoming.fromHand!.map((x) => [x.card, x.total])).toEqual(hand.slice(1).map((c) => [c.uid, each]));
    const heat = seen(start("the_reading_room", NOTHING, [], 900, [], "hard")).incoming.early!.total;
    expect(incoming.early!.total).toBe(heat);
    expect(s.run.hp - act(s, "endTurn:").run.hp).toBe(incoming.lost);
  });

  it("pays ten for every book left", () => {
    let s = start("the_reading_room", PUNCH);
    s = act(s, "endTurn:");
    for (let t = 0; t < 30 && s.screen.screen === "encounter"; t++) s = pitch(s, Math.min(3, seen(s).spendLimit));
    expect(s.run.lastEncounter).toMatchObject({ result: "victory", way: "cracked" });
    expect(s.run.gold).toBe(40);
  });

  it("whoever comes in later only comes in, on Hard too: every blow takes what is printed on him, and nothing in the room makes all of them heavier", () => {
    // The Lamplighter who comes in later left you 2 Exposed, and late in the act the room hit for 166 the turn after. On Hard he
    // comes with turn 3, so turn 2 has only those who were there from the start.
    const days: readonly (readonly [readonly FlagId[], number])[] = [[[], 49], [[LEAGUE_KNOWS], 71], [[LEAGUE_KNOWS, TENANTS_OUT], 71]];
    for (const [flags, onTurn2] of days) {
      let s = start("the_reading_room", NOTHING, flags, 900, [], "hard");
      const takes: number[] = [];
      for (let turn = 2; turn <= 5; turn++) {
        expect(seen(s).scene.tell?.text ?? "").not.toContain("then");
        s = act(s, "endTurn:");
        expect([seen(s).statuses.exposed ?? 0, seen(s).statuses.shaken ?? 0]).toEqual([0, 0]);
        takes.push(seen(s).incoming.total);
      }
      expect(takes[0]).toBe(onTurn2);
    }
  });
});

describe("the Last Car Up the Hill", () => {
  const hat = (x: GameState): number | undefined => seen(x).hand.find((c) => c.card === "chalked_hat")?.uid;
  const grits = (x: GameState): number[] => seen(x).enemies.map((e) => e.statuses.grit ?? 0);

  it("puts the hat in your hand every turn; on one of them the others swing at him and not at you, and held it draws them all", () => {
    let s = start("the_last_car_up_the_hill_act3", NOTHING);
    expect(hat(s)).toBeDefined();
    const [singer, usher] = seen(s).enemies.map((e) => e.uid);
    // Pitched, it is no use to the case, and out of the way.
    const spent = act(s, `endTurn:${hat(s)}`);
    const held = act(s, "endTurn:");
    expect([seen(spent), seen(held)].map((x) => x.beats[0]!.steps[0]!.placed)).toEqual([0, 0]);
    expect([seen(spent), seen(held)].map((x) => x.statuses.shaken ?? 0)).toEqual([0, 1]);
    expect(grits(held).map((g, i) => g - grits(spent)[i]!)).toEqual([2, 2, 2]);
    // On the singer's head, it is the singer who gets the Usher's swing, there and then, and nobody else does.
    const at = (x: GameState): number => seen(x).enemies.find((e) => e.uid === singer)?.hp ?? 0;
    for (const x of [start("the_last_car_up_the_hill_act3", NOTHING), spent]) {
      const t = act(x, `play:${hat(x)}:e${singer}`);
      expect(at(t)).toBeLessThan(at(x));
      expect(seen(t).incoming.total).toBe(0);
      expect(act(t, "endTurn:").run.hp).toBe(x.run.hp);
      expect(hat(act(t, "endTurn:"))).toBeDefined();
    }
    // Before he has settled in, that swing is on top of the one he has for you.
    const first = start("the_last_car_up_the_hill_act3", NOTHING);
    const next = act(act(first, `play:${hat(first)}:e${singer}`), "endTurn:");
    expect(seen(next).enemies.find((e) => e.uid === usher)!.intent?.parts.some((p) => p.part === "hit")).toBe(true);
  });
});

describe("the Dead Cart", () => {
  const uid = (x: GameState, enemy: string): number => seen(x).enemies.find((e) => e.enemy === enemy)!.uid;
  const here = (x: GameState): string[] => seen(x).enemies.map((e) => e.enemy as string);

  it("lets one off as each turn ends while its driver is up, and takes whoever is down then, for good and for gold", () => {
    const s = start("the_dead_cart_act3", PUNCH);
    const one = act(s, "endTurn:");
    expect(here(one)).toEqual(["lamplighter", "masked_guest", "cart_passenger"]);
    // He has only just got off: he swings from your next turn's end.
    expect(seen(one).enemies[2]!.intent).not.toBeNull();
    const back = act(punch(one, uid(one, "cart_passenger")), "endTurn:");
    expect([back.run.gold, seen(back).down]).toEqual([10, undefined]);
    // The one you put back stays there, and the next one gets off.
    expect(here(back).filter((e) => e === "cart_passenger").length).toBe(1);
  });

  it("has four aboard, and lets nobody off and pays nothing once its driver is down", () => {
    let s = start("the_dead_cart_act3", NOTHING);
    for (let t = 0; t < 7; t++) s = act(s, "endTurn:");
    expect(here(s).filter((e) => e === "cart_passenger").length).toBe(4);
    const t = start("the_dead_cart_act3", PUNCH);
    const both = act(punch(punch(t, uid(t, "lamplighter")), uid(t, "masked_guest")), "endTurn:");
    expect(both.run.gold).toBe(0);
    expect(here(both)).not.toContain("cart_passenger");
    expect(seen(both).down?.map((d) => d.enemy)).toContain("masked_guest");
  });
});

describe("The Civic Improvement Ball", () => {
  const short = (x: GameState) => (seen(x).mech as { case?: { says?: { short: string } } }).case!.says!.short;

  it("the mirror plays your first card of a turn at you as the next one ends, and what covered you covers them", () => {
    let s = start("the_civic_improvement_ball", HEAVY);
    s = act(s, `play:${seen(s).hand[0]!.uid}:e${seen(s).enemies[0]!.uid}`);
    expect(short(s)).toBe("In the mirror next turn: test_heavy");
    s = act(s, "endTurn:");
    expect(short(s)).toBe("In the mirror: test_heavy");
    const hits = act(s, "endTurn:");
    const none = act(start("the_civic_improvement_ball", HEAVY), "endTurn:");
    expect(s.run.hp - hits.run.hp - (none.run.hp - act(none, "endTurn:").run.hp)).toBe(9);
    // You played nothing on turn 2, so on turn 3 there is nothing in it.
    expect(short(hits)).toBe("The mirror is a turn late");
  });

  it("is over once you have backed away from it", () => {
    let s = start("the_civic_improvement_ball", PUNCH);
    for (let i = 0; i < 12 && short(s) !== "The glass is dark"; i++) s = pitch(s, 2);
    expect(short(s)).toBe("The glass is dark");
  });
});
