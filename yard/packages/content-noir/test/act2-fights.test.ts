// Act 2's fights with a rule of their own (docs/yard/four-dollars/fights.md, section 4; mechanics case/rooms/act2/): what
// each rule does to a hit, a step or a symbol, played through the case that has it.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameState, LogEntry } from "@yard/core";
import { actionId, cardUid, caseId, continueRetired, effectiveCase, endTurnPlan, foldEvents, observe, projectView, spendPayload, step, wordsOf } from "@yard/core";
import { accepted, act, caseShape, edit, enc, end, flatEvents, noir, play, start } from "./verify/helpers.ts";
import { noir as played } from "../src/index.ts";

const byEndTurn = (s: GameState): string => (view(s).mech!["case"] as { says: { short: string } }).says.short;
const view = (s: GameState) => {
  const v = observe(noir, s).screen;
  if (v.view !== "encounter") throw new Error("not in a fight");
  return v;
};
const man = (s: GameState, enemy: string) => enc(s).enemies.find((e) => e.enemy === enemy);
const hpOf = (s: GameState, enemy: string): number => man(s, enemy)?.hp ?? 0;
const traits = (s: GameState, enemy: string): string[] => (view(s).enemies.find((e) => e.enemy === enemy)!.traits ?? []).map((t) => t.id as string);
const here = (s: GameState): string[] => view(s).enemies.map((e) => e.enemy as string);
/** A turn's end that pitches the cards at these places in your hand. */
const pitch = (s: GameState, ...cards: string[]): GameState => {
  const hand = view(s).hand.map((h) => ({ card: h.card as string, uid: h.uid as number }));
  return end(noir, s, cards.map((c) => { const at = hand.findIndex((h) => h.card === c); return hand.splice(at, 1)[0]!.uid; }));
};
/** The place in your hand of a card, by what it is. */
const uidOf = (s: GameState, card: string): number => view(s).hand.find((h) => (h.card as string) === card)!.uid as number;
const held = (s: GameState, card: string): number => view(s).hand.filter((h) => (h.card as string) === card).length;
const weak = (s: GameState, enemy: string, hp = 1): GameState => edit(s, (x) => { enc(x).enemies.find((e) => e.enemy === enemy)!.hp = hp; });
const well = (s: GameState): GameState => edit(s, (x) => { x.run.hp = x.run.maxHp; });
/** One symbol from full, by the step's place. */
const nearly = (s: GameState, step: number): GameState =>
  edit(s, (x) => { const st = enc(x).progress.beats[0]!.steps[step]!; const g = st.def.goals[0]!; if (g.goal === "symbols") (st as { placed: number }).placed = g.count - 1; });

describe("Election Night", () => {
  const JABS = Array<string>(12).fill("jab");
  const s = start(noir, { case: "election_night", deck: JABS });

  it("halves your hits on the one after a man you beat by hand", () => {
    expect(here(s)).toEqual(["hale_1889"]);
    const t = play(noir, weak(s, "hale_1889"), 1, 1);
    expect(caseShape(t)).toEqual(["done", "0/8", "0/8"]);
    expect(traits(t, "hale_1909")).toEqual(["takes_half"]);
    const him = man(t, "hale_1909")!;
    expect(hpOf(play(noir, t, 2, him.uid as number), "hale_1909")).toBe(him.hp - 3);
    // Beaten by hand too, the third has learned the same; and beaten by hand, the first is what ends it.
    const u = play(noir, weak(t, "hale_1909"), 2, him.uid as number);
    expect(traits(u, "hale_1929")).toEqual(["takes_half"]);
  });

  it("asks 4 more of the next one's step after a step was filled, and his health is as it was", () => {
    const deck = Array<string>(12).fill("snoop");
    const t = pitch(nearly(start(noir, { case: "election_night", deck }), 0), "snoop");
    expect(caseShape(t)).toEqual(["done", "0/12", "0/8"]);
    expect([here(t), traits(t, "hale_1909")]).toEqual([["hale_1909"], []]);
  });

  it("passes over a man whose step is full before he steps down", () => {
    const t = pitch(nearly(s, 1), "jab");
    expect(caseShape(t)).toEqual(["0/8", "done", "0/12"]);
    expect(here(t)).toEqual(["hale_1889"]);
    // The second had learned from nobody, so the third takes whole hits.
    const hand = view(t).hand[0]!.uid as number;
    const u = play(noir, weak(t, "hale_1889"), hand, 1);
    expect([here(u), traits(u, "hale_1929")]).toEqual([["hale_1929"], []]);
  });

  it("brings the next one down with a man he swore in still in the room", () => {
    let t = s;
    while (man(t, "special_deputy") === undefined) t = end(noir, edit(t, (x) => void (x.run.hp = 70)));
    const jab = view(t).hand[0]!.uid as number;
    const u = play(noir, weak(t, "hale_1889"), jab, 1);
    expect(here(u).sort()).toEqual(["hale_1909", "special_deputy"]);
  });
});

describe("Soldier Dace", () => {
  const JABS = Array<string>(12).fill("jab");
  const s = start(noir, { case: "soldier_dace", deck: JABS });

  it("feels your first hit in a turn, and 1 from every other, until he is told", () => {
    expect(traits(s, "soldier_dace")).toEqual(["first_blow"]);
    const t = play(noir, s, 1, 1);
    expect(hpOf(t, "soldier_dace")).toBe(74);
    expect(traits(t, "soldier_dace")).toEqual(["numb"]);
    expect(hpOf(play(noir, t, 2, 1), "soldier_dace")).toBe(73);
    // A new turn, a new first hit.
    const next = end(noir, t);
    const at = hpOf(next, "soldier_dace");
    expect(hpOf(play(noir, next, view(next).hand[0]!.uid as number, 1), "soldier_dace")).toBe(at - 6);
  });

  it("and a card that hits again says what its second hit does to him", () => {
    const t = start(noir, { case: "soldier_dace", deck: ["knock_heads", "duck", "jab", "jab", "jab"] });
    const card = view(t).hand.find((h) => h.card === "knock_heads")!;
    expect([card.paired, card.text]).toEqual([true, "Deal 5 damage to all enemies. Paired: deal 1 and 5 damage to all enemies."]);
    const u = play(noir, t, card.uid as number);
    expect([hpOf(t, "soldier_dace") - hpOf(u, "soldier_dace"), hpOf(t, "sweets_malloy") - hpOf(u, "sweets_malloy")]).toEqual([6, 10]);
  });

  it("feels every hit once the second step is full", () => {
    const told = edit(s, (x) => { for (const b of enc(x).progress.beats.slice(0, 2)) for (const st of b.steps) (st as { filled: boolean }).filled = true; });
    expect(traits(told, "soldier_dace")).toEqual([]);
    // And the words by END TURN say so. Regression (with the cuffs', 2026-12-22): "He feels one hit a turn" stood there to the end.
    expect([byEndTurn(s), byEndTurn(told)]).toEqual(["He feels one hit a turn", "He feels every hit now"]);
    expect(hpOf(play(noir, play(noir, told, 1, 1), 2, 1), "soldier_dace")).toBe(68);
  });

  // Regression (2026-12-24): Sucker Punch+ said 3 damage 3 times over him, and landed 4, 1 and 1.
  it("a card that hits him again and again says each hit as he feels it, and as it lands on anybody else", () => {
    const t = edit(start(noir, { case: "soldier_dace", deck: ["sucker_punch", ...JABS] }), (x) => { (x.run.deck[cardUid(1)] as { tier: number }).tier = 1; });
    const says = (x: GameState, foe: number) => { const c = view(x).hand.find((h) => h.uid === cardUid(1))!; return c.against?.find((a) => a.target === foe)?.text ?? c.text; };
    const takes = (x: GameState, foe: string, n: number) => hpOf(x, foe) - hpOf(play(noir, x, 1, n), foe);
    expect([says(t, 1), takes(t, "soldier_dace", 1)]).toEqual(["Apply 1 Exposed and deal damage, 3 times: 4, 1 and 1.", 6]);
    expect([says(t, 2), takes(t, "sweets_malloy", 2)]).toEqual(["Apply 1 Exposed and deal 4 damage, 3 times.", 12]);
    const hit = play(noir, t, 2, 1);
    expect([says(hit, 1), takes(hit, "soldier_dace", 1)]).toEqual(["Apply 1 Exposed and deal 1 damage, 3 times.", 3]);
  });

  it("closes the case when he goes down, whatever anybody has found out", () => {
    const t = play(noir, weak(s, "soldier_dace"), 1, 1);
    expect(t.run.lastEncounter?.result).toBe("victory");
  });
});

describe("The Women at the Gate", () => {
  // The three men on the car are enemies 1 to 3, a Precinct Dick is 4.
  const s = start(noir, { case: "the_women_at_the_gate", deck: Array<string>(12).fill("sweet_talk") });
  const alone = edit(s, (x) => { enc(x).enemies = enc(x).enemies.filter((e) => e.enemy === "ore_car_man"); for (const w of enc(x).waves) w.came = 1; });
  const meter = (x: GameState): number => enc(x).progress.meter!.filled;

  it("has nobody on the car a card of yours can touch", () => {
    const jab = start(noir, { case: "the_women_at_the_gate", deck: Array<string>(12).fill("jab") });
    expect(accepted(noir, jab, { t: "play", card: 1 as never, target: 1 as never })).toBe(false);
    expect(accepted(noir, jab, { t: "play", card: 1 as never, target: 4 as never })).toBe(true);
  });

  // Found by the test players at the Last Box: a card whose first hit killed the man it was aimed at went on to people nobody can aim at.
  it("keeps a card's later hits off the men on the car, whoever falls first", () => {
    const punch = edit(start(noir, { case: "the_women_at_the_gate", deck: Array<string>(12).fill("sucker_punch") }), (x) => void (enc(x).enemies.find((e) => e.uid === 4)!.hp = 1));
    const health = (x: GameState): string => enc(x).enemies.filter((e) => e.enemy === "ore_car_man").map((e) => e.hp).join();
    const after = play(noir, punch, 1, 4);
    expect(here(after)).not.toContain("precinct_dick");
    expect(health(after)).toBe(health(punch));
  });

  it("sends one man home every 2 symbols, and each man less is a box less a turn", () => {
    const t = end(noir, alone);
    expect([here(t).length, meter(t)]).toEqual([3, 3]);
    const talk = view(t).hand.slice(0, 2).map((h) => h.uid as number);
    const u = end(noir, t, talk);
    expect([here(u).length, meter(u)]).toEqual([2, 5]);
  });

  it("asks 2 more of the crate once the car is through the gate, and a stopped car goes nowhere", () => {
    const near = edit(alone, (x) => void (enc(x).progress.meter!.filled = 8));
    const asks = (x: GameState): number => Number(caseShape(x)[2]!.split("/")[1]);
    expect(asks(end(noir, near))).toBe(asks(near) + 2);
    // One boot more, and it stands where it is with three men on it.
    const boots = start(noir, { case: "the_women_at_the_gate", deck: Array<string>(12).fill("jab") });
    const stopped = pitch(nearly(boots, 1), "jab");
    expect([caseShape(stopped)[1], here(stopped).filter((e) => e === "ore_car_man").length]).toEqual(["done", 3]);
    const at = meter(stopped);
    expect(meter(end(noir, stopped))).toBe(at);
  });
});

