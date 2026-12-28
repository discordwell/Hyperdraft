// Who calls at the office of a morning (fights.md 9), in all three acts: every answer can be given and brings what it says, what
// somebody promised comes back, and a thing given for your next case does there what it says.

import { describe, expect, it } from "vitest";
import type { ActNo, CallerDef, Game, GameState } from "@yard/core";
import { casesOfLead, caseSteps, leadId, legalActions, midpointsOf, observe, seed } from "@yard/core";
import { DROWNED_MEN } from "../src/act2/flags.ts";
import { SEALED_LETTER } from "../src/act1/callers.ts";
import { start } from "./verify/helpers.ts";
import { CLEAR, act, fight, firstClear, list, morningsOf, noir, says, seen, won } from "./callers-kit.ts";

const LEAD: Readonly<Record<number, string>> = { 1: "a1_the_ice_house", 2: "a2_44_bread_over_the_wall", 3: "a3_65_the_client_wants_to_go" };
const get = (id: string): CallerDef => list.find((c) => c.id === id)!;
/** A morning with him in the chair, for somebody hurt, with money and one of everything an answer can be paid with. */
const morning = (id: string, more: Partial<GameState["run"]> = {}): GameState => {
  const c = get(id), no = c.act as ActNo;
  // Whoever comes back about an answer had it given, and everybody else who has a morning of his own has been.
  const been = (x: string, way = "") => ({ id: x, way, act: 1 as const, day: 1 }), to = c.on?.answered;
  const called = [...(to === undefined ? [] : [been(to.caller, to.way)]), ...list.filter((x) => x.id !== id && x.on !== undefined && (to !== undefined || x.on.answered === undefined)).map((x) => been(x.id))];
  const s = morningsOf(no, leadId(LEAD[no]!))(id, { hp: c.needs !== undefined && "hurt" in c.needs ? 10 : 30, called, relics: ["umbrella", "thermos"] as never, favors: ["kid_donnelly" as never], leftBehind: { cards: [CLEAR], relics: ["matchbook" as never] }, ...more });
  const wants = c.needs !== undefined && "card" in c.needs ? c.needs.card : CLEAR;
  s.run.deck[99 as never] = { uid: 99, card: wants, tier: 0, lifetime: "run", bonus: [], origin: "x" } as never;
  return s;
};
const office = (s: GameState) => { const v = observe(noir, s).screen; return v.view === "board" ? v.caller : undefined; };
const open = (s: GameState): string[] => legalActions(noir, s).map((l) => l.key.split(":").at(-1)!);
/** This answer given, and the first of whatever it lays out taken. */
const answered = (s: GameState, way: string): GameState => {
  let x = act(s, `:${way}`);
  for (let i = 0; i < 6 && x.screen.screen !== "board" && x.screen.screen !== "encounter"; i++) x = act(x, legalActions(noir, x)[0]!.key);
  return x;
};

