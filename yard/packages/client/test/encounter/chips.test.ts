// The chips and plates read the observation into glyphs, numbers and the
// tooltip's words (ui-v2 D1 to D8; audit 5.3 C1). Each case is a real
// engine state, one of the reference states (hooks/reference.ts); the cast
// face lays a cast name over the boss's Debtor. What the owner asked for, 2026-12-04
// (BRIEF 5.4): an intent is a symbol and a number ("2x10"), the status it
// inflicts rides on it, statuses sit under every character with a count, a
// slight tooltip says the rest, and nothing on a plate is a word.

import { describe, expect, it } from "vitest";
import type { EncounterView, EnemyDef, GameState, IntentView } from "@yard/core";
import { actionId, cardId, endTurnPlan, enemyId, observe, parseSpendPayload, progressSteps, step } from "@yard/core";
import { noir, wiki } from "@yard/content-noir";

const glossaryShaken = wiki.terms.find((t) => t.id === "shaken")!.short;
import type { ReferenceId } from "../../src/shared/hooks/reference.ts";
import { referenceState } from "../../src/shared/hooks/reference.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import type { Chip } from "../../src/encounter/chips.ts";
import { intentChips, passes, statusChips, tellChips, waitsInLine } from "../../src/encounter/chips.ts";
import { rowFit } from "../../src/encounter/IntentChips.tsx";
import { heartOf } from "../../src/encounter/plan.ts";
import { end } from "../../../protocol/test/truth/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import { assets, frameAt, render, tagsWith, s1 } from "./helpers.ts";

function encOf(state: GameState, game = noir): EncounterView {
  const o = observe(game, state);
  if (o.screen.view !== "encounter") throw new Error("not an encounter");
  return o.screen;
}

const ref = (id: ReferenceId) => encOf(referenceState(id));

/** The elite's room with 2 Grit on the Peacoat, whatever he has gathered in the reference. */
function elite(): EncounterView {
  const s = structuredClone(referenceState("v2-elite")) as GameState;
  if (s.screen.screen !== "encounter") throw new Error("not an encounter");
  s.screen.enc.enemies.find((e) => noir.content.enemies[e.enemy]!.name === "The Peacoat")!.statuses.grit = 2;
  return encOf(s);
}

function chipsOf(e: EncounterView, name: string, nth = 0): Chip[] {
  const x = e.enemies.filter((y) => y.name === name)[nth]!;
  return intentChips(x.intent!, { actor: x.statuses, you: e.statuses, meter: e.meter, steps: [] });
}

/** What a chip draws, as a player reads it: family, glyph, "2×", number, riders, the by-then mark, faces. */
const look = (c: Chip) => ({ family: c.family, sym: c.sym, times: c.times, n: c.n, riders: c.riders.map((r) => `${r.status} ${r.stacks}`), byThen: c.byThen, faces: c.faces });

// Regression (a reader of every sign, 2026-12-24): a call that brings nobody, on one just in or for the turn after, was
// drawn as a clock whose words were the engine's own, "Ring for the Staff: no Lamplighters arrive."
it("shows a call nobody can answer as doing nothing, and says who cannot come", () => {
  const none = { exposed: 0, shaken: 0, bleeding: 0, grit: 0 };
  const call = { action: "ring" as IntentView["action"], name: "Ring for the Staff", text: "Ring for the Staff: no Lamplighters arrive", hesitate: false, nothing: null, parts: [{ part: "arrives", arrivals: [{ enemy: "lamplighter", name: "Lamplighter", count: 0, said: "0 Lamplighters" }] }] } as unknown as IntentView;
  const chips = intentChips(call, { actor: none, you: none, meter: null, steps: [] } as unknown as Parameters<typeof intentChips>[1]);
  expect(chips.map((c) => [c.sym, c.tip.title, c.tip.line])).toEqual([["hesitate", "Ring for the Staff", "It does nothing now: no more Lamplighters can come."]]);
});

