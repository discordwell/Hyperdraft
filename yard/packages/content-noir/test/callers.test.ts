// Who calls at the office of a morning (fights.md 9): what each answer costs and brings, and what comes back of it.

import { describe, expect, it } from "vitest";
import type { CallerDef, GameState, LegalAction } from "@yard/core";
import { SCHEMA, contentHash, dealFor, initialRun, leadId, legalActions, metIn, observe, seed, sentTo, step } from "@yard/core";
import { SEALED_LETTER } from "../src/act1/callers.ts";
import { act2Callers } from "../src/act2/callers.ts";
import { act3Callers } from "../src/act3/callers.ts";
import { noir } from "../src/index.ts";

const callers = noir.content.callers!;
const get = (id: string): CallerDef => callers.list.find((c) => c.id === id)!;

/** The office on a morning, `first` the first of the act's callers to come, with a lead on the board and money and two relics to pay with. */
function morning(first: string, more: { act?: 1 | 2 | 3; day?: number; gold?: number; called?: GameState["run"]["called"] } = {}): GameState {
  const run = initialRun(noir, { seed: seed(4), difficulty: "regular", forced: {}, flags: [], deal: { places: { [more.act ?? 1]: { callers: [first] } }, last: [] } } as never);
  run.act = more.act ?? 1;
  run.day = more.day ?? 3;
  run.hp = 30;
  run.gold = more.gold ?? 300;
  run.relics = Object.values(noir.content.relics).filter((r) => r.rarity === "common" && r.maxHp === undefined).slice(0, 2).map((r) => r.id);
  run.leads = [{ lead: leadId("a1_the_ice_house"), lastDay: 11, soured: false }];
  // Whoever comes on an act's first morning has been, unless it is he who is asked for.
  run.called = more.called !== undefined ? [...more.called] : callers.list.filter((c) => c.id !== first && c.on !== undefined && c.on.answered === undefined).map((c) => ({ id: c.id, way: "", act: 1, day: 1 }));
  return { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
}
/** The answer that brings `c` back, given, and everybody else it brings back seen already. */
const sentFor = (c: CallerDef): Pick<NonNullable<Parameters<typeof morning>[1]>, "called"> =>
  c.on?.answered === undefined ? {} : { called: [{ id: c.on.answered.caller, way: c.on.answered.way, act: 1, day: 3 }, ...callers.list.filter((x) => x !== c && x.on !== undefined).map((x) => ({ id: x.id, way: "", act: 1 as const, day: 3 }))] };
const office = (s: GameState) => {
  const o = observe(noir, s);
  return o.screen.view === "board" ? o.screen.caller : undefined;
};
const take = (s: GameState, a: LegalAction): GameState => {
  const r = step(noir, s, a.action);
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
};
/** `way` answered, and everything it gives picked, the first of each. */
function answered(s: GameState, way: string): GameState {
  const a = legalActions(noir, s).find((l) => l.key.endsWith(`:${way}`));
  if (a === undefined) throw new Error(`${way} is not offered`);
  let out = take(s, a);
  for (let i = 0; i < 6 && out.screen.screen !== "board"; i++) out = take(out, legalActions(noir, out)[0]!);
  return out;
}

// Regression (a player's log, 2026-12-22): 60 gold to Rosa on day 3 for 30 back in Act 2 and more in Act 3, and nothing in the
// run said so afterwards.
describe("what somebody promised you", () => {
  it("stands open in the run until he has been back about all of it, each time with what it came to", () => {
    let s = morning("rosa_wants_a_partner");
    expect(observe(noir, s).run.promises).toBeUndefined();
    s = answered(s, "partner");
    const rosa = { name: "Rosa Wants a Partner", by: "bust/rosa", label: "Go in with her", says: get("rosa_wants_a_partner").ways[0]!.later! };
    expect(observe(noir, s).run.promises).toEqual([{ ...rosa, open: true, came: [] }]);
    s.run.act = 2;
    s.run.day = 2;
    s = answered(s, "take");
    const first = { act: 2, day: 2, pays: "", gets: "30 gold" };
    expect(observe(noir, s).run.promises).toEqual([{ ...rosa, open: true, came: [first] }]);
    s.run.act = 3;
    s = answered(s, "take");
    expect(observe(noir, s).run.promises).toEqual([{ ...rosa, open: false, came: [first, { act: 3, day: 2, pays: "", gets: "140 gold and 1 of 2 relics" }] }]);
  });

  it("is not there for an answer nobody comes back about", () => {
    expect(observe(noir, answered(morning("rosa_wants_a_partner"), "supper")).run.promises).toBeUndefined();
  });
});

describe("callers at the office", () => {
  it("one comes on each of two mornings, and nothing else can be done until he is answered; the day goes on after", () => {
    let s = morning("rosa_wants_a_partner");
    expect(office(s)?.name).toBe("Rosa Wants a Partner");
    expect(legalActions(noir, s).every((l) => l.key.includes("caller:rosa_wants_a_partner:"))).toBe(true);
    s = answered(s, "supper");
    expect(s.run).toMatchObject({ day: 3, hp: 36 });
    expect(office(s)).toBeUndefined();
    expect(legalActions(noir, s).some((l) => l.action.t === "follow")).toBe(true);
    s.run.day = 4;
    expect(office(s)).toBeUndefined();
    s.run.day = 8;
    expect(office(s)?.name).not.toBe("Rosa Wants a Partner");
    expect(office(s)).toBeDefined();
  });

  it("every answer can be given, costs and brings what it says, and leaves you in the office the same morning", () => {
    // Act 2's and Act 3's own give other things (act2-callers.test.ts, act3-callers.test.ts).
    for (const c of callers.list.filter((x) => !act2Callers.includes(x) && !act3Callers.includes(x))) for (const w of c.ways) {
      const s = morning(c.id, { act: c.act as 1, day: c.on?.day ?? 3, ...sentFor(c) });
      if (c.needs !== undefined && "card" in c.needs) s.run.deck[99 as never] = { uid: 99, card: c.needs.card, tier: 0, lifetime: "run", bonus: [] } as never;
      const name = `${c.id}: ${w.id}`;
      expect(office(s)?.name, name).toBe(c.name);
      const after = answered(s, w.id);
      expect(after.screen.screen, name).toBe("board");
      expect(after.run.day, name).toBe(s.run.day);
      const gold = w.gets.reduce((n, g) => n + ("gold" in g ? g.gold : 0), 0) - (w.pays ?? []).reduce((n, p) => n + ("gold" in p ? p.gold : 0), 0);
      expect(after.run.gold - s.run.gold, name).toBe(gold);
      const cards = (x: GameState): number => Object.keys(x.run.deck).length;
      const added = w.gets.reduce((n, g) => n + ("cards" in g || ("work" in g && g.work === "copy") ? 1 : "work" in g && g.work === "remove" ? -1 : "cuts" in g ? -2 : 0), 0);
      const lost = (w.pays ?? []).reduce((n, p) => n + ("opens" in p ? 1 : "holds" in p ? -1 : 0), 0);
      expect(cards(after) - cards(s), name).toBe(added - lost);
      const relics = w.gets.filter((g) => "relics" in g || "bossRelics" in g).length - (w.pays ?? []).filter((p) => "relic" in p).length;
      expect(after.run.relics.length - s.run.relics.length, name).toBe(relics);
    }
  });

  // A new player, 2026-12-23: "Remove a Jab and a The Dirt on Him".
  it("a card whose name begins with The is told without an article", () => {
    const s = morning("the_barber_on_ninth");
    s.run.deck[99 as never] = { uid: 99, card: "the_dirt_on_him", tier: 0, lifetime: "run", bonus: [] } as never;
    expect(JSON.stringify(office(s))).toMatch(/remove an? [^"]* and The Dirt on Him/i);
  });

  it("an answer that cannot be paid for is shown and not offered, and every caller has one for an empty pocket", () => {
    for (const c of callers.list) {
      const s = morning(c.id, { act: c.act as 1, day: c.on?.day ?? 3, gold: 0, ...sentFor(c) });
      if (c.needs !== undefined && "card" in c.needs) s.run.deck[99 as never] = { uid: 99, card: c.needs.card, tier: 0, lifetime: "run", bonus: [] } as never;
      if (c.needs !== undefined && "hurt" in c.needs) s.run.hp = 10;
      const here = office(s)!;
      expect(here.name, c.id).toBe(c.name);
      expect(here.ways.length, c.id).toBe(c.ways.length);
      expect(here.ways.filter((w) => w.key !== null).length, c.id).toBe(legalActions(noir, s).length);
      expect(legalActions(noir, s).length, c.id).toBeGreaterThan(0);
    }
  });

  // Regression (a player's report, 2026-12-23): "All your health back" was offered at 70 of 70.
  it("nobody well is offered his health back, and everybody who calls still has an answer for him", () => {
    for (const c of callers.list) {
      const s = morning(c.id, { act: c.act as 1, day: c.on?.day ?? 3, gold: 0, ...sentFor(c) });
      if (c.needs !== undefined && "card" in c.needs) s.run.deck[99 as never] = { uid: 99, card: c.needs.card, tier: 0, lifetime: "run", bonus: [] } as never;
      if (c.needs !== undefined && "hurt" in c.needs) continue;
      s.run.hp = s.run.maxHp;
      const open = legalActions(noir, s).map((l) => l.key.split(":").at(-1));
      expect(open.length, c.id).toBeGreaterThan(0);
      for (const w of c.ways) if (w.gets.length > 0 && w.gets.every((g) => "heal" in g && g.heal === "all")) expect(open, `${c.id} ${w.id}`).not.toContain(w.id);
    }
  });

  it("the letter kept shut opens in Act 3, and never comes back once it is thrown out", () => {
    const kept = answered(morning("the_sealed_letter"), "keep");
    expect(Object.values(kept.run.deck).some((c) => c.card === SEALED_LETTER)).toBe(true);
    const later = { ...kept, run: { ...kept.run, act: 3 as const, day: 1 } };
    expect(office(later)?.name).toBe(get("the_letter_opens").name);
    const thrown = { ...later, run: { ...later.run, deck: Object.fromEntries(Object.entries(later.run.deck).filter(([, c]) => c.card !== SEALED_LETTER)) } } as GameState;
    expect(office(thrown)?.name).not.toBe(get("the_letter_opens").name);
  });

  it("Big Sal sends a man to the act's boss if he is not paid, and none if he is", () => {
    const due = (): GameState => morning("big_sals_terms", { act: 2, day: 6, called: [{ id: "big_sals_terms", way: "big", act: 1, day: 3 }] });
    expect(sentTo(answered(due(), "pay").run, { tier: "boss" })).toBeNull();
    expect(sentTo(answered(due(), "not_today").run, { tier: "boss" })).not.toBeNull();
  });

  it("a piece for the kit is not promised where the kit has one of its kind: it says the gold it pays instead", () => {
    const s = morning("big_sal_on_the_landing", { act: 3 });
    const said = (g: GameState): string => JSON.stringify(office(g)!.ways.find((w) => w.label.startsWith("Twenty")));
    expect(said(s)).toContain("the bell off Big Sal's door");
    expect(answered(s, "coat").run.kit).toHaveLength(1);
    const full = structuredClone(s);
    full.run.kit = (["candle", "bell", "chalk"] as const).map((kind) => ({ kind, name: kind, from: "caller" as const, elite: false }));
    expect(said(full)).toContain("15 gold, for you have one in your kit");
    const after = answered(full, "coat");
    expect(after.run.kit).toEqual(full.run.kit);
    expect(after.run.gold - full.run.gold).toBe(15 - 20);
  });

  it("who called in the last run comes last in the next", () => {
    const first = dealFor(noir, { seed: seed(9), difficulty: "regular" })!.places[1]!.callers!;
    const s = morning(first[0]!, { called: first.slice(0, 2).map((id, i) => ({ id, way: "", act: 1 as const, day: 3 + 5 * i })) });
    expect(metIn(s)).toEqual(expect.arrayContaining(first.slice(0, 2)));
    const next = dealFor(noir, { seed: seed(9), difficulty: "regular", met: Object.fromEntries(metIn(s).map((id) => [id, 1])), runsPlayed: 1 })!.places[1]!.callers!;
    expect(next.slice(-2).sort()).toEqual([...first.slice(0, 2)].sort());
  });
});