describe("every caller", () => {
  it("has the morning to himself, and each of his answers can be given, costs its gold and leaves you in the office the same day", () => {
    for (const c of list) for (const w of c.ways) {
      const s = morning(c.id), name = `${c.id}: ${w.id}`;
      expect([office(s)?.name, legalActions(noir, s).every((l) => l.key.includes(`caller:${c.id}:`))], name).toEqual([c.name, true]);
      const after = answered(s, w.id);
      // Across the street there is a fight first.
      if (after.screen.screen === "encounter") continue;
      const gold = w.gets.reduce((n, g) => n + ("gold" in g ? g.gold : 0), 0) - (w.pays ?? []).reduce((n, p) => n + ("gold" in p ? p.gold : 0), 0);
      expect([after.screen.screen, after.run.called?.at(-1)?.way, after.run.day >= s.run.day], name).toEqual(["board", w.id, true]);
      if (!w.gets.some((g) => "relics" in g || "bossRelics" in g)) expect(after.run.gold - s.run.gold, name).toBe(gold);
    }
  });

  it("has an answer for an empty pocket, and shows the others all the same", () => {
    for (const c of list) {
      const s = morning(c.id, { gold: 0, relics: [], favors: [], leftBehind: { cards: [], relics: [] } });
      expect([office(s)!.ways.length, open(s).length > 0], c.id).toEqual([c.ways.length, true]);
    }
  });

  // Regression (a player's report, 2026-12-23): "All your health back" was offered at 70 of 70.
  it("offers nobody well his health back, and still has an answer for him", () => {
    for (const c of list.filter((x) => x.needs === undefined || !("hurt" in x.needs))) {
      const s = morning(c.id, { gold: 0, hp: 70, maxHp: 70 });
      const heals = c.ways.filter((w) => w.gets.length > 0 && w.gets.every((g) => "heal" in g && g.heal === "all")).map((w) => w.id);
      expect([open(s).length > 0, open(s).filter((w) => heals.includes(w))], c.id).toEqual([true, []]);
    }
  });

  // Regression (a stranger, 27 December 2026): "Somebody owes you one", and the page kept who, though it was settled already.
  it("names whoever will owe you one, and it is he who does", () => {
    for (const c of list) for (const w of c.ways.filter((x) => x.gets.some((g) => "favors" in g))) for (const at of [3, 14, 159]) {
      const s = morning(c.id, { seed: seed(at), favors: [] }), shown = office(s)!.ways.find((x) => x.label === w.label)!;
      expect(shown.gets.toLowerCase(), `${c.id}: ${w.id}`).toContain(`${shown.owes?.name.toLowerCase()} owes you one`);
      const s2 = answered(s, w.id);
      if (s2.screen.screen === "board") expect(s2.run.favors, `${c.id}: ${w.id}`).toContain(shown.owes?.favor);
    }
  });
});