// Regression (a player, 2026-12-24): a man who loaded his gun had no sign, one who had nothing to take off a step a barred
// pencil with a 0, one who was stopped the pause. Whoever does nothing wears the pause, and its words say why.
it("draws one who does nothing as the pause, whatever the reason, and over one who never does a thing nothing at all", async () => {
  await assets();
  const none = { exposed: 0, shaken: 0, bleeding: 0, grit: 0 };
  const ctx = { actor: none, you: none, meter: null, steps: [] } as unknown as Parameters<typeof intentChips>[1];
  const move = (over: object): IntentView => ({ action: "swing", name: "Swing", text: "Swing 9", hesitate: false, nothing: null, parts: [{ part: "hit", how: "fist", hits: 1, perHit: 9, byThen: [] }], ...over }) as unknown as IntentView;
  const look = (i: IntentView) => intentChips(i, ctx).map((c) => [c.sym, c.family, c.n, c.nothing]);
  for (const why of ["falls", "closes", "noEffect"] as const) expect(look(move({ nothing: why })), why).toEqual([["hesitate", "none", null, false]]);
  for (const still of [{ hesitate: true }, { parts: [] }]) expect(look(move(still))).toEqual([["hesitate", "none", null, false]]);
  // One that counts the turns to something is a clock with its number.
  expect(look(move({ action: "interest_due_3", text: "Interest due in 3", parts: [] }))).toEqual([["clock", "board", "3", false]]);

  const rows = (id: string, turns: number): string[] => {
    let s = firstTurnState(noir, id, { day: 14 });
    for (let i = 1; i < turns; i++) s = end(noir, s);
    const { store, clock } = testStore();
    store.load(new Session(noir, s, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    clock.advance(400);
    const markup = render(store);
    const at = [...markup.matchAll(/data-intent-of="\d+"/g)].map((x) => x.index!);
    return at.map((from, k) => markup.slice(from, at[k + 1]).match(/data-chip-sym="([^"]*)"/)?.[1] ?? "");
  };
  // The Flatfoot looks the other way on his second turn; Agnes Bloor stands at the counter all night.
  expect(rows("last_call_at_the_gilded_bell", 2)).toEqual(["fist", "fist", "hesitate"]);
  expect(rows("nobody_move", 2)).toEqual(["gun"]);
  // Regression (2026-12-24): of the men who wait in line on the stairs only one who came along with the five wore it.
  expect(rows("five_on_the_stairs", 2)).toEqual(["fist", "hesitate", "hesitate", "hesitate", "hesitate"]);
  expect(rows("after_hours_at_lindauers", 2)).toEqual(["hesitate", "hesitate", "reach"]);
});

// Regression (a reader, 2026-12-24): at Dutch Albrecht's Funeral four men's "+1" and "if you hit him" chips ran into one
// another in one row, his 3x1 in letters 11 px high.
// Regression (somebody new, 2026-12-24): over the men behind the first on the stairs it said twice that they do nothing this
// turn, and nowhere that each of them hits as he comes to the front.
it("says of one who waits behind the man in front that he hits once he stands there, and of no other", () => {
  const stairs = encOf(firstTurnState(noir, "five_on_the_stairs")), behind = stairs.enemies.filter((e) => e.traits?.some((t) => t.id === "at_the_front") !== true);
  expect(behind.length).toBeGreaterThan(1);
  expect(stairs.enemies.filter((e) => waitsInLine(stairs, e.uid))).toEqual(behind);
  expect(passes(null, waitsInLine(stairs, behind[0]!.uid)).tip.line).toBe("He waits in line, and hits once he stands in front.");
  const elsewhere = ref("v2-elite");
  expect(elsewhere.enemies.some((e) => waitsInLine(elsewhere, e.uid))).toBe(false);
  expect(passes(null).tip.line).toBe("Does nothing this turn.");
});

it("a man's row too long for his place stands in two lines before it is drawn smaller", () => {
  const at = (own: number, tail: number, w: number, lids: readonly { x: number; y: number; w: number; h: number }[] = []) => rowFit({ own, tail, line: 37, high: 80 }, 6, { x: 400, w, foot: 200 }, 24, lids);
  // Dutch's men have 179 each: "+1" is 78 wide and what your hit makes of it 96 to 108.
  expect(at(78, 108, 179)).toEqual({ lines: 2, natural: 108, k: 1, from: 400 });
  expect(at(72, 96, 179)).toEqual({ lines: 2, natural: 96, k: 1, from: 400 });
  // One line where it keeps clear of the next man's, or nothing follows his chips; two lines too long are drawn smaller.
  expect(at(78, 108, 245)).toEqual({ lines: 1, natural: 192, k: 1, from: 400 });
  expect(at(200, 0, 145)).toEqual({ lines: 1, natural: 200, k: 0.725, from: 400 });
  expect(at(100, 160, 100)).toEqual({ lines: 2, natural: 160, k: 0.625, from: 400 });
  // Where the case's file ends in his place his second line stands right of it, or under it, or he has one line: whichever is largest.
  const file = (to: number, foot: number) => [{ x: 0, y: 0, w: to, h: foot }];
  expect(at(62, 86, 88, file(410, 160))).toEqual({ lines: 2, natural: 86, k: 72 / 86, from: 416 });
  expect(at(62, 86, 88, file(460, 130))).toEqual({ lines: 2, natural: 86, k: 70 / 80, from: 400 });
  expect(at(62, 86, 88, file(460, 160))).toEqual({ lines: 1, natural: 154, k: 88 / 154, from: 400 });
});

// Regression (seen on a phone, 2026-12-24): with six men at the Women at the Gate the gunman's 3x7 and his Grit stood at
// half their size, side by side.
it("two signs of what a man does now stand over one another where side by side they would be drawn small", () => {
  const at = (own: number, tail: number, w: number, foot = 200) => rowFit({ own, tail, line: 37, high: 80, loose: true }, 6, { x: 400, w, foot }, 24, [{ x: 0, y: 0, w: 844, h: 90 }]);
  expect(at(66, 62, 70)).toEqual({ lines: 2, natural: 66, k: 1, from: 400 });
  // Side by side where that is nearly their size, however close to the next man's, and where there is no room over them.
  expect(at(66, 62, 134)).toEqual({ lines: 1, natural: 134, k: 1, from: 400 });
  expect(at(66, 62, 110)).toMatchObject({ lines: 1, natural: 134 });
  expect(at(66, 62, 70, 128).lines).toBe(1);
});

describe("an intent's chips", () => {
  it("draws the Peacoat's two swings as 2×n, the Goon's Grab with its Exposed riding, and the next Goon's Punch marked by then", () => {
    const e = elite();
    const swings = chipsOf(e, "The Peacoat");
    expect(swings.map(look)).toEqual([{ family: "harm", sym: "fist", times: 2, n: String(swings[0]!.hit!.perHit), riders: [], byThen: null, faces: [] }]);
    expect(swings[0]!.tip.title).toBe(`Two Swings 2×${swings[0]!.hit!.perHit}`);
    // The words table's words (2026-12-09).
    expect(swings[0]!.tip.line).toMatch(/^Hits you 2 times, \d+ damage each, less your Block\.$/);
    expect(swings[0]!.tip.math).toMatch(/^These numbers count its Grit \d+ \(\+\d+ a hit\)/);
    const grab = chipsOf(e, "Goon", 0);
    const g = String(grab[0]!.hit!.perHit);
    expect(grab.map(look)).toEqual([{ family: "harm", sym: "fist", times: null, n: g, riders: ["exposed 2"], byThen: null, faces: [] }]);
    expect(grab[0]!.tip).toMatchObject({ title: `Grab ${g} · Exposed 2`, line: `${g} damage to you, less your Block. It also puts 2 Exposed on you.` });
    const punch = chipsOf(e, "Goon", 1);
    // The by-then mark carries the count the status will have by then (screen look 1, defect 10): the Grab's Exposed 2.
    expect(punch.map((c) => [c.sym, c.byThen])).toEqual([["fist", { status: "exposed", stacks: 2 }]]);
    expect(punch[0]!.tip.math).toContain("your Exposed 2 by then (50% more)");
    // A Pickpocket ducking: slate, the shield and its Block, no harm.
    expect(chipsOf(e, "Pickpocket").map(look)).toEqual([{ family: "self", sym: "shield", times: null, n: "6", riders: [], byThen: null, faces: [] }]);
  });

  it("shows a card the blow brings only if it gets through as landing, or struck out while your Block stops it", () => {
    const palm = { part: "junk", card: cardId("chalked_palm"), name: "Chalked Palm", to: "discard", through: true } as const;
    const hit = { part: "hit", how: "fist", hits: 1, perHit: 13, byThen: [] } as const;
    const chalk = { action: actionId("chalk"), name: "Chalk Your Palm", text: "", hesitate: false, nothing: null };
    const e = elite();
    const ctx = { actor: e.enemies[0]!.statuses, you: e.statuses, meter: null, steps: [] };
    const junk = (i: Partial<IntentView>) => intentChips({ ...chalk, parts: [hit], ...i }, ctx).filter((c) => c.sym === "junk").map((c) => [c.nothing, c.tip.line]);
    expect(junk({ parts: [hit, palm] })).toEqual([[false, "If the blow gets through your Block, a Chalked Palm goes into your discard pile. It can't be played or spent."]]);
    expect(junk({ stopped: [palm] })).toEqual([[true, "Your Block stops the blow, so no Chalked Palm goes into your discard pile."]]);
  });

  // The words build's cold look (2026-12-09): the hit's math said Shaken was "25% less" while Shaken's own tooltip, the
  // wiki and rule 75 say a third less.
  it("counts a Shaken hitter's hit as a third less, in Shaken's own words", () => {
    const e = ref("v2-elite");
    const x = e.enemies.find((y) => y.name === "The Peacoat")!;
    const chips = intentChips(x.intent!, { actor: { ...x.statuses, shaken: 2 }, you: e.statuses, meter: e.meter, steps: [] });
    expect(chips[0]!.tip.math).toContain("its Shaken 2 (a third less)");
    expect(glossaryShaken).toContain("a third less");
  });

  it("draws a Grit gain as slate +n and a Junk card as red 1", () => {
    const e = ref("v2-tell-after");
    // The Mugger's Swing (tune-attrition, 2026-12-05: Size Up is gone): his club, then the Grit he gains, slate.
    const swing = chipsOf(e, "Mugger");
    const grit = e.enemies.find((x) => x.name === "Mugger")!.intent!.parts.find((p) => p.part === "status" && p.status === "grit");
    expect(grit?.part === "status" && grit.on).toBe("self");
    expect(swing.map(look)).toEqual([
      { family: "harm", sym: "club", times: null, n: String(swing[0]!.hit!.perHit), riders: [], byThen: null, faces: [] },
      { family: "self", sym: "grit", times: null, n: `+${grit?.part === "status" ? grit.stacks : 0}`, riders: [], byThen: null, faces: [] },
    ]);
    const rags = e.enemies.filter((x) => x.name === "Ragpicker").map((x) => intentChips(x.intent!, { actor: x.statuses, you: e.statuses, meter: e.meter, steps: [] })).find((cs) => cs[0]!.sym === "junk")!;
    expect(rags.map(look)).toEqual([{ family: "harm", sym: "junk", times: null, n: "1", riders: [], byThen: null, faces: [] }]);
    expect(rags[0]!.tip.line).toBe("Puts a Bruise into your discard pile. It can't be played or spent.");
  });

  it("draws health given back as the heart, how much, and the face of whoever gets it", () => {
    const mends: IntentView = { action: actionId("claps"), name: "Claps for Him", text: "Claps for Him: mends Mayor Hale 12", hesitate: false, nothing: null, parts: [{ part: "mend", amount: 12, who: enemyId("mayor_hale"), name: "Mayor Hale" }] };
    const chips = intentChips(mends, { actor: null, you: ref("v2-boss").statuses, meter: null, steps: [] });
    expect(chips.map(look)).toEqual([{ family: "self", sym: "heal", times: null, n: "+12", riders: [], byThen: null, faces: ["mayor_hale"] }]);
    expect(chips[0]!.tip.line).toBe("Gives Mayor Hale back 12 health.");
  });

  it("draws an arrival as the door, the faces of who comes, and how many where it is more than one; at its cap nobody, and why", () => {
    const boss = ref("v2-boss");
    const ledger = chipsOf(boss, "The Ragman");
    expect(ledger.map(look)).toEqual([{ family: "board", sym: "arrive", times: null, n: null, riders: [], byThen: null, faces: ["debtor"] }]);
    // The crowded cellar: four rats stand, the drain's cap, so its pick would bring no one (rule 155, decision 1).
    const cellar = ref("v2-cellar");
    const drain = cellar.scene.intent!;
    expect(drain.nothing).toBe("noEffect");
    const pick = intentChips(drain, { actor: null, you: cellar.statuses, meter: cellar.meter, steps: [] });
    // Nobody comes, so nobody is announced: no face and no 0.
    expect(pick.map(look)).toEqual([{ family: "none", sym: "hesitate", times: null, n: null, riders: [], byThen: null, faces: [] }]);
    expect(pick[0]!.tip.line).toBe("1 Sewer Rat arrives, up to 4 Sewer Rats. Nothing this turn.");
  });

  it("says why one rat put down brings two: only so many of them can be here at once", () => {
    const first = observe(noir, firstTurnState(noir, "wine_cellar")).screen as EncounterView;
    const comes = intentChips(first.scene.intent!, { actor: null, you: first.statuses, meter: first.meter, steps: [] });
    expect(comes[0]!.tip.line).toBe("At the end of the enemy turn. They act next turn. Only 4 of them can be here at once, so one you beat makes room for another.");
  });

  // Screen look 1, defect 10: the by-then mark was the status's bare glyph, about 7 px, and did not say which way the
  // status had moved; two Grabs wore the same mark for "your Exposed will be gone" and "will be 2". It is now a small
  // status chip carrying the count by then, struck out when the status will be gone.
  it("draws the by-then mark as the status with its count by then, and struck out when it will be gone", async () => {
    await assets();
    const t = testStore();
    t.store.load(new Session(noir, referenceState("v2-elite"), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    t.clock.advance(400);
    const markup = render(t.store);
    const e = ref("v2-elite");
    const marked = e.enemies.flatMap((x) => (x.intent?.parts ?? []).flatMap((p) => (p.part === "hit" && p.byThen.length > 0 ? [p.byThen.find((b) => b.stacks > 0) ?? p.byThen[0]!] : [])));
    expect(marked.length).toBeGreaterThan(0);
    for (const b of marked) expect(tagsWith(markup, { "data-by-then": b.status, "data-by-then-n": String(b.stacks) }).length, `${b.status} ${b.stacks}`).toBeGreaterThan(0);
    const t2 = testStore();
    t2.store.load(new Session(noir, referenceState("v2-cellar"), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    t2.clock.advance(400);
    expect(tagsWith(render(t2.store), { "data-chip-sym": "hesitate" })).toHaveLength(1);
  });

  // Screen look 2, defect 11: with one Goon left the heart tag's words said "Goon: 7", while the log said "Goon 2". The
  // words build's lookers (2026-12-09) read "THE RAGMAN 5" and "Big Sal 2" as serial numbers: the log and the screen now
  // number a name only while another foe shares it, so the last Goon is "Goon" in both.
  it("names an enemy in the heart tag's words as the log does, with no number when none other shares its name", async () => {
    await assets();
    const s = structuredClone(referenceState("v2-sal"));
    if (s.screen.screen !== "encounter") throw new Error("not an encounter");
    s.screen.enc.enemies = s.screen.enc.enemies.slice(0, 1);
    const goon = s.screen.enc.enemies[0]!;
    const t = testStore();
    t.store.load(new Session(noir, s, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    t.clock.advance(400);
    const model = encounterModel(t.store.getSnapshot(), frameAt(1440, 900), noir.content)!;
    const tag = heartOf(endTurnPlan(noir, s, "")!, encOf(s), model.enemyName, s.run.hp)!;
    expect(tag.tip.line).toMatch(/^Goon: /);
    expect(tagsWith(render(t.store), { "data-enemy-uid": String(goon.uid) })[0]).toContain(`data-tip="Goon"`);
  });

  // Regression (a reviewer's film, 2026-12-23): it told the turn after while the men were still striking for this one.
  it("puts the heart tag away while the turn he ended plays itself out, and back with the new hand", async () => {
    await assets();
    const { store } = s1();
    store.setSettings({ speed: "normal" });
    const away = () => tagsWith(render(store), { class: "enc-heart" }).map((tag) => tag.includes('data-away="true"'));
    store.press(store.endTurnKey()!);
    expect(store.getSnapshot().acting?.t).toBe("endTurn");
    expect(away()).toEqual([true]);
    store.timeline.finish();
    expect(away()).toEqual([false]);
  });

  // Regression (the truth test's long run, 2026-12-24): on Dips on the Trolley the coin at the heart said −21, the points
  // that were not blocked, and $42 went.
  it("says the money that goes in place of health as the purse then loses it, and what is left of it once the purse is empty", () => {
    const two = end(noir, firstTurnState(noir, "dips_on_the_trolley_act1"));
    for (const gold of [200, 5]) {
      const s = structuredClone(two);
      s.run.gold = gold;
      const heart = heartOf(endTurnPlan(noir, s, "")!, encOf(s), String, s.run.hp)!, after = end(noir, s);
      expect([heart.gold, heart.loss]).toEqual([gold - after.run.gold, s.run.hp - after.run.hp]);
      expect(heart.gold).toBeGreaterThan(0);
      expect(heart.tip.line).not.toContain("Block");
    }
  });

  it("draws every rat's bite as what it does, and the heart tag sums them with no Block", () => {
    const e = ref("v2-cellar");
    const rats = e.enemies.filter((x) => x.name === "Sewer Rat");
    const bites = rats.map((r) => r.intent!.parts.reduce((n, p) => n + (p.part === "hit" ? p.hits * p.perHit : 0), 0));
    expect(rats).toHaveLength(4);
    bites.forEach((n, k) => {
      expect(n).toBeGreaterThan(0);
      // The candle is out: each bites twice.
      expect(chipsOf(e, "Sewer Rat", k).map(look)).toEqual([{ family: "harm", sym: "bite", times: 2, n: String(n / 2), riders: [], byThen: null, faces: [] }]);
    });
    // The Goon among them hits too.
    const all = e.enemies.reduce((a, x) => a + x.intent!.parts.reduce((n, p) => n + (p.part === "hit" ? p.hits * p.perHit : 0), 0), 0);
    const cellar = referenceState("v2-cellar"), heart = heartOf(endTurnPlan(noir, cellar, "")!, e, (uid) => `Foe ${uid}`, cellar.run.hp)!;
    expect(heart.loss).toBe(all);
    expect(heart.tip.title).toBe(`−${all} if you end now`);
    const said = e.enemies.map((x) => `Foe ${x.uid}: ${x.intent!.parts.flatMap((p) => (p.part === "hit" ? Array<number>(p.hits).fill(p.perHit) : [])).join(" and ")}`);
    expect(heart.tip.line).toBe(`${said.slice(0, -1).join(", ")} and ${said.at(-1)}.`);
  });
});

describe("a body's status row", () => {
  it("gives each status its count and its words: what it does and how long", () => {
    const e = elite();
    const peacoat = e.enemies.find((x) => x.name === "The Peacoat")!;
    const row = statusChips(peacoat.statuses);
    expect(row.map((s) => s.status)).toEqual((["grit", "exposed", "shaken", "bleeding"] as const).filter((k) => peacoat.statuses[k] > 0));
    const grit = row.find((s) => s.status === "grit")!;
    expect(grit.tip).toEqual({ title: `Grit ${grit.n}`, line: `Whoever has it deals ${grit.n} more damage with each hit of an attack, until the case ends.`, page: "t:grit" });
  });
});

describe("the plates", () => {
  it("carry no name: an enemy's plate is its HP, its bar, its Block and its statuses; its name is its tooltip", async () => {
    await assets();
    const t = testStore();
    t.store.load(new Session(noir, referenceState("v2-elite"), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    t.clock.advance(400);
    const markup = render(t.store);
    const e = ref("v2-elite");
    for (const x of e.enemies) {
      const plate = tagsWith(markup, { "data-enemy-uid": String(x.uid) })[0]!;
      expect(plate, x.name).toMatch(/data-tip="[^"]+"/);
    }
    const peacoat = e.enemies.find((x) => x.name === "The Peacoat")!;
    expect(tagsWith(markup, { "data-enemy-uid": String(peacoat.uid) })[0]).toContain('data-tip="The Peacoat"');
    expect(tagsWith(markup, { "data-enemy-block": String(peacoat.block) })).toHaveLength(peacoat.block > 0 ? 1 : 0);
    // Augie's plate: the heart tag and the hatch for the health ending the turn takes.
    expect(tagsWith(markup, { "data-heart-tag": String(e.incoming.lost) })).toHaveLength(1);
    expect(tagsWith(markup, { "data-hp-loss": String(e.incoming.lost) })).toHaveLength(1);
  });

  // The words build (BUILD-WORDS W9, 2026-12-09): the person's name shows under the face the first time a profile meets
  // them, and the plate is the face alone after that. The Debtors carry no names since W7, so the test casts one as
  // Fritz Haller, who keeps his (the Anchor's Mugger).
  it("puts a cast enemy's person on its plate as a face, named under it on the first meeting only (rule 146)", async () => {
    await assets();
    const state = referenceState("v2-boss");
    if (state.screen.screen !== "encounter") throw new Error("not an encounter");
    const enc = state.screen.enc;
    const debtor = enc.enemies.find((x) => x.enemy === "debtor")!;
    const cast: GameState = { ...state, screen: { screen: "encounter", enc: { ...enc, enemies: enc.enemies.map((x) => (x === debtor ? { ...x, cast: "Fritz Haller" } : x)) } } };
    const plateOf = (named: readonly string[]) => {
      const t = testStore();
      t.store.load(new Session(noir, cast, { mode: "fixture", store: null, profile: { ...NEW_CLIENT_PROFILE, named } }));
      t.clock.advance(400);
      const markup = render(t.store);
      const at = markup.indexOf(`data-enemy-uid="${debtor.uid}"`);
      const tag = markup.slice(markup.lastIndexOf("<", at), markup.indexOf(">", at) + 1);
      // The plate's own markup and its chips, up to the next enemy's plate.
      const plate = markup.slice(markup.indexOf(">", at) + 1, markup.indexOf("data-enemy-uid=", at + 20));
      return { tag, plate, words: plate.replace(/<[^>]*$/, "").replace(/<[^>]+>/g, " ") };
    };
    const first = plateOf([]);
    expect(first.tag).toContain('data-tip="Fritz Haller · Debtor"');
    expect(first.plate).toContain('data-face="haller"');
    expect(first.plate).toContain('data-name-under="haller"');
    expect(first.words).toContain("Fritz Haller");
    const again = plateOf(["haller"]);
    expect(again.plate).toContain('data-face="haller"');
    expect(again.words).not.toMatch(/[A-Za-z]{2,}/);
  });
});

// Screen look 3, defect 9 (2026-12-05): Dips on the Trolley's car barn rewrites Before the next stop (4 of key or book)
// into Off at the car barn (5); its chip was a bare pencil, with no number and nothing to say what changed. Ruling 27
// (2026-12-04, built in the retuning's engine): nothing in a case moves on a turn number alone, so the car barn is the
// motorman's friend's wave's own, as he boards, not the Scene's third turn: the tell's row draws it beside the door.
describe("a Rewrite a wave brings as it comes in", () => {
  it("draws on the tell's row how many more symbols the step will take, and on the step's own tile, while the Scene shows nothing", async () => {
    await assets();
    const { firstTurnSession } = await import("../../src/shared/hooks/fixtures.ts");
    const { comingRewrites } = await import("../../src/encounter/band.ts");
    const { store, clock } = testStore();
    store.load(firstTurnSession(store.game, "rye_on_the_trolley_act2"));
    const told = (): EncounterView | null => {
      const e = store.getSnapshot().obs!.screen as EncounterView;
      return e.scene.tell?.onIn.some((p) => p.part === "rewrite") === true ? e : null;
    };
    for (let i = 0; i < 8 && told() === null; i++) {
      store.timeline.finish();
      clock.advance(400);
      expect((store.getSnapshot().obs!.screen as EncounterView).scene.intent, "the Scene moves nothing").toBeNull();
      store.press(store.getSnapshot().obs!.legal.find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 0)!.key);
    }
    store.timeline.finish();
    clock.advance(400);
    const e = told()!;
    expect(e, "the dry agents' tell, the car barn with it").not.toBeNull();
    const steps = e.beats.flatMap((b) => b.steps);
    expect(steps.find((s) => s.key === "before_the_next_stop")?.size).toBe(5);
    const tell = e.scene.tell!;
    // Her Mark's Rewrite words (Her Mark 4d, item 3; VOICE.md rule 7): the step by its name and what it turns into.
    expect(tell.text).toContain('; then "Before the next stop" turns into "Off at the car barn" (6 of key or book)');
    const chips = tellChips(tell, { actor: null, you: e.statuses, meter: e.meter, steps });
    expect(chips.map(look)).toEqual([
      { family: "board", sym: "arrive", times: null, n: String(tell.arrivals.reduce((n, a) => n + a.count, 0)), riders: [], byThen: null, faces: [...new Set(tell.arrivals.map((a) => a.enemy))] },
      { family: "harm", sym: "rewrite", times: null, n: "+1", riders: [], byThen: null, faces: [] },
    ]);
    expect(chips[1]!.tip.line).toContain("It will need 6 symbols instead of 5.");
    expect([...comingRewrites({ enc: e }, [{ intent: e.scene.intent, by: null, later: false }], tell)]).toEqual([["before_the_next_stop", { n: 1, later: false, stop: null, against: true, says: null }]]);
    const markup = render(store);
    expect(tagsWith(markup, { "data-rewrite-coming": "+1" })).toHaveLength(1);
    // The tell's row's first two chips: the door, then the pencil and its "+1".
    const row = markup.slice(markup.indexOf(`data-tell-wave="${tell.wave}"`));
    const drawn = [...row.matchAll(/data-chip-sym="([a-z]+)"(?: data-chip-n="([^"]*)")?/g)].slice(0, 2).map((x) => [x[1], x[2] ?? null]);
    expect(drawn).toEqual([["arrive", String(tell.arrivals.reduce((n, a) => n + a.count, 0))], ["rewrite", "+1"]]);
  });
});

describe("a man who goes for the case", () => {
  /** What his chip draws on turn 1, its words, and what the step's own tile says is coming. */
  async function goes(kase: string, action: string) {
    const { firstTurnSession } = await import("../../src/shared/hooks/fixtures.ts");
    const { comingRewrites } = await import("../../src/encounter/band.ts");
    const o = firstTurnSession(noir, kase as never).obs();
    if (o.screen.view !== "encounter") throw new Error("not an encounter");
    const e = o.screen; const him = e.enemies.find((x) => x.intent?.action === action)!;
    const chip = intentChips(him.intent!, { actor: him.statuses, you: e.statuses, meter: e.meter, steps: e.beats.flatMap((b) => b.steps) }).find((c) => c.sym === "rewrite" || c.sym === "emptied")!;
    const on = [...comingRewrites({ enc: e }, [{ intent: him.intent, by: him.name, later: him.justIn }], null).values()];
    return { sym: chip.sym, n: chip.n, takes: chip.takes, tile: on.map((x) => [x.n, x.later, x.stop]), empties: on.map((x) => x.empties), family: chip.family, against: on.map((x) => x.against) };
  }
  it("says how many more the step will ask, on him and on the step, in red on both: yellow is what somebody does for you", async () => {
    expect(await goes("coffee_in_the_jungle_act3", "answers_for_tuesday")).toMatchObject({ n: "+2", tile: [[2, false, "lips"]], family: "harm", against: [true] });
  });
  // A player had thrown away both cards that would have stopped him before he saw which they were (2026-12-23), and
  // another read what is emptied as so much less to pay (2026-12-25): it has a sign of its own, and never a minus.
  it("says a turn ahead that he empties the step, and what stops him, on him and on the step", async () => {
    for (const [kase, move, stop] of [["the_raid_wagon_act2", "strikes_it_out", "lips"], ["glass_plates", "puts_the_light_on", "boot"]] as const) {
      const said = await goes(kase, move);
      expect(said, move).toMatchObject({ sym: "emptied", n: expect.not.stringMatching(/[+−]/), tile: [[null, true, stop]] });
      expect(said.empties, "the step says as many as he does").toEqual([said.n === "all" ? "all" : Number(said.n)]);
    }
  });
  it("draws the symbols the step will take where he turns it round, and no number", async () => {
    const { n, takes, tile } = await goes("the_funhouse", "turns_the_glass_round");
    expect({ n, takes: [...takes!].sort(), tile }).toEqual({ n: null, takes: ["book", "boot", "lips"], tile: [[null, false, "lens"]] });
  });

  /** The turn somebody is at the case, its first or its second, one symbol short on `key`, with a card that brings it pitched. */
  async function lastOne(kase: string, turn: 1 | 2, key: string, card: string): Promise<string> {
    await assets();
    const { firstTurnState } = await import("../../src/shared/hooks/fixtures.ts");
    const first = firstTurnState(noir, kase);
    const next = turn === 1 ? null : step(noir, first, { t: "endTurn", payload: "" as never });
    if (next?.ok === false) throw new Error("no second turn");
    const state = structuredClone(next?.state ?? first) as GameState;
    if (state.screen.screen !== "encounter") throw new Error("no fight");
    const { enc } = state.screen;
    const at = progressSteps(enc.progress).find((x) => x.key === key) as { placed: number; def: { goals: readonly { goal: string; count?: number }[] } };
    at.placed = at.def.goals.find((g) => g.goal === "symbols")!.count! - 1;
    // Two of them: one to pitch, and one left that would stop him.
    const [{ uid }, other] = [enc.piles.hand[0]!, enc.piles.hand[1]!];
    for (const c of [uid, other.uid]) state.run.deck[c] = { ...state.run.deck[c]!, card: cardId(card) };
    const { store } = testStore();
    store.load(new Session(noir, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    store.timeline.finish();
    expect(render(store), "a card stops him").toContain('data-answer-of="');
    store.setStaging([uid], false);
    return render(store);
  }
  // Played, 2026-12-23: with the pitch that fills the step he was at his move is at the other instead, and the tab there
  // asked for the symbol that stops it on another turn, while he took what stops the first.
  it("asks on the step for what he takes this turn, though the pitch makes another move of his", async () => {
    const markup = await lastOne("the_raid_wagon_act2", 2, "rosas_story", "case_file");
    const tab = /data-rewrite-coming="[^"]*"[^>]*/.exec(markup.slice(markup.indexOf('data-step-key="get_her_clear"')))?.[0];
    expect(tab).toContain('data-stop="lips"');
  });
  // Played, 2026-12-23: the step full, he Hesitates, and the box beside his pause still asked for a card.
  it("asks for nothing where the pitch makes him Hesitate", async () => {
    // The grey one beside it is for his next turn, and stays.
    expect((await lastOne("the_undertaker", 1, "the_one_thats_nailed_shut", "sleeve_card")).replaceAll(/data-answer-of="[0-9]+" data-answer-later/g, "")).not.toContain('data-answer-of="');
  });
});

// Her Mark 4b (K5; rule 60): the flood's Scene. Rising hurts you, drawn as the water's hit, and each kind it names that
// stands in the water, drawn as the water's glyph with that kind's face and what lands; a kind with none standing gets no
// chip (nothing lands on nobody). Draining takes boxes off the red track, drawn as its advance with a minus.
describe("the water's chips", () => {
  const harm = (enemy: string, name: string, amount: number) => ({ part: "harm" as const, enemy: enemy as never, name, amount });
  const rising = (parts: readonly unknown[]) => ({ action: "the_flood" as never, name: "Rising", text: "Rising", hesitate: false, nothing: null, parts: parts as never });
  const meter = { name: "The water rises", filled: 2, size: 3 } as unknown as EncounterView["meter"];
  const ctx = { actor: null, you: { grit: 0, exposed: 0, shaken: 0, bleeding: 0 }, meter, steps: [] };

  it("draws a chip for each kind the water hurts now, its face and number, and none for a kind with nobody standing", () => {
    const chips = intentChips(rising([{ part: "hit", how: "water", hits: 1, perHit: 7, byThen: [] }, harm("deep_shift", "Deep Shift", 8), harm("torpedo", "Torpedo", 0)]), ctx);
    expect(chips.map(look)).toEqual([
      { family: "harm", sym: "water", times: null, n: "7", riders: [], byThen: null, faces: [] },
      { family: "board", sym: "water", times: null, n: "8", riders: [], byThen: null, faces: ["deep_shift"] },
    ]);
    expect(chips[1]!.tip).toEqual({ title: "Rising · Deep Shift 8", line: "Each Deep Shift takes 8.", page: "e:deep_shift" });
  });

  it("draws the drain as the red track's number going down", () => {
    const chips = intentChips({ ...rising([harm("deep_shift", "Deep Shift", 4), { part: "drain", n: 1 }]), name: "Draining" }, ctx);
    expect(chips.map(look).at(-1)).toEqual({ family: "case", sym: "advance", times: null, n: "−1", riders: [], byThen: null, faces: [] });
    expect(chips.at(-1)!.tip).toEqual({ title: "Draining · −1", line: "The water rises: 2 of 3, 1 less if you end now.", page: "t:advance" });
  });
});

describe("an offer", () => {
  it("shows what it gives you as a gift and what it costs you in red (the Croupier raises the stake)", () => {
    const parts = [{ part: "energy", n: 2 }, { part: "mech", by: "case", ev: "stake", n: 14, text: "every red costs you 14 more" }] as never;
    const chips = intentChips({ action: "raises_the_stake" as never, name: "Raises the Stake", text: "Raises the Stake", hesitate: false, nothing: null, parts }, { actor: null, you: { grit: 0, exposed: 0, shaken: 0, bleeding: 0 }, meter: null, steps: [] });
    expect(chips.map((c) => [c.family, look(c).sym, look(c).n])).toEqual([["case", "energy", "+2"], ["harm", "fist", "+14"]]);
    expect(chips[1]!.tip.line).toBe("Every red costs you 14 more.");
  });
});

// Her Mark 4d (the split's ruling 10): the Diver's Stand Between gives Mayor Hale its Block wherever the Diver stands, and
// its chip says so. Before, every Block given away read "the enemy on its left", the second Diver's shielding the first.
describe("a Block given to someone by name", () => {
  it("names who gains it, and wears his face", () => {
    const ctx = { actor: null, you: { grit: 0, exposed: 0, shaken: 0, bleeding: 0 }, meter: null, steps: [] };
    const standBetween = { action: "stand_between" as never, name: "Stand Between", text: "Stand Between", hesitate: false, nothing: null, parts: [{ part: "block", amount: 12, to: "named", enemy: "mayor_hale", name: "Mayor Hale" }] as never };
    const chips = intentChips(standBetween, ctx);
    expect(chips.map(look)).toEqual([{ family: "self", sym: "shield", times: null, n: "12", riders: [], byThen: null, faces: ["mayor_hale"] }]);
    expect(chips[0]!.tip).toEqual({ title: "Stand Between · Block 12", line: "Gives Mayor Hale 12 Block.", page: "t:block" });
  });
});