describe("The Breakwater Light", () => {
  // Left to right: a Bootlegger, a Torpedo, Captain Nye, a Bootlegger, enemies 1 to 4.
  const deck = (card: string, first: string[] = []) => start(noir, { case: "the_breakwater_light", deck: [...first, ...Array<string>(14).fill(card)] });
  const s = deck("jab");
  const lit = (x: GameState): number[] => view(x).enemies.flatMap((e) => ((e.traits ?? []).some((t) => t.id === "in_the_light") ? [e.uid as number] : []));
  // What each man's swing comes to.
  const [BOTTLE, GUN, HOOK] = [4, 6, 6];
  const can = (x: GameState, foe: number): boolean => accepted(noir, x, { t: "play", card: view(x).hand[0]!.uid, target: foe as never });
  const hitOne = (x: GameState, foe: number): GameState => play(noir, x, view(x).hand[0]!.uid as number, foe);
  // A quiet first turn, and the light is on the first of them.
  const two = end(noir, s);

  it("is on you as you walk in: nobody to hit, and a card fewer to spend; then it goes down the row, one a turn", () => {
    expect([1, 2, 3, 4].map((foe) => can(s, foe))).toEqual([false, false, false, false]);
    expect([view(s).spendLimit, view(two).spendLimit]).toEqual([1, 2]);
    expect([1, 2, 3, 4].map((foe) => can(two, foe))).toEqual([true, false, false, false]);
    expect([lit(s), lit(two), lit(end(noir, two))]).toEqual([[], [1], [2]]);
    // He can't see to swing, and the others can.
    expect(view(two).incoming.total).toBe(GUN + HOOK + BOTTLE);
    expect(two.run.hp - end(noir, two).run.hp).toBe(GUN + HOOK + BOTTLE);
  });

  it("comes back on you for a turn when you've hit one, everybody swings, and then it goes on to the next man", () => {
    const hit = hitOne(two, 1);
    expect([byEndTurn(two), byEndTurn(hit)]).toEqual(["The light moves right next", "The light turns on you next"]);
    const three = end(noir, hit);
    expect([lit(three), view(three).spendLimit, view(three).incoming.total]).toEqual([[], 1, BOTTLE + GUN + HOOK + BOTTLE]);
    expect(can(three, 1)).toBe(false);
    expect(lit(end(noir, three))).toEqual([2]);
  });

  it("hits the one in the light with a card that hits everybody", () => {
    const t = end(noir, deck("bar_brawl"));
    expect(view(play(noir, t, view(t).hand[0]!.uid as number)).enemies.map((e) => e.hp === e.maxHp)).toEqual([false, true, true, true]);
  });

  it("stays on him when a lens goes on the lamp, whatever you hit, and can be held again", () => {
    const lens = end(noir, deck("gumshoe"));
    const hold = (x: GameState): GameState => { const t = hitOne(x, lit(x)[0]!); return end(noir, t, [view(t).hand[0]!.uid as number], true); };
    expect([lit(hold(lens)), lit(hold(hold(lens)))]).toEqual([[1], [1]]);
  });

  it("goes on to the next man when the one it was on goes down, and he loses his swing", () => {
    const three = end(noir, two);
    const t = hitOne(weak(three, "breakwater_torpedo"), 2);
    expect(lit(t)).toEqual([3]);
    expect(view(t).incoming.total).toBe(BOTTLE + BOTTLE);
  });

  // Regression (2026-12-24): the next man, on whom the light then comes to rest, still showed his swing, and made none.
  it("shows the man it will be on stopped, where a Habit of yours fells the one it is on as the turn ends", () => {
    const first = deck("jab", ["last_man_standing"]);
    const three = end(noir, end(noir, play(noir, first, uidOf(first, "last_man_standing"))));
    expect(lit(three)).toEqual([2]);
    // The Habit deals your Block to all of them.
    const BLOCK = 5;
    const t = edit(weak(well(three), "breakwater_torpedo"), (x) => void (enc(x).player.block = BLOCK));
    expect(view(t).enemies.map((e) => e.intent?.hesitate)).toEqual([false, true, true, false]);
    expect(t.run.hp - end(noir, t).run.hp).toBe(BOTTLE + BOTTLE - BLOCK);
  });

  it("is never on you again with Captain Nye down, and rests where it is", () => {
    const nye = end(noir, end(noir, two));
    const down = hitOne(weak(well(nye), "captain_nye"), 3);
    expect(lit(down)).toEqual([4]);
    expect(byEndTurn(down)).toBe("The light stays on Bootlegger");
    expect(lit(end(noir, down))).toEqual([4]);
  });
});

describe("The Wire Chief", () => {
  // Whoever he rings hits hard, and only the symbols are looked at here.
  const s = edit(start(noir, { case: "the_wire_chief", deck: Array<string>(14).fill("snoop") }), (x) => void (x.run.hp = 999));
  const shown = (x: GameState) => view(x).hand.filter((h) => h.card === "snoop").map((h) => ({ counts: h.symbols, dead: h.struck ?? [] }));

  it("counts nothing for a symbol you pitched last turn, shows it struck on the card, and counts it again after", () => {
    // He rings on every turn here, and leaves the line alone.
    const ringing = (x: GameState): GameState => edit(x, (y) => { enc(y).enemies.find((e) => e.enemy === "cyril_voss")!.intent!.action = actionId("rings_somebody"); });
    const one = ringing(pitch(s, "snoop"));
    expect(caseShape(one)[0]).toBe(`1/${caseShape(s)[0]!.split("/")[1]}`);
    expect(shown(one).every((h) => h.counts.length === 0 && h.dead.join() === "lens")).toBe(true);
    const two = pitch(one, "snoop");
    expect(caseShape(two)[0]).toBe(caseShape(one)[0]);
    // Nothing was said last turn, so a lens is new again.
    expect(shown(two).every((h) => h.counts.join() === "lens" && h.dead.length === 0)).toBe(true);
    expect(caseShape(pitch(two, "snoop"))[0]).toBe(`2/${caseShape(s)[0]!.split("/")[1]}`);
  });

  // Regression (a player, 2026-12-24): what The Old One-Two spends in the middle of a turn went unheard.
  it("hears a card spent in the middle of the turn too", () => {
    const t = edit(start(noir, { case: "the_wire_chief", deck: Array<string>(14).fill("the_old_one_two") }), (x) => void (x.run.hp = 999));
    const [card, beside] = view(t).hand;
    const s = act(noir, play(noir, t, card!.uid, enc(t).enemies[0]!.uid), { t: "chooseCard", card: beside!.uid }).state;
    expect(view(pitch(s)).hand.every((h) => h.struck?.join() === "boot")).toBe(true);
  });
});

describe("What you hear on the Wire Chief's line", () => {
  it("is yours when you close the case with him on it, and not when you beat him", () => {
    const s = edit(start(noir, { case: "the_wire_chief", deck: Array<string>(14).fill("jab") }), (x) => {
      x.run.hp = 999;
      for (const e of enc(x).enemies) if (e.enemy === "cyril_voss") (e as { hp: number }).hp = 1;
    });
    const him = enc(s).enemies.find((e) => e.enemy === "cyril_voss")!.uid as number;
    const t = play(noir, s, uidOf(s, "jab"), him);
    expect(t.screen.screen).toBe("reward");
    expect(JSON.stringify(t.screen)).not.toContain('"lead"');
  });
});