// A new player, 2026-12-23: "Remove a Jab and a The Dirt on Him".
it("a card whose name begins with The is told without an article", () => {
  const s = morning("the_barber_on_ninth");
  s.run.deck[99 as never] = { ...s.run.deck[99 as never]!, card: "the_dirt_on_him" as never };
  expect(JSON.stringify(office(s))).toMatch(/remove an? [^"]* and The Dirt on Him/i);
});

describe("what somebody promised you", () => {
  // Regression (a player's log, 2026-12-22): 60 gold to Rosa on day 3 for 30 back in Act 2 and more in Act 3, and nothing in the
  // run said so afterwards.
  it("stands open in the run until he has been back about all of it, each time with what it came to", () => {
    const promises = (s: GameState) => observe(noir, s).run.promises?.map((p) => [p.name, p.open, p.came.map((x) => x.act)]);
    let s = answered(morning("rosa_wants_a_partner"), "partner");
    const told = [promises(s)];
    for (const no of [2, 3] as const) { s = answered({ ...s, run: { ...s.run, act: no, day: 2 } }, "take"); told.push(promises(s)); }
    expect(told).toEqual([[["Rosa Wants a Partner", true, []]], [["Rosa Wants a Partner", true, [2]]], [["Rosa Wants a Partner", false, [2, 3]]]]);
    expect(promises(answered(morning("rosa_wants_a_partner"), "supper"))).toBeUndefined();
  });

  it("the letter kept shut opens in Act 3, and never comes back once it is thrown out", () => {
    const kept = answered(morning("the_sealed_letter"), "keep"), later = { ...kept, run: { ...kept.run, act: 3 as const, day: 1 } };
    const thrown = { ...later, run: { ...later.run, deck: Object.fromEntries(Object.entries(later.run.deck).filter(([, c]) => c.card !== SEALED_LETTER)) } } as GameState;
    expect([office(later)?.name === get("the_letter_opens").name, office(thrown)?.name === get("the_letter_opens").name]).toEqual([true, false]);
  });

  // Regression (2026-12-24): only the Reading Room had them, and half the runs have Lot Thirty-One in its place, where his answer brought nothing.
  it("what Doc told you is some of the missing men, found, at whichever midpoint Act 3 has", () => {
    expect(answered(morning("docs_table"), "men").run.flags).toContain(DROWNED_MEN);
    for (const lead of midpointsOf(noir.content.acts.at(-1)!)) for (const id of casesOfLead(noir, lead)) {
      const placed = (flags: string[]) => seen(fight(id, [], { flags: flags as never })).beats.flatMap((b) => b.steps).reduce((n, x) => n + x.placed, 0);
      expect(placed([DROWNED_MEN]), id).toBeGreaterThan(placed([]));
    }
  });
});

// Regression (2026-12-24): the answer stood shut for a deck of starting cards, though it takes any card.
it("Miss Toole takes your best card or cuts any, and has no best card to take from who holds none", () => {
  const plain = morningsOf(2, leadId(LEAD[2]!))("miss_toole_trades"), rich = structuredClone(plain), uid = firstClear(rich);
  expect([open(plain).includes("give"), open(plain).includes("cut"), uid in act(rich, ":give").run.deck]).toEqual([false, true, false]);
});

describe("a thing for your next case", () => {
  it("one for a hard case does nothing in another, and is not used up there", () => {
    const men = (id: string, relics: string[]) => seen(fight(id, relics, { act: 2 })).enemies.length;
    const more = (id: string) => men(id, ["the_doctors_hard_feelings"]) - men(id, []);
    expect([more("crates_off_the_molly_b"), more("the_deacons_furnace")]).toEqual([0, 1]);
    expect(won(fight("crates_off_the_molly_b", ["the_doctors_hard_feelings", "somebody_elses_coat"], { act: 2 })).run.relics).toEqual(["the_doctors_hard_feelings"]);
  });

  it("the broken mirror lasts two cases, says how many are left, and keeps a beaten man down", () => {
    const up = (relics: string[]) => seen(fight("the_wake_for_augie_sloane", relics)).enemies.some((e) => e.traits?.some((t) => t.id === "gets_up"));
    expect([up([]), up(["a_broken_mirror"])]).toEqual([true, false]);
    const one = won(fight("grudge_night", ["a_broken_mirror"])), two = won({ ...fight("grudge_night", ["a_broken_mirror"]), run: { ...fight("grudge_night", ["a_broken_mirror"]).run, worn: one.run.worn! } });
    expect([one.run.relics, two.run.relics]).toEqual([["a_broken_mirror"], []]);
    expect(says(one, "a_broken_mirror")).not.toBe(says(fight("grudge_night", ["a_broken_mirror"]), "a_broken_mirror"));
  });

  // Regression (2026-12-24): with everybody down who would hit you, the Lamplighter came with your next turn on Hard, cloth or no cloth.
  it("the black cloth holds the next to come in back a turn, when he comes sooner for a quiet room too; a room you clear has them at once", () => {
    const swept = (id: string, relics: string[]) => {
      const s = start(noir, { case: id, deck: Array<string>(12).fill(CLEAR), hp: 900, difficulty: "hard", relics });
      const t = act(s, legalActions(noir, s).find((l) => l.action.t === "play")!.key);
      return t.screen.screen === "encounter" ? t.screen.enc.waves[0]! : null;
    };
    const [plain, cloth] = [[], ["black_cloth"]].map((relics) => swept("every_death_in_harrow", relics)!);
    expect([cloth!.due, cloth!.came]).toEqual([(plain!.due as number) + 1, 0]);
    expect(swept("rats_in_the_coal_cellar_act3", ["black_cloth"])!.came).toBe(1);
  });

  // Alderman Ashworth comes through the glass as his house's second beat opens and Graves comes to his own door on turn 2:
  // kept out like anybody else, they left the last case and an elite's that nobody could win or lose.
  it("with your light out nobody new comes in, but whoever a Defeat step names, so every case can be closed", () => {
    expect(seen(fight("the_midnight_reading", ["a_dark_window"])).scene.tell).toBeNull();
    const wilds = { ...noir, content: { ...noir.content, cards: { ...noir.content.cards, [CLEAR]: { ...noir.content.cards[CLEAR]!, symbols: ["wild"] } } } } as Game;
    const named = Object.values(noir.content.cases).filter((c) => c.act === 3 && caseSteps(c).some((x) => x.goals.length === 1 && x.goals[0].goal === "defeat" && !c.enemies.some((e) => e.enemy === (x.goals[0] as { enemy: unknown }).enemy)));
    expect(named.length).toBeGreaterThan(5);
    for (const c of named) expect(["cracked", "passed"], c.id).toContain(won(fight(c.id, ["a_dark_window"], {}, wilds), wilds).run.lastEncounter?.way);
  });
});