describe("Crates Off the Molly B.", () => {
  const JABS = Array<string>(14).fill("jab");
  const under = (x: GameState): string | undefined => view(x).enemies.find((e) => e.traits?.some((y) => y.id === "under_the_hook"))?.name;

  it("brings a crate down on whoever the hook is over as your turn ends, and swings along the row, to you and round again", () => {
    const s = start(noir, { case: "crates_off_the_molly_b", deck: JABS });
    const names = view(s).enemies.map((e) => e.name);
    expect(under(s)).toBe(names[0]);
    const one = pitch(s);
    expect(view(one).enemies[0]!.hp).toBe(view(s).enemies[0]!.hp - 12);
    expect(under(one)).toBe(names[1]);
    // Past the last of them it is over you, and after you the nearest.
    let t = one;
    for (let i = 0; i < 6 && under(t) !== undefined; i++) t = pitch(well(t));
    const hit = pitch(well(t));
    expect(under(t)).toBeUndefined();
    expect(t.run.maxHp - hit.run.hp).toBeGreaterThanOrEqual(12);
    expect(under(hit)).toBe(view(hit).enemies[0]!.name);
  });

  it("swings one further for a step you fill", () => {
    const s = nearly(start(noir, { case: "crates_off_the_molly_b", deck: JABS }), 0);
    const names = view(s).enemies.map((e) => e.name);
    const t = pitch(s, "jab");
    expect(view(t).enemies.map((e) => e.hp).slice(0, 2)).toEqual([view(s).enemies[0]!.hp, view(s).enemies[1]!.hp - 12]);
    // The second of two, and then it is you.
    expect([names.length, under(t)]).toEqual([2, undefined]);
  });

  // Regression (a player, 2026-12-24): the sign over an Exposed man said 12, and he lost 18.
  it.each([["as he stands", 0, 0], ["Exposed", 2, 0], ["behind Block", 0, 5], ["Exposed behind Block", 1, 7]] as const)("says over a man what he will lose: %s", (_, exposed, block) => {
    const s = edit(start(noir, { case: "crates_off_the_molly_b", deck: JABS }), (x) => { const he = enc(x).enemies[0]!; (he.statuses as { exposed: number }).exposed = exposed; he.block = block; });
    const he = view(s).enemies[0]!;
    const lost = he.hp - view(pitch(s)).enemies[0]!.hp;
    expect(he.traits!.find((t) => t.id === "under_the_hook")!.n).toBe(lost);
    expect(signNow(s).sign.n).toBe(lost);
  });

  it("says over you what comes at you, before your Block", () => {
    let s = start(noir, { case: "crates_off_the_molly_b", deck: JABS });
    for (let i = 0; i < 6 && under(s) !== undefined; i++) s = pitch(well(s));
    const n = (exposed: number) => signNow(edit(s, (x) => void ((x.screen as { enc: { player: { statuses: { exposed: number } } } }).enc.player.statuses.exposed = exposed))).sign.n;
    expect([n(0), n(1)]).toEqual([12, 18]);
  });

  // Regression (a player, 2026-12-23): "The hook is over you" stood by a pitch that closed the case, and the crate fell on a Torpedo.
  it("says in the plan whom this pitch's crate comes down on, a step it fills counted", () => {
    const s = nearly(start(noir, { case: "crates_off_the_molly_b", deck: JABS }), 0);
    const over = (payload: string) => endTurnPlan(noir, s, payload)!.mech!.find((e) => e.ev === "crate")!.about;
    const [first, second] = view(s).enemies;
    expect(over("")).toMatchObject({ foe: first!.uid, own: { now: { short: `The hook is over ${first!.name}` } } });
    expect(over(spendPayload([uidOf(s, "jab") as never], false))).toMatchObject({ foe: second!.uid, own: { now: { sign: { who: second!.uid } } } });
  });
});

/** The rule's sign and its words now: struck out where it has nothing to say this turn. */
const signNow = (s: GameState) => (view(s).mech!["case"] as { says: { short: string; sign: { off?: true; n?: number | string } } }).says;

// Regression (a player, 2026-12-23): what a room's rule does stood by END TURN on turns it did nothing.
describe("a rule's sign is struck out while it does nothing", () => {
  it("the Mayor's Special: with nobody left to clap", () => {
    const s = start(noir, { case: "the_mayors_special", deck: Array<string>(12).fill("jab") });
    expect(signNow(s).sign.off).toBeUndefined();
    const alone = edit(s, (x) => { enc(x).enemies = enc(x).enemies.filter((e) => !["bandsman", "committee_lady", "well_wisher"].includes(e.enemy)); });
    expect([signNow(alone).sign.off, signNow(alone).short]).toEqual([true, "Nobody is clapping"]);
  });
});

describe("The Mayor's Special", () => {
  const CROWD = ["bandsman", "committee_lady", "well_wisher"];
  const clapping = (x: GameState): number => here(x).filter((e) => CROWD.includes(e)).length;
  const steps = (x: GameState) => enc(x).progress.beats.flatMap((b) => b.steps);
  const well = (x: GameState): GameState => edit(x, (y) => { y.run.hp = y.run.maxHp = 500; });
  /** On Hard, a turn in: three clap, the gun car is behind you and the book is a symbol from read. */
  const crowded = (): GameState => {
    const s = well(end(noir, start(noir, { case: "the_mayors_special", difficulty: "hard", deck: ["snoop", ...Array<string>(4).fill("jab"), "snoop", ...Array<string>(4).fill("jab"), ...Array<string>(20).fill("snoop")] })));
    return edit(s, (x) => { const [car, book] = steps(x) as unknown as { filled: boolean; placed: number; def: { goals: { count: number }[] } }[]; car!.filled = true; book!.placed = book!.def.goals[0]!.count - 1; });
  };
  /** What the turn's end that reads the book does to Hale before anybody acts: every hit he takes. */
  const read = (s: GameState) => act(noir, s, { t: "endTurn", payload: spendPayload([cardUid(uidOf(s, "snoop"))], false) });

  it("turns everyone clapping on him as the book is read, one after another, 50 each on Hard, and all of them are off the train", () => {
    const s = crowded();
    expect(clapping(s)).toBe(3);
    const hale = man(s, "mayor_hale_special")!;
    const { state, events } = read(s);
    const blows = flatEvents(events).flatMap((e) => (e.e === "hit" && e.target.unit === "enemy" && e.target.uid === hale.uid ? [e.amount] : []));
    expect(blows).toEqual([50, 50, 50]);
    expect(hpOf(state, "mayor_hale_special")).toBe(hale.hp - 150);
    expect(clapping(state)).toBe(0);
    // Each is an act of his own: he hits, and he is gone before the next one turns.
    const acts = (list: readonly LogEntry[]): EventBlock[] => list.flatMap((x) => (!("block" in x) ? [] : x.block === "enemyAct" && x.actor !== undefined ? [x] : acts(x.children)));
    expect(acts(events).map((b) => [b.actor, flatEvents([b]).filter((e) => e.e === "hit" || e.e === "defeated").map((e) => e.e)]))
      .toEqual(s.screen.screen === "encounter" ? s.screen.enc.enemies.filter((e) => CROWD.includes(e.enemy)).map((e) => [e.uid, ["hit", "defeated"]]) : []);
    expect(signNow(state)).toMatchObject({ short: "Nobody is clapping", sign: { off: true } });
  });

  it("gets nothing out of one you have put down, and closes where he falls to the crowd, whoever of them is still to turn", () => {
    const s = crowded();
    const one = play(noir, weak(s, "bandsman"), uidOf(s, "jab"), man(s, "bandsman")!.uid as number);
    expect(hpOf(read(one).state, "mayor_hale_special")).toBe(hpOf(one, "mayor_hale_special") - 100);
    const near = edit(s, (x) => { man(x, "mayor_hale_special")!.hp = 60; for (const y of steps(x).slice(0, -1)) (y as { filled: boolean }).filled = y.key !== "into_his_own_microphone"; });
    const over = read(near).state;
    expect(over.run.lastEncounter).toMatchObject({ result: "victory" });
  });

  it("puts 9 on his speech for each one clapping, and nothing for the Torpedo, and says so on him", () => {
    let s = crowded();
    for (let t = 0; t < 4 && man(s, "mayor_hale_special")!.intent?.action !== "speech_to_the_folks"; t++) s = well(end(noir, s));
    const speech = (x: GameState): number => view(x).enemies.find((e) => (e.enemy as string) === "mayor_hale_special")!.intent!.parts.flatMap((p) => (p.part === "hit" ? [p.perHit] : []))[0]!;
    const n = clapping(s);
    expect(n).toBeGreaterThan(2);
    expect(here(s)).toContain("torpedo");
    expect(speech(s)).toBe(11 + 9 * n);
    expect(speech(edit(s, (x) => { enc(x).enemies = enc(x).enemies.filter((e) => (e.enemy as string) !== "torpedo"); }))).toBe(11 + 9 * n);
    expect(speech(edit(s, (x) => { enc(x).enemies = enc(x).enemies.filter((e) => (e.enemy as string) !== "bandsman"); }))).toBe(11 + 9 * (n - 1));
    expect(traits(s, "mayor_hale_special")).toEqual(["loves_a_crowd"]);
    expect(view(s).enemies.find((e) => (e.enemy as string) === "mayor_hale_special")!.traits![0]!.says).toBe("His speech is 9 more for each one clapping.");
  });

  it("has somebody get on every turn, two of them at most, and nobody once the book is read", () => {
    let s = well(start(noir, { case: "the_mayors_special", deck: Array<string>(16).fill("jab") }));
    const wishers = (x: GameState): number => here(x).filter((e) => e === "well_wisher").length;
    const seen = [wishers(s)];
    for (let t = 0; t < 3; t++) { s = well(end(noir, s)); seen.push(wishers(s)); }
    expect(seen).toEqual([0, 1, 2, 2]);
    let after = well(read(crowded()).state);
    for (let t = 0; t < 3; t++) { expect(clapping(after)).toBe(0); after = well(end(noir, after)); }
  });

  it("says its line, what else there is to know, and who is clapping", () => {
    const told = noir.rules.mechanics.defining.narrate!(view(crowded()).mech!["case"]!, wordsOf(noir));
    expect(told[0]).toBe("The odd rule here: Read them the paymaster's book, and everyone clapping turns on him: 50 each. Until then each of them mends him 8 and puts 9 on his speech. 3 clapping.");
    expect(view(crowded()).beats[1]!.steps[0]!.onFill).toContain("everyone clapping turns on him for 50 each and leaves");
  });

  // A run saved before the train stopped at every halt was about to roll on, and the halt is what it does there now.
  it("goes on with a fight saved while the train was rolling", () => {
    const s = edit(start(played, { case: "the_mayors_special", deck: Array<string>(16).fill("jab") }), (x) => { (x as { contentHash: string }).contentHash = "before"; enc(x).scene.intent = { ...enc(x).scene.intent!, action: actionId("rolling") }; });
    const on = continueRetired(played, s)!;
    expect(enc(on).scene.intent!.action).toBe("a_halt");
  });
});

describe("Knock Three Times", () => {
  /** What the knock that is open can still be. */
  const left = (x: GameState): readonly string[] => { const g = enc(x).progress.beats.flatMap((b) => b.steps).find((y) => !y.filled)!.def.goals[0]!; return g.goal === "symbols" ? g.accepts : []; };
  const filled = (x: GameState): number => enc(x).progress.beats.flatMap((b) => b.steps).filter((y) => y.filled).length;
  const swing = (x: GameState): number => view(x).incoming.total;
  const deck = ["snoop", "jab", "duck", "sweet_talk", "clipping", ...Array<string>(9).fill("jab")];

  it("tries every symbol you pitch, crosses off the wrong ones and adds to his swing, and opens one knock a turn at most", () => {
    for (let at = 0; at < 12; at++) {
      const s = edit(start(noir, { case: "knock_three_times", deck }), (x) => void ((x.run as { seed: number }).seed = 100 + at));
      const t = pitch(s, "snoop", "duck");
      expect(filled(t)).toBeLessThanOrEqual(1);
      const gone = filled(t) === 1 ? null : 5 - left(t).length;
      if (gone !== null) {
        expect(gone).toBe(2);
        expect(left(t)).not.toContain("lens");
        expect(left(t)).not.toContain("key");
        expect(swing(t)).toBe(swing(s) + 2 * 2);
      }
    }
  });

  it("wants one of the five each time, whichever is left when four are crossed off", () => {
    let s = start(noir, { case: "knock_three_times", deck: Array<string>(14).fill("snoop") });
    // A lens and nothing else: the lens is right or crossed off, and never tried again on the same knock.
    s = pitch(s, "snoop");
    const after = pitch(s, "snoop");
    if (filled(s) === 0) expect([filled(after), left(after)]).toEqual([0, left(s)]);
    const last = edit(s, (x) => { const st = enc(x).progress.beats.flatMap((b) => b.steps).find((y) => !y.filled)!; (st as { def: unknown }).def = { ...st.def, goals: [{ goal: "symbols", count: 1, accepts: ["lens"] }] }; });
    expect(filled(pitch(last, "snoop"))).toBe(filled(last) + 1);
  });

  // A Stool Pigeon filled 6 and had the door open on turn 1 (played 2026-12-23).
  it("takes a card that fills as the turn's one knock, however much it fills", () => {
    const s = start(noir, { case: "knock_three_times", deck: Array<string>(14).fill("stool_pigeon") });
    // Regression (2026-12-24): the card said 6 all the same, and 6 again with the knock made.
    const says = (x: GameState): string => view(x).hand.find((c) => c.card === "stool_pigeon")!.text;
    expect(says(s)).toContain("Fill 1.");
    const one = play(noir, s, uidOf(s, "stool_pigeon"));
    expect(filled(one)).toBe(1);
    expect(says(one)).toContain("Fill 0.");
    expect(filled(play(noir, one, uidOf(one, "stool_pigeon")))).toBe(1);
    expect(filled(pitch(one, "stool_pigeon"))).toBe(1);
    const next = pitch(one);
    expect(filled(play(noir, next, uidOf(next, "stool_pigeon")))).toBe(2);
  });

  it("counts his head on the door as the knock that is open, sends out the next man, and opens on the third", () => {
    const jabs = Array<string>(14).fill("jab");
    const beat = (x: GameState): GameState => play(noir, weak(x, "the_owls_doorman"), uidOf(x, "jab"), man(x, "the_owls_doorman")!.uid as number);
    const one = beat(start(noir, { case: "knock_three_times", deck: jabs }));
    expect([filled(one), here(one), hpOf(one, "the_owls_doorman")]).toEqual([1, ["the_owls_doorman"], 34]);
    // He has only just come out, and swings at nobody this turn.
    expect(swing(one)).toBe(0);
    const three = beat(beat(one));
    expect(three.run.lastEncounter).toMatchObject({ result: "victory", way: "cracked" });
  });

  it("shows nobody what the door wants before it is tried", () => {
    // Two doors that want different things look the same with the same cards laid down.
    const s = start(noir, { case: "knock_three_times", deck });
    const looks = [1, 2, 3, 4, 5].map((n) => JSON.stringify(view(edit(s, (x) => void ((x.run as { seed: number }).seed = n))).incoming));
    expect(new Set(looks).size).toBe(1);
  });
});

describe("Yes or No, Mr. Sloane", () => {
  const s = start(noir, { case: "yes_or_no", deck: ["snoop", "clipping", ...Array<string>(12).fill("snoop")] });

  it("counts a card's one symbol twice, and a card with more as it is", () => {
    expect(view(s).hand.map((h) => h.symbols.length)).toEqual([2, 2, 2, 2, 2]);
    expect(caseShape(pitch(s, "snoop"))[0]!.split("/")[0]).toBe("2");
    expect(caseShape(pitch(s, "clipping"))[0]!.split("/")[0]).toBe("2");
  });

  const lost = (from: GameState, x: GameState): number => from.run.hp - x.run.hp;
  /** Whole, and without the deputies: what is lost is his alone. */
  const alone = (x: GameState): GameState => edit(well(x), (y) => { enc(y).enemies = enc(y).enemies.filter((e) => e.enemy === "alden_rooke"); });
  const MIXED = Array.from({ length: 20 }, (_, i) => (i % 2 === 0 ? "snoop" : "clipping"));
  const EACH = 6, ON_HARD = 10;

  it("swings for every different symbol you pitched, and for nothing else", () => {
    expect([lost(s, end(noir, s)), lost(s, pitch(s, "snoop")), lost(s, pitch(s, "snoop", "clipping"))]).toEqual([0, EACH, 2 * EACH]);
  });

  it("takes silence for an answer from turn 2 on, and forgets what you said the turn before", () => {
    const t = alone(pitch(start(noir, { case: "yes_or_no", deck: MIXED }), "clipping"));
    expect([lost(t, end(noir, t)), lost(t, pitch(t, "snoop")), lost(t, pitch(t, "snoop", "clipping"))]).toEqual([EACH, EACH, 2 * EACH]);
  });

  it("waits a turn on Regular and asks at once on Hard, where silence is free on the first turn only", () => {
    const [easy, hard] = (["regular", "hard"] as const).map((difficulty) => start(played, { case: "yes_or_no", deck: MIXED, difficulty })) as [GameState, GameState];
    expect(lost(easy, pitch(easy, "snoop"))).toBe(0);
    expect([lost(hard, end(played, hard)), lost(hard, pitch(hard, "snoop"))]).toEqual([0, ON_HARD]);
    const t = alone(end(played, hard));
    expect(lost(t, end(played, t))).toBe(ON_HARD);
  });

  it("gets his question in on Hard as the last step fills, and not once he is down", () => {
    const deck = Array.from({ length: 20 }, (_, i) => (i % 2 === 0 ? "snoop" : "jab"));
    /** The first question answered, and one symbol wanting on the second. */
    const last = (difficulty: "regular" | "hard"): GameState => alone(edit(pitch(nearly(start(noir, { case: "yes_or_no", deck, difficulty }), 0), "snoop"), (x) => { const st = enc(x).progress.beats[1]!.steps[0]! as { placed: number; def: { goals: readonly unknown[] } }; const g = st.def.goals[0] as { count: number; hardCount?: number }; st.placed = (difficulty === "hard" ? g.hardCount ?? g.count : g.count) - 1; }));
    for (const [difficulty, hits] of [["regular", []], ["hard", [ON_HARD]]] as const) {
      const t = last(difficulty);
      const r = act(noir, t, { t: "endTurn", payload: spendPayload([cardUid(uidOf(t, "jab"))], false) });
      expect([caseShape(r.state), flatEvents(r.events).filter((e) => e.e === "hit").map((e) => e["amount"])], difficulty).toEqual([["ended"], hits]);
    }
    const t = weak(last("hard"), "alden_rooke");
    expect(caseShape(play(noir, t, uidOf(t, "jab"), man(t, "alden_rooke")!.uid as number))).toEqual(["ended"]);
  });
});

describe("The Old Man's Last Box", () => {
  const s = start(noir, { case: "the_old_mans_last_box", deck: Array<string>(14).fill("snoop") });
  const box = (x: GameState): string => caseShape(x)[0]!;
  const size = Number(box(s).split("/")[1]);

  it("drops the pins when the box is not open as the turn ends, all but one more each time", () => {
    const once = pitch(s, "snoop", "snoop");
    expect(box(once)).toBe(`1/${size}`);
    expect(box(pitch(once, "snoop", "snoop"))).toBe(`2/${size}`);
    expect(box(end(noir, once))).toBe(`1/${size}`);
    expect(box(end(noir, s))).toBe(`0/${size}`);
  });

  // The test players stood here for 750 turns with a deck that could never pitch enough at once (2026-12-22).
  it("opens for any deck in the end", () => {
    let t = s;
    for (let i = 0; i < size && t.screen.screen === "encounter"; i++) t = pitch(edit(t, (y) => void (y.run.hp = 70)), "snoop");
    expect(t.screen.screen).not.toBe("encounter");
  });
});

/** What each of them is about to do. */
const shows = (s: GameState): string[] => enc(s).enemies.map((e) => e.intent?.action as string);
const energyOf = (s: GameState): number => enc(s).player.energy;

describe("The Roxy", () => {
  const s = start(noir, { case: "the_roxy", deck: Array<string>(12).fill("jab") });

  it("lets a man see you once the picture is down to his number, whatever you have done to him", () => {
    const long = start(noir, { case: "the_roxy", deck: Array<string>(28).fill("jab") });
    const left = (x: GameState): number => enc(x).piles.unseen.length + enc(x).piles.window.length;
    expect([left(long), shows(long)]).toEqual([23, Array(4).fill("looks_for_you")]);
    expect(shows(play(noir, long, view(long).hand[0]!.uid as number, 2))).toEqual(Array(4).fill("looks_for_you"));
    // Four run by between the turns and you draw five: 14, and the first man's number is 15.
    const t = end(noir, long);
    expect([left(t), enc(t).piles.discard.length, shows(t)]).toEqual([14, 9, ["flashlight", "looks_for_you", "looks_for_you", "looks_for_you"]]);
    expect([traits(t, "roxy_dick"), traits(t, "roxy_torpedo")]).toEqual([[], ["cant_see_you"]]);
    expect(end(noir, t).run.hp).toBe(t.run.hp - 7);
  });

  it("puts the lights up for good on the draw that takes the last card, though the discards are shuffled in at once", () => {
    // Twelve cards: five, four run by, and the second hand takes the three that are left.
    const t = well(end(noir, s));
    expect(enc(t).piles.unseen.length + enc(t).piles.window.length).toBeGreaterThan(0);
    expect(shows(t)).toEqual(["flashlight", "shoots", "flashlight", "shoots"]);
    const u = end(noir, t);
    expect(u.run.hp).toBe(t.run.hp - 26);
    expect(shows(u)).toEqual(shows(t));
  });
});

describe("Air", () => {
  const s = start(noir, { case: "air", deck: Array<string>(20).fill("duck") });

  it("gives you one tank for the whole dive", () => {
    expect(energyOf(s)).toBe(10);
    const t = play(noir, s, 1);
    expect(energyOf(t)).toBe(9);
    expect(energyOf(end(noir, t))).toBe(9);
  });

  it("opens the way up at the first deck, and pays by how deep you went", () => {
    expect(enc(s).progress.optional).toBeNull();
    const t = pitch(s, "duck", "duck");
    expect(caseShape(t)[0]).toBe("done");
    expect(enc(t).progress.optional).not.toBeNull();
    expect(accepted(noir, t, { t: "endTurn", payload: `${view(t).hand[0]!.uid as number}:opt` })).toBe(true);
  });

  it("takes a turn to go up, with the divers still at you, and you did not beat them by it", () => {
    const t = pitch(s, "duck", "duck");
    const swings = view(t).incoming.total;
    expect(swings).toBeGreaterThan(0);
    const up = end(noir, t, [uidOf(t, "duck")], true);
    expect([up.run.lastEncounter?.result, up.run.lastEncounter?.way]).toEqual(["victory", "cracked"]);
    expect([up.run.hp, up.run.byFists ?? 0]).toEqual([t.run.hp - swings + 5, 0]);
  });

  it("never comes up on a symbol the wreck has no use for, unless you put it there", () => {
    const deep = pitch(start(noir, { case: "air", deck: Array<string>(20).fill("roundhouse") }), "roundhouse", "roundhouse");
    expect(caseShape(deep)).toEqual(["done", "0/4", "0/4"]);
    const spent = pitch(deep, "roundhouse");
    expect([caseShape(spent)[1], spent.run.lastEncounter]).toEqual(["0/4", null]);
  });

  it("runs out for whoever stays down, with nobody left there and air to spare every turn", () => {
    const alone = (relics: string[], done: boolean): GameState =>
      edit(start(noir, { case: "air", deck: Array<string>(20).fill("duck"), relics }), (x) => {
        enc(x).enemies = [];
        enc(x).waves = [];
        if (done) (enc(x).progress.beats[0]!.steps[0] as { filled: boolean }).filled = true;
      });
    const wait = (t: GameState): GameState => { let n = t; while (n.screen.screen === "encounter" && enc(n).turn < 40) n = end(noir, n); return n; };
    // The turns of a dive take nothing, and the one before the first that does says so.
    let t = alone([], true);
    while (enc(t).turn < 7) t = end(noir, t);
    expect([energyOf(t), byEndTurn(t)]).toEqual([10, "10 energy, next turn takes 1"]);
    expect(energyOf(end(noir, end(noir, t)))).toBe(7);
    // A pair of dark glasses gives 1 energy a turn, and he comes up all the same: paid for what he saw, and for nothing where he saw nothing.
    const up = wait(alone(["smoked_glasses"], true));
    expect([up.run.lastEncounter?.result, up.run.gold > 0]).toEqual(["victory", true]);
    expect(wait(alone(["smoked_glasses"], false)).run.lastEncounter?.way).toBe("unpaid");
  });

  it("closes nothing when the divers are down", () => {
    const punch = weak(start(noir, { case: "air", deck: Array<string>(20).fill("jab") }), "pier_diver");
    expect(play(noir, punch, 1, 1).run.lastEncounter).toBeNull();
  });
});

describe("Everybody Sit Down", () => {
  const s = start(noir, { case: "everybody_sit_down", deck: Array<string>(20).fill("jab") });
  /** Everything said but the name. */
  const ready = (x: GameState): GameState => edit(x, (d) => { for (const st of enc(d).progress.beats[0]!.steps) (st as { filled: boolean }).filled = true; });

  it("has everybody in a chair but for a turn in which one of them is hit", () => {
    const t = end(noir, s);
    expect(shows(t)).toEqual(Array(5).fill("sits"));
    const hit = play(noir, t, view(t).hand[0]!.uid as number, 3);
    expect(shows(hit)).toEqual(["his_black_bag", "a_golf_club", "the_decanter", "a_riding_crop", "the_poker"]);
    const next = end(noir, hit);
    expect(next.run.hp).toBe(hit.run.hp - 30);
    expect(shows(next)).toEqual(shows(t));
  });

  it("keeps them in their chairs when it is a habit in play that hurts them", () => {
    const h = start(noir, { case: "everybody_sit_down", deck: ["connections", ...Array<string>(19).fill("jab")] });
    const t = end(noir, play(noir, h, view(h).hand.find((x) => (x.card as string) === "connections")!.uid as number));
    expect(hpOf(t, "julian_voorhees")).toBeLessThan(hpOf(h, "julian_voorhees"));
    expect(shows(t)).toEqual(Array(5).fill("sits"));
  });

  it("lets him fire before the case is over, for more the longer you talked", () => {
    const t = ready(end(noir, s));
    const over = pitch(t, "jab", "jab");
    // A closed case mends 5.
    expect([over.run.lastEncounter?.result, over.run.hp]).toEqual(["victory", t.run.hp - 26 + 5]);
  });

  it("has everybody up for good once dinner is served", () => {
    let t = s;
    for (let i = 0; i < 3; i++) t = end(noir, t);
    expect([view(t).turn, shows(t)]).toEqual([4, Array(5).fill("sits")]);
    for (let i = 0; i < 2; i++) {
      t = end(noir, t);
      expect(shows(t)).toEqual(["his_black_bag", "a_golf_club", "the_decanter", "a_riding_crop", "the_poker"]);
    }
  });

  it("is over at once with nobody left to fire", () => {
    const t = play(noir, weak(ready(end(noir, s)), "julian_voorhees"), 6, 5);
    const over = pitch(t, "jab", "jab");
    expect(over.run.lastEncounter?.result).toBe("victory");
  });
});

describe("Both Sides of the Street", () => {
  const s = start(noir, { case: "both_sides_of_the_street", deck: Array<string>(20).fill("jab") });
  /** The second turn, with the truck stopped on the first. */
  const t2 = pitch(nearly(s, 1), "jab");
  const who = (x: GameState): Record<string, number> => Object.fromEntries(enc(x).enemies.map((e) => [e.cast ?? (e.enemy as string), e.hp]));

  it("has each man swing at the one across from him, and nobody at you", () => {
    const t = t2;
    expect(shows(t)).toEqual(["picket_sign_moss", "picket_sign_crane", "axe_handle_stan_novak", "axe_handle_big_joe_kral"]);
    const u = end(noir, t);
    expect(u.run.hp).toBe(t.run.hp);
    expect(who(u)).toMatchObject({ Moss: who(t)["Moss"]! - 10, Crane: who(t)["Crane"]! - 10, "Stan Novak": who(t)["Stan Novak"]! - 10, "Big Joe Kral": who(t)["Big Joe Kral"]! - 10 });
  });

  it("has a truck come on at you and the strikers, harder each turn, until it is stopped", () => {
    expect([view(s).incoming.total, byEndTurn(s)]).toEqual([5, "The truck is coming"]);
    const t = end(noir, s);
    expect([t.run.hp, who(t)["Stan Novak"]]).toEqual([s.run.hp - 5, who(s)["Stan Novak"]! - 5 - 10]);
    expect(view(t).incoming.total).toBe(10);
    const stopped = pitch(nearly(t, 1), "jab");
    expect([stopped.run.hp, byEndTurn(stopped)]).toEqual([t.run.hp, "A Special you hit comes for you"]);
  });

  it("brings the Special you hit for you, this turn only", () => {
    const t = t2;
    const hit = play(noir, t, view(t).hand[0]!.uid as number, 3);
    expect(shows(hit)[2]).toBe("comes_for_you");
    const u = end(noir, hit);
    expect([u.run.hp, who(u)["Stan Novak"]]).toEqual([hit.run.hp - 10, who(hit)["Stan Novak"]]);
    expect(shows(u)[2]).toBe("axe_handle_stan_novak");
  });

  it("shows the swing a man is about to take, not the one he turns to after it", () => {
    const t = edit(t2, (x) => void (enc(x).enemies[1]!.hp = 1));
    const crane = endTurnPlan(noir, t, spendPayload([], false))!.actors[3]!;
    expect([crane.intent!.name, crane.hits]).toEqual(["Axe Handle", 0]);
    const u = end(noir, t);
    expect([u.run.hp, who(u)["Big Joe Kral"], shows(u)[2]]).toEqual([t.run.hp, undefined, "comes_for_you"]);
  });

  it("closes the line up as men fall, and is over with the police off the street and nobody left to come", () => {
    let t = t2;
    t = play(noir, edit(t, (x) => void (enc(x).enemies[2]!.hp = 1)), view(t).hand[0]!.uid as number, 3);
    expect(shows(t)).toEqual(["picket_sign_crane", "picket_sign_crane", "axe_handle_stan_novak"]);
    t = edit(t, (x) => { enc(x).enemies[2]!.hp = 1; for (const w of enc(x).waves) w.came = 1; });
    expect(play(noir, t, view(t).hand[0]!.uid as number, 4).run.lastEncounter?.result).toBe("victory");
  });
});

describe("The Night Exchange", () => {
  const s = start(noir, { case: "the_night_exchange", deck: Array<string>(20).fill("snoop") });
  const rang = (x: GameState): string[] => x.run.flags.map(String).filter((f) => f.startsWith("crown_hill_rang"));

  it("lights three lines a turn, and those of the turn go dead as it ends", () => {
    const t = end(noir, s);
    expect(caseShape(t).slice(0, 3)).toEqual(["done", "done", "done"]);
    expect(view(t).turn).toBe(2);
    // Two lenses take Crown Hill's call, so nobody is sent for.
    const heard = pitch(t, "snoop", "snoop");
    expect(rang(heard)).toEqual([]);
    expect(rang(end(noir, t))).toEqual(["crown_hill_rang_for_the_midpoint"]);
  });

  it("hits you for each line left ringing, those of the last turn too", () => {
    const t = end(noir, s);
    expect(view(t).incoming.total).toBe(24);
    expect(pitch(t, "snoop", "snoop").run.hp).toBe(t.run.hp - 16);
    let u = t;
    for (let i = 0; i < 3; i++) u = end(noir, well(u));
    const { hp, maxHp } = end(noir, well(u)).run;
    expect(hp).toBe(maxHp - 24 + noir.content.economy.healAfterCase.regular);
  });

  it("tells the page which lines went dead", () => {
    const r = step(noir, s, { t: "endTurn", payload: "" });
    if (!r.ok) throw new Error(r.rejected.reason);
    expect(foldEvents(projectView(s), r.events)).toEqual(projectView(r.state));
  });

  it("is five turns long, whatever you answer", () => {
    let t = s;
    for (let i = 0; i < 4; i++) t = well(end(noir, t));
    expect(t.run.lastEncounter).toBeNull();
    expect(end(noir, t).run.lastEncounter?.result).toBe("victory");
  });
});

describe("The Judge's Private Bottle", () => {
  const s = start(noir, { case: "the_judges_private_bottle", deck: Array<string>(20).fill("sweet_talk") });

  it("asks one less for each Drunk you are, and one more again as it wears off", () => {
    expect(caseShape(s)).toEqual(["0/16"]);
    const t = play(noir, s, uidOf(s, "good_scotch"));
    expect(caseShape(t)).toEqual(["0/14"]);
    const u = pitch(t, "sweet_talk", "sweet_talk");
    const drunk = enc(u).player.drunk;
    expect(caseShape(u)).toEqual([`2/${16 - drunk}`]);
  });

  it("has a nephew on his feet again after one turn on the floor, with half his health", () => {
    const t = start(noir, { case: "the_judges_private_bottle", deck: Array<string>(20).fill("jab") });
    const hit = play(noir, weak(t, "judges_nephew_1"), uidOf(t, "jab"), man(t, "judges_nephew_1")!.uid as number);
    const lies = end(noir, hit);
    const up = end(noir, lies);
    expect([hit, lies, up].map((x) => man(x, "judges_nephew_1")?.hp)).toEqual([undefined, undefined, 18]);
  });

  it("is over with nothing signed once he has poured the last glass", () => {
    let t = s;
    while (t.screen.screen === "encounter") t = pitch(t);
    expect([t.run.lastEncounter?.way, t.run.lastEncounter?.turns, t.run.gold]).toEqual(["unpaid", 5, s.run.gold]);
  });
});

describe("Bread over the Wall", () => {
  const s = start(noir, { case: "bread_over_the_wall", deck: Array<string>(20).fill("jab") });

  it("puts the bread in your hand, and draws you what room it leaves once the guard has had one", () => {
    expect([held(s, "loaf_of_bread"), held(s, "jab")]).toEqual([6, 4]);
    const t = pitch(s, "loaf_of_bread", "loaf_of_bread");
    expect([held(t, "loaf_of_bread"), held(t, "jab")]).toEqual([3, 2]);
    expect(enc(t).progress.optional).toBeNull();
  });

  it("stays open for somebody who comes in with a symbol already spent", () => {
    const t = start(noir, { case: "bread_over_the_wall", deck: Array<string>(20).fill("jab"), relics: ["press_card"] });
    expect([t.run.lastEncounter, enc(t).turn]).toEqual([null, 1]);
  });

  it("lets you go with three over, and gives what the guard took back when he goes down", () => {
    const t = pitch(s, "loaf_of_bread", "loaf_of_bread");
    expect(held(play(noir, weak(t, "gate_guard"), uidOf(t, "jab"), man(t, "gate_guard")!.uid as number), "loaf_of_bread")).toBe(4);
    const u = pitch(t, "loaf_of_bread", "loaf_of_bread");
    expect(enc(u).progress.optional?.def.name).toBe("Walk away");
    const off = end(noir, u, [uidOf(u, "jab")], true).run;
    expect([off.lastEncounter?.result, off.lastEncounter?.way, off.byFists ?? 0]).toEqual(["victory", "cracked", 0]);
  });
});

describe("Too Heavy", () => {
  const s = start(noir, { case: "too_heavy", deck: Array<string>(20).fill("jab") });
  const weighs = (x: GameState): number => view(x).incoming.total;

  it("hits you for what the boat weighs, less for a card thrown over and for the crate", () => {
    expect(weighs(s)).toBe(24);
    let t = play(noir, s, uidOf(s, "over_the_side"));
    for (let i = 0; i < 2; i++) t = act(noir, t, { t: "chooseCard", card: cardUid(uidOf(t, "jab")) }).state;
    expect(weighs(t)).toBe(20);
    const u = edit(end(noir, t), (x) => { enc(x).enemies.splice(1, 1); enc(x).enemies[0]!.hp = 1; });
    expect(held(u, "over_the_side")).toBe(1);
    expect(weighs(play(noir, u, uidOf(u, "jab"), man(u, "ferry_bootlegger")!.uid as number))).toBe(16);
  });
});

describe("Dutch Albrecht's Funeral", () => {
  const s = start(noir, { case: "dutch_albrechts_funeral", deck: Array<string>(10).fill("sweet_talk").concat(Array<string>(10).fill("jab")) });
  const ones = (x: GameState): string[] => shows(x).slice(0, 4);

  it("sends all four at you on a turn you hit one", () => {
    expect(ones(s)).toEqual(Array(4).fill("mourns"));
    const t = end(noir, end(noir, s));
    expect(ones(play(noir, t, uidOf(t, "jab"), 1))).toEqual(["comes_for_you_shooting", "comes_for_you_swinging", "comes_for_you_shooting", "comes_for_you_swinging"]);
  });

  it("sets the two gangs on each other with three Shaken on one man", () => {
    let t = play(noir, s, uidOf(s, "sweet_talk"), 2);
    expect(ones(t)).toEqual(Array(4).fill("mourns"));
    t = play(noir, t, uidOf(t, "sweet_talk"), 2);
    expect(ones(t)).toEqual(["lets_him_have_it_tully", "the_kneeler_lefty", "lets_him_have_it_big_ned", "the_kneeler_mr_schultz"]);
    const u = end(noir, t);
    // Cousin Otto swings all the same.
    expect([u.run.hp, hpOf(u, "dutchs_torpedo")]).toEqual([t.run.hp - 8, hpOf(t, "dutchs_torpedo") - 6]);
  });

  const jabs = start(noir, { case: "dutch_albrechts_funeral", deck: Array<string>(14).fill("jab") });
  const COMES = ["comes_for_you_shooting", "comes_for_you_swinging", "comes_for_you_shooting", "comes_for_you_swinging"];
  const off = (x: GameState, uid: number, hp: number, maxHp?: number): GameState => edit(x, (y) => { const e = enc(y).enemies.find((z) => (z.uid as number) === uid)!; e.hp = hp; e.maxHp = maxHp ?? e.maxHp; });

  it("sets them on each other when one card drops a man, and sends them at you when it took two", () => {
    const at = off(jabs, 1, 1);
    const once = play(noir, off(jabs, 1, 5, 5), uidOf(jabs, "jab"), 1);
    expect(ones(once)).toEqual(["the_kneeler_mr_schultz", "lets_him_have_it_tully", "the_kneeler_mr_schultz", "sings_and_swings"]);
    // He was hurt before the card that dropped him, so somebody saw.
    expect(shows(play(noir, at, uidOf(at, "jab"), 1)).slice(0, 3)).toEqual(["comes_for_you_swinging", "comes_for_you_shooting", "comes_for_you_swinging"]);
  });

  it("has Cousin Otto say it was you three times, and then they all come for you, hit or not", () => {
    let t = s;
    for (let i = 0; i < 2; i++) t = well(end(noir, t));
    expect([view(t).turn, ones(t)]).toEqual([3, Array(4).fill("mourns")]);
    expect(ones(end(noir, t))).toEqual(COMES);
  });

  it("has nobody mind a hit on Cousin Otto, and nobody say anything once he is down", () => {
    const otto = man(s, "cousin_otto")!.uid as number;
    let t = play(noir, off(jabs, otto, 5), uidOf(jabs, "jab"), otto);
    expect(ones(t)).toEqual(Array(4).fill("mourns"));
    for (let i = 0; i < 4; i++) t = well(end(noir, t));
    expect(ones(t)).toEqual(Array(4).fill("mourns"));
    // Regression (played on Hard, 2026-12-24): with him dead the sign still said that he has to say it twice more.
    const now = observe(noir, t).screen as unknown as { readonly mech: { readonly case: { readonly now: { readonly left?: unknown; readonly sign: unknown } } } };
    expect([now.mech.case.now.left, now.mech.case.now.sign]).toEqual([undefined, { off: true }]);
  });

  // Regression (played on Hard, 2026-12-24): one card dropped a man who was bleeding, as his sign asked, and they all came.
  it("tells a man's own sign what one card does only while he is unhurt", () => {
    const says = (x: GameState): string => (observe(noir, x).screen as { readonly enemies: readonly { readonly uid: number; readonly traits: readonly { readonly id: string; readonly says: string }[] }[] }).enemies.find((e) => e.uid === 1)!.traits.find((t) => t.id === "wont_go_first")!.says;
    expect(says(jabs)).toContain("one card");
    expect(says(off(jabs, 1, 5))).not.toContain("one card");
  });
});

describe("Rosa Hears Things", () => {
  const s = edit(start(noir, { case: "rosa_hears_things", deck: Array<string>(14).fill("jab") }), (x) => void ([x.run.hp, x.run.gold] = [999, 20]));
  const placed = (x: GameState): number => enc(x).progress.beats.flatMap((b) => b.steps).reduce((n, y) => n + y.placed, 0);

  it("stands everybody on his feet a drink as your turn ends, and each drink puts 1 on the case", () => {
    const n = here(s).length;
    const t = end(noir, s);
    expect([t.run.gold, placed(t)]).toEqual([20 - 2 * n, n]);
  });

  it("stands as many as you can pay for, and none to a man on the floor", () => {
    const poor = end(noir, edit(s, (x) => void (x.run.gold = 3)));
    expect([poor.run.gold, placed(poor)]).toEqual([1, 1]);
    const one = edit(s, (x) => { (enc(x).enemies[0]! as { hp: number }).hp = 1; });
    const t = end(noir, play(noir, one, uidOf(one, "jab"), enc(one).enemies[0]!.uid as number));
    expect([t.run.gold, placed(t)]).toEqual([20 - 2 * (here(s).length - 1), here(s).length - 1]);
  });
});

describe("One of Each", () => {
  const s = edit(start(noir, { case: "one_of_each", deck: Array<string>(14).fill("jab") }), (x) => void (x.run.hp = 999));

  it("has every Repeater on his feet vote as each turn ends, and a man put down has never voted", () => {
    let t = end(noir, end(noir, s));
    expect([byEndTurn(s), byEndTurn(t)]).toEqual(["The living 0, the dead 0", "The living 0, the dead 4"]);
    const him = here(t).findIndex((e) => e === "repeater");
    t = edit(t, (x) => { (enc(x).enemies[him]! as { hp: number }).hp = 1; });
    expect(byEndTurn(play(noir, t, uidOf(t, "jab"), enc(t).enemies[him]!.uid as number))).toBe("The living 0, the dead 2");
  });

  it("strikes a card off your deck when more of the living have voted, and not when the dead have it", () => {
    const paid = (votes: number): boolean => {
      const t = edit(s, (x) => {
        const beats = enc(x).progress.beats;
        for (const y of beats[0]!.steps) (y as { filled: boolean }).filled = true;
        const [a, b] = beats[1]!.steps;
        (a as { filled: boolean }).filled = true;
        (b as { placed: number }).placed = 2;
        (enc(x) as { mech?: unknown }).mech = { case: { [String(enc(x).enemies[1]!.uid)]: votes } };
      });
      const u = pitch(t, "jab");
      return u.screen.screen === "reward" && JSON.stringify(u.screen).includes('"does":"remove"');
    };
    // The two Repeaters vote once more as the turn ends, unless the case is over by then.
    expect([paid(2), paid(8)]).toEqual([true, false]);
  });
});

describe("The Long Drift", () => {
  it("has nobody in it until turn 4, on Hard too", () => {
    let t = start(noir, { case: "the_long_drift", deck: Array<string>(20).fill("jab") });
    const seen: number[] = [];
    for (let i = 0; i < 4; i++) { seen.push(here(t).length); t = end(noir, t); }
    expect(seen).toEqual([0, 0, 0, 5]);
    expect(effectiveCase(noir, { ...t.run, difficulty: "hard" }, caseId("the_long_drift"), false).waves[0]!.turn).toBe(4);
  });

  // 2026-12-22: it was won and paid before its first turn, with nobody here and nobody to come.
  it("is still to be done where something you carry keeps everybody away", () => {
    let t = start(noir, { case: "the_long_drift", deck: Array<string>(20).fill("cross_reference"), relics: ["a_quiet_week"] });
    expect([t.screen.screen, enc(t).turn]).toEqual(["encounter", 1]);
    for (let i = 0; i < 12 && t.screen.screen === "encounter"; i++) t = pitch(t, "cross_reference", "cross_reference");
    expect([t.run.lastEncounter?.way, t.run.hp]).toEqual(["cracked", t.run.maxHp]);
  });
});

describe("Coyle's Furnace", () => {
  it("burns a page for a turn that puts nothing on them, and three at most", () => {
    const shape = (x: GameState) => caseShape(x).join(" ");
    let t = nearly(start(noir, { case: "the_deacons_furnace", deck: Array<string>(12).fill("snoop") }), 0);
    t = pitch(edit(t, (x) => { x.run.hp = x.run.maxHp = 999; }), "snoop");
    const asks: string[] = [];
    for (let i = 0; i < 5; i++) { asks.push(shape(t)); t = end(noir, t); }
    expect(asks.map((a) => /0\/(\d+)/.exec(a)![1])).toEqual(["4", "5", "6", "7", "7"]);
    expect(shape(pitch(t, "snoop"))).toContain("1/7");
  });

  it("still brings Coyle where something you carry keeps new men away, for he is a step of it", () => {
    let t = edit(start(noir, { case: "the_deacons_furnace", deck: Array<string>(12).fill("jab"), relics: ["a_quiet_week"] }), (x) => { x.run.hp = x.run.maxHp = 999; });
    for (let i = 0; i < 6 && !here(t).some((e) => e.includes("coyle")); i++) t = end(noir, t);
    expect(here(t).some((e) => e.includes("coyle"))).toBe(true);
  });
});

describe("The Numbers Man", () => {
  const s = start(noir, { case: "the_policy_writer_act2", deck: Array<string>(12).fill("jab") });
  const hit = (x: GameState, hp: number): GameState => play(noir, weak(x, "the_numbers_man", hp), uidOf(x, "jab"), man(x, "the_numbers_man")!.uid as number);

  it("loses 4 gold for each 10 damage, 40 at most, and once for the same 10", () => {
    const most = man(s, "the_numbers_man")!.maxHp;
    const t = hit(s, most - 4);
    expect(t.run.gold - s.run.gold).toBe(4);
    expect(hit(t, most - 12).run.gold - s.run.gold).toBe(4);
    expect(hit(t, 1).run.gold - s.run.gold).toBe(Math.min(40, 4 * Math.floor(most / 10)));
  });

  it("is out of the door on turn 4", () => {
    let t = edit(s, (x) => { x.run.hp = x.run.maxHp = 999; });
    for (let i = 0; i < 3; i++) t = end(noir, t);
    expect(shows(t)[0]).toBe("out_the_door");
    expect(here(end(noir, t))).not.toContain("the_numbers_man");
  });
});

describe("The Bag Man", () => {
  const s = edit(start(noir, { case: "the_bag_man_act2", deck: Array<string>(12).fill("jab") }), (x) => { x.run.hp = x.run.maxHp = 999; });
  const drop = (x: GameState, i: number): GameState => play(noir, edit(x, (y) => { enc(y).enemies[i]!.hp = 1; }), uidOf(x, "jab"), enc(x).enemies[i]!.uid as number);
  const marked = (x: GameState): number[] => view(x).enemies.filter((e) => (e.traits ?? []).some((t) => t.id === "has_the_money")).map((e) => e.uid as number);

  it("walks off with the money a turn after the wrong man went down, and has it on him till then", () => {
    const says = [0, 1, 2].map((i) => byEndTurn(drop(s, i)));
    expect(says.filter((w) => w === "You have the money")).toHaveLength(1);
    const wrong = drop(s, says.findIndex((w) => w !== "You have the money"));
    const [him] = marked(wrong);
    const next = end(noir, wrong);
    expect(next.screen.screen === "encounter" && enc(next).enemies.find((e) => e.uid === him)!.intent!.action).toBe("walks_off_with_it");
    expect(enc(end(noir, next)).enemies.map((e) => e.uid as number)).not.toContain(him);
  });

  it("is told by the first step, with nobody knowing before it", () => {
    expect(marked(s)).toEqual([]);
    const deck = Array<string>(12).fill("snoop");
    const t = pitch(nearly(start(noir, { case: "the_bag_man_act2", deck }), 0), "snoop");
    expect(marked(t)).toHaveLength(1);
  });
});

describe("Coffee on the Picket Line", () => {
  const s = start(noir, { case: "coffee_on_the_picket_line_act2", deck: Array<string>(12).fill("jab") });
  /** A turn ended behind more Block than anybody there gets through. */
  const quiet = (x: GameState): GameState => end(noir, edit(x, (y) => { enc(y).player.block = 99; }));

  it("puts a cup a turn in your hand, which stays there till it is drunk or handed on", () => {
    expect([held(s, "cup_of_coffee"), byEndTurn(s)]).toEqual([1, "5 cups of coffee"]);
    const t = play(noir, s, uidOf(s, "cup_of_coffee"));
    expect(byEndTurn(t)).toBe("4 cups of coffee");
    const u = quiet(t);
    expect(held(u, "cup_of_coffee")).toBe(1);
    expect([held(quiet(u), "cup_of_coffee"), byEndTurn(quiet(u))]).toEqual([1, "4 cups of coffee"]);
    expect(byEndTurn(pitch(u, "cup_of_coffee"))).toMatch(/^[23] cups of coffee/);
  });

  it("loses a cup for a turn that hurts you, and none for one you blocked", () => {
    expect(byEndTurn(end(noir, s))).toBe("4 cups of coffee, 1 spilled");
    expect(byEndTurn(quiet(s))).toBe("5 cups of coffee");
  });
});

describe("Going Up", () => {
  const s = start(noir, { case: "going_up", deck: Array<string>(14).fill("jab") });

  it("asks 2 less of what Fitch is carrying once he is down", () => {
    expect(caseShape(s)).toEqual(["0/5", "0/6"]);
    const fitch = man(s, "alderman_fitch")!;
    expect(caseShape(play(noir, weak(s, "alderman_fitch"), 1, fitch.uid as number))).toEqual(["0/5", "0/4"]);
    // The clerk has nothing in his coat.
    expect(caseShape(play(noir, weak(s, "tax_clerk"), 1, man(s, "tax_clerk")!.uid as number))).toEqual(["0/5", "0/6"]);
  });

  it("has the payroll on you if four symbols of it were in as he fell", () => {
    const four = edit(s, (x) => { (enc(x).progress.beats[0]!.steps[1]! as { placed: number }).placed = 4; });
    expect(caseShape(play(noir, weak(four, "alderman_fitch"), 1, man(s, "alderman_fitch")!.uid as number))).toEqual(["0/5", "done"]);
  });

  it("offers one page of cards, a hard case's", () => {
    const deck = Array<string>(14).fill("snoop");
    const t = nearly(edit(start(noir, { case: "going_up", deck }), (x) => { const st = enc(x).progress.beats[0]!.steps[0]!; (st as { over: true }).over = true; (st as { filled: true }).filled = true; }), 1);
    const paid = pitch(t, "snoop");
    if (paid.screen.screen !== "reward") throw new Error("still open");
    const page = observe(noir, paid).screen;
    expect([page.view === "reward" && page.choice.choice, paid.screen.later]).toEqual(["card", []]);
  });
});

/** What a closed case has to choose from, and the choice taken. */
const things = (s: GameState) => {
  const v = observe(noir, s).screen;
  if (v.view !== "reward" || v.choice.choice !== "thing") throw new Error("no things to choose from");
  return v.choice.options;
};
const take = (s: GameState, at: number): GameState => act(noir, s, { t: "takeThing", at }).state;

describe("What the old man's last box holds", () => {
  const open = pitch(nearly(start(noir, { case: "the_old_mans_last_box", deck: Array<string>(14).fill("snoop") }), 0), "snoop");

  it("is one of three things: gold, a common relic, or letters and a favor", () => {
    expect(things(open).map((t) => t.gives).sort()).toEqual(["exhibit", "gold", "relic"]);
    const at = (gives: string): number => things(open).findIndex((t) => t.gives === gives);
    expect(take(open, at("gold")).run.gold - open.run.gold).toBe(50);
    expect(take(open, at("relic")).run.relics.length - open.run.relics.length).toBe(1);
    const letters = take(open, at("exhibit"));
    expect([letters.run.flags.includes("merchants_letters" as never), letters.run.gold - open.run.gold]).toEqual([true, 0]);
    expect((letters.run.favors ?? []).map((f) => JSON.stringify(f)).join()).toContain("jimmy_zelenko");
  });
});

describe("What you overhear at the Wire Chief's board", () => {
  it("is three leads that have not come, and the one you pick is the next to come", () => {
    const s = edit(start(noir, { case: "the_wire_chief", deck: Array<string>(14).fill("snoop") }), (x) => {
      x.run.hp = 999;
      (x.run as { act: number }).act = 2;
      const steps = enc(x).progress.beats[0]!.steps;
      (steps[1] as { over: true }).over = true;
      (steps[1] as { filled: true }).filled = true;
    });
    let t = pitch(nearly(s, 0), "snoop");
    for (let i = 0; t.screen.screen === "reward" && t.screen.queue[0]?.choice !== "thing" && i < 5; i++) t = act(noir, t, observe(noir, t).legal[0]!.action).state;
    const heard = things(t).map((x) => (x.gives === "lead" ? (x.lead.lead as string) : x.gives));
    expect([new Set(heard).size, heard.some((l) => t.run.offered.includes(l as never))]).toEqual([3, false]);
    for (const at of [0, 1, 2]) {
      const picked = take(t, at);
      expect([picked.run.leads.some((l) => l.lead === heard[at]), picked.run.nextLead]).toEqual([true, undefined]);
    }
  });
});

describe("Down Number Nine", () => {
  const deck = Array<string>(16).fill("jab");
  const men = (x: GameState): number => here(x).filter((e) => e === "deep_shift").length;

  const strong = (x: GameState): GameState => edit(x, (y) => { y.run.hp = y.run.maxHp = 500; });
  const stepsOf = (x: GameState) => enc(x).progress.beats.flatMap((b) => b.steps);
  const cageAsks = (x: GameState): number => { const g = stepsOf(x).at(-1)!.def.goals[0]!; return g.goal === "symbols" ? g.count : 0; };
  /** The fight with every step of the first two beats a symbol from full, so that a key fills the first and a lens and a lips each one of the next. */
  const almost = (): GameState => edit(start(noir, { case: "down_number_nine", deck: ["duck", "snoop", "sweet_talk", "jab", "jab", ...deck] }), (x) => { for (const st of stepsOf(x).slice(0, 3)) (st as { placed: number }).placed = 2; });

  it("brings a man out of the dark for each step you fill, there and then, and the cage asks 1 for each man on his feet", () => {
    const s = almost();
    expect([men(s), cageAsks(s)]).toEqual([1, 2]);
    const one = pitch(s, "duck");
    expect([men(one), cageAsks(one)]).toEqual([2, 3]);
    // Two steps in one turn bring two, and nobody comes besides.
    const two = pitch(s, "duck", "snoop");
    expect([men(two), cageAsks(two)]).toEqual([3, 4]);
    // The Miner goes up the ladder: he asks nothing more of the cage, and comes home all the same.
    const down = edit(s, (x) => { (stepsOf(x)[0] as { filled: boolean }).filled = true; });
    const three = pitch(down, "snoop", "sweet_talk");
    expect([men(three), cageAsks(three), byEndTurn(three)]).toEqual([3, 3, "4 men to bring up"]);
    expect(here(three)).not.toContain("sandhog");
  });

  it("brings one as a turn ends in which you filled none, three in all, and never more than five in the light", () => {
    let s = strong(start(noir, { case: "down_number_nine", deck }));
    s = strong(end(noir, s));
    expect([men(s), cageAsks(s)]).toEqual([2, 3]);
    for (let t = 0; t < 2; t++) s = strong(end(noir, s));
    expect(here(s).length).toBeGreaterThanOrEqual(5);
    for (let t = 0; t < 3; t++) s = strong(end(noir, s));
    expect((enc(s).mech!["case"] as { out: number }).out).toBeLessThanOrEqual(3);
  });

  it("asks 1 less for a man you put down, never less than 1, and 1 more for each who comes with the last wave", () => {
    const s = start(noir, { case: "down_number_nine", deck });
    const hit = (x: GameState, who: string): GameState => play(noir, weak(x, who), uidOf(x, "jab"), man(x, who)!.uid as number);
    const one = hit(s, "sandhog");
    expect(cageAsks(one)).toBe(1);
    expect(cageAsks(hit(one, "deep_shift"))).toBe(1);
    // The wave comes in after their turn, when nobody is asked anything until yours begins.
    let due = strong(s);
    for (let t = 1; t < 6; t++) {
      due = strong(end(noir, due));
      expect(cageAsks(due), `turn ${t + 1}`).toBe(here(due).filter((e) => e === "deep_shift" || e === "sandhog").length);
    }
    expect(men(due)).toBeGreaterThanOrEqual(4);
  });

  it("goes up at once where the men you put down leave it no more to ask", () => {
    const s = edit(start(noir, { case: "down_number_nine", deck }), (x) => { const all = stepsOf(x); for (const st of all.slice(0, -1)) (st as { filled: boolean }).filled = true; (all.at(-1)! as { placed: number }).placed = 1; });
    const up = play(noir, weak(s, "sandhog"), uidOf(s, "jab"), man(s, "sandhog")!.uid as number);
    expect(up.run.lastEncounter).toMatchObject({ result: "victory", way: "cracked" });
    expect(up.run.maxHp - s.run.maxHp).toBe(2);
  });

  it("says its line, what else there is to know, and how many would come home", () => {
    const told = noir.rules.mechanics.defining.narrate!(view(start(noir, { case: "down_number_nine", deck })).mech!["case"]!, wordsOf(noir));
    expect(told[0]).toBe("The odd rule here: Every step you fill brings a man out of the dark, and the cage asks 1 for each man on his feet. Each one who rides up is 2 more max health. Fill none in a turn, and one comes anyway. 2 men to bring up.");
  });

  it("is worth two max health for each on his feet as the cage goes up, and nothing for one you put down", () => {
    const s = end(noir, start(noir, { case: "down_number_nine", deck, hp: 60 }));
    const last = (x: GameState): GameState => edit(x, (y) => { const steps = enc(y).progress.beats.flatMap((b) => b.steps); for (const st of steps.slice(0, -1)) (st as { filled: boolean }).filled = true; const g = steps.at(-1)!.def.goals[0]!; if (g.goal === "symbols") (steps.at(-1)! as { placed: number }).placed = g.count - 1; });
    const all = pitch(last(s), "jab");
    expect(all.run.lastEncounter).toMatchObject({ result: "victory", way: "cracked" });
    expect(all.run.maxHp - s.run.maxHp).toBe(2 * 3);
    const one = last(play(noir, weak(s, "sandhog"), uidOf(s, "jab"), man(s, "sandhog")!.uid as number));
    expect(pitch(one, "jab").run.maxHp - s.run.maxHp).toBe(2 * 2);
  });
});

// Regression (2026-12-23): on Hard the Torpedo of turn 2 swung at once, before anybody had an answer in hand; and with the
// last men in on turn 3, a hall with nobody down yet swung for 90 that turn (two Picket Signs, two Torpedoes, the Dick and
// the Goon) and ended a run.
describe("The Last Rally", () => {
  const begin = (difficulty: "hard" | "regular"): GameState =>
    start(played, { case: "union_hall_the_last_rally", deck: Array<string>(20).fill("jab"), difficulty, hp: 70, flags: ["strike_broken", "special_police"] });
  const next = (s: GameState): GameState => end(played, edit(s, (x) => { x.run.hp = x.run.maxHp = 500; }));
  const shown = (s: GameState): string[] => enc(s).enemies.map((e) => `${e.enemy} ${e.intent!.action}`);

  it("lets the squad in one at a time: the Torpedo who loads and the Dick, a second Torpedo only once the first is down, then the Goon", () => {
    const two = next(begin("hard"));
    expect(shown(two).slice(3)).toEqual(["torpedo reload", "precinct_dick rabbit_punch"]);
    const three = next(two);
    expect(shown(three).slice(3)).toEqual(["torpedo spray", "precinct_dick book_him"]);
    expect(shown(next(three)).slice(3)).toEqual(["torpedo reload", "precinct_dick rabbit_punch", expect.stringMatching(/^goon /)]);
    const down = edit(two, (x) => { enc(x).enemies = enc(x).enemies.filter((e) => e.enemy !== "torpedo"); });
    expect(shown(next(down)).slice(3)).toEqual(["precinct_dick book_him", "torpedo spray"]);
    expect(shown(next(begin("regular"))).slice(3)).toEqual(["torpedo spray", "precinct_dick rabbit_punch"]);
  });

  it("swings for about 60 at most on any of the first four turns, on Hard, with nobody down yet", () => {
    const blows: number[] = [];
    for (let s = begin("hard"); blows.length < 4; s = next(s)) blows.push(endTurnPlan(played, s, spendPayload([], false))!.total);
    expect(blows[0]).toBe(0);
    expect(Math.max(...blows)).toBeLessThanOrEqual(63);
  });
});
