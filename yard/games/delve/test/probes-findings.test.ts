// The defects the probes' players found in T5 r1 (the run's results/T5/r1/p1/triage.md, findings F1 to F11), one
// example each, written by the triage to fail until the fixer fixes the defect at its cause. Each title names its
// finding; the triage's report holds the players' lines.

import { describe, expect, it } from "vitest";
import type { EventBlock, Game, GameState, LeadId } from "../../../packages/core/src/index.ts";
import { clauses, cloneState, legalActions, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { MIDPOINT_DAY, eliteDays } from "../../../packages/core/src/run/leads.ts";
import { actionNames, renderObservation } from "../../../packages/protocol/src/index.ts";
import { applyBatch, newSession } from "../../../packages/players/src/session.ts";
import { game as pack } from "../content/index.ts";
import { forgeMenu } from "../mechanics/course/forge.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS } from "../mechanics/course/kinds.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { courseText } from "../mechanics/course/words.ts";
import { COURSE } from "../mechanics/types.ts";
import { deckOf, edit, fightOf, fixture, flat, foeAt, inHand, raise, work } from "./helpers/course-fixture.ts";

/** The foes a step made lose their next move (core's `hesitate`: its intent turned to Hesitate), in order. */
const hesitated = (events: readonly EventBlock[]): number[] => flat(events).flatMap((e) => (e.e === "intent" && e.hesitate === true ? [e.actor as number] : []));

const BRACES = ["brace", "brace", "brace", "brace"] as const;

/** A foe's intent text in a fixture fight, by its place in the row. */
function intentText(key: string, at: number, game: Game = fixture): string {
  const v = observe(game, fightOf(key, [...BRACES], { game })).screen;
  if (v.view !== "encounter") throw new Error("not a fight");
  const text = v.enemies[at]?.intent?.text;
  if (text === undefined) throw new Error(`${key}: foe ${at} shows no intent`);
  return text;
}

/** The pack's board on day `day` of act 1 with these leads open and this ore in the pack, on a hard run. */
function board(day: number, leads: readonly LeadId[], ore: Readonly<Record<number, number>> = {}): GameState {
  const s = cloneState(newRun(pack, { seed: seed(11), difficulty: "hard" }));
  s.screen = { screen: "board" };
  s.run.day = day;
  s.run.leads = leads.map((lead) => ({ lead, lastDay: day, soured: false }));
  s.run.mech = { ...s.run.mech, [COURSE]: { ore } };
  return s;
}
const ACT1 = pack.content.acts[0]!;

describe("F1: a foe's hit words are shown with its intent", () => {
  it("F1: a reach hit, a battering hit and a hit that leaves rime say so where the intent is read", () => {
    // The Salt (no night thing here): a Cage-Tender's Bar batters, a Stair Watch's Spear reaches. The Fell: the
    // Ice-Cave Thing's Frost Breath leaves rime on two blocks.
    expect(intentText("three", 2)).toMatch(/reach|past (your )?walls/i);
    expect(intentText("three", 1)).toMatch(/batter|walls twice|twice as hard/i);
    expect(intentText("thaw", 0)).toMatch(/rime|freez/i);
  });
});

describe("F2: the forge is open on every board day", () => {
  it("F2: on a day a lead must be followed, the forge's raises are still offered (none of them ends the day)", () => {
    const s = board(pack.content.economy.daysPerAct - 1, [ACT1.midpoint], { 2: 6 });
    const keys = legalActions(pack, s).map((l) => l.key);
    expect(keys.some((k) => k.startsWith("follow"))).toBe(true);
    expect(keys.filter((k) => k.startsWith(`mech:${COURSE}:raise:`)).length).toBeGreaterThan(0);
  });
});

describe("F3: Hard's first elite lead arrives in a six-day act", () => {
  it("F3: every day the act's elites are rolled for is a day a lead arrives, and not the midpoint's", () => {
    const last = pack.content.economy.daysPerAct;
    // Day 2 opens the board with its leads; days 3 to the last but two each bring one (core days.ts startDay).
    const arrives = (d: number) => d === 2 || (d >= 3 && d <= last - 2 && d !== MIDPOINT_DAY);
    for (let i = 0; i < 40; i++) {
      const run = newRun(pack, { seed: seed(1000 + i), difficulty: "hard" }).run;
      for (const act of [1, 2, 3] as const) {
        const days = eliteDays(pack, { ...run, act });
        expect(days.filter((d) => !arrives(d)), `seed ${1000 + i} act ${act}`).toEqual([]);
      }
    }
  });
});

describe("F4: a night thing in the dark when a light is set down shies, though the front falls in the same Work", () => {
  it("F4: a Lampstone laid, then a Mattock that kills the front wolf: the wolf behind, in the dark when the light fell, shies", () => {
    const s = fightOf("pack", ["lamp", ["mattock", 4], ...BRACES]);
    const back = foeAt(s, 1);
    const { events } = work(s, `${inHand(s, "lamp")[0]}@0,${inHand(s, "mattock")[0]}@1`);
    expect(hesitated(events)).toEqual([back]);
  });

  it("F4's twin, which holds now and must hold after: the front wolf killed first, then the light: the wolf now in front does not shy", () => {
    const s = fightOf("pack", ["lamp", ["mattock", 4], ...BRACES]);
    const { events } = work(s, `${inHand(s, "mattock")[0]}@0,${inHand(s, "lamp")[0]}@2`);
    expect(hesitated(events)).toEqual([]);
  });
});

describe("F5: the forge offers only raises that change a card", () => {
  it("F5: every card the forge offers to raise reads differently a tier up, and no offer names its card twice", () => {
    const keys: KindKey[] = ["swing", "grain", "lamp", "pail", "temper", "lode", "fold", "pick", "wall", "brace"];
    const run = fightOf("tor", keys).run;
    const t = courseTuning(fixture);
    const offers = forgeMenu(fixture, run, { ore: { 2: 99 } });
    expect(offers.length).toBeGreaterThan(0);
    for (const o of offers) {
      const inst = run.deck[Number(o.payload.replace(/^raise:/, "")) as never]!;
      const key = (Object.keys(KINDS) as KindKey[]).find((k) => `delve_${k}` === inst.card)!;
      expect(courseText(KINDS[key].course, inst.tier + 1, t), o.name).not.toBe(courseText(KINDS[key].course, inst.tier, t));
      expect(o.name).not.toMatch(/^Raise Raise/);
    }
  });
});

describe("F6: the text game takes a turn of several cards in the words its action list uses", () => {
  it("F6: two one-card Works from the list, joined as one row, are one legal Work", () => {
    const { state } = newSession(pack, "delve", 1000003, "hard");
    const named = actionNames(observe(pack, state)).map((n) => n.name);
    const at = (block: number) => named.map((n) => new RegExp(`^Work: (.+) on ${block}$`).exec(n)?.[1]).filter((x): x is string => x !== undefined);
    const [a] = at(1);
    const b = at(2).find((x) => x !== a);
    if (a === undefined || b === undefined) throw new Error(`no two one-card Works on blocks 1 and 2: ${named.join(" | ")}`);
    const r = applyBatch(pack, state, [`Work: ${a} on 1, ${b} on 2`], 1);
    expect(r.stop?.stop === "rejected" ? r.stop.reason : null).toBeNull();
    expect(r.lines).toHaveLength(1);
  });

  it("F6: a row the game refuses says why, in the module's words", () => {
    const { state } = newSession(pack, "delve", 1000003, "hard");
    const r = applyBatch(pack, state, ["endTurn:99999@0"], 1);
    expect(r.stop?.stop).toBe("rejected");
    expect(r.stop?.stop === "rejected" ? r.stop.reason : "").not.toMatch(/: illegal$/);
  });
});

describe("F7: the seam's line lists no card for a covered face", () => {
  it("F7: with a wall built on the last block, no card in hand reaches the face", () => {
    const s = fightOf("wolf", ["pick", "wall", ...BRACES]);
    const s0 = edit(s, (es, c) => raise(es, c, deckOf(s, "wall")[0]!, 3, { health: 10 }));
    const text = renderObservation(observe(fixture, s0));
    expect(text).toMatch(/Seam: 4 bluesilver ore left/);
    expect(text).not.toMatch(/Seam: [^\n]*dig it with/);
    expect(text).toMatch(/Seam: [^\n]*Drystone Wall on the last block covers the face, so nothing can dig/);
  });
});

describe("F8: the board speaks the game's own words", () => {
  it("F8: a forced lead names this act's day, and no lead shows the first game's hints, red pencil or a relic the pack cannot give", () => {
    const day = pack.content.economy.daysPerAct - 1;
    const text = renderObservation(observe(pack, board(day, [ACT1.midpoint, ACT1.elites[0]!])));
    expect(text).toMatch(/Today you can only follow/);
    expect(text).not.toMatch(/day 1[01]\b/);
    expect(text).not.toMatch(/Hints: boot|red pencil/);
    expect(Object.keys(pack.content.relics)).toEqual([]);
    expect(text).not.toMatch(/\ba relic\b/);
  });

  it("F8: an `if` with nothing in its then-branch reads with no stray comma and semicolon (the kit's pieces on Stowe)", () => {
    const empty = Object.values(pack.content.enemies).flatMap((e) =>
      e.pattern.actions.filter((a) => a.effect.some((op) => op.op === "if" && op.then.length === 0)).map((a) => ({ who: e.name, action: a })),
    );
    expect(empty.length).toBeGreaterThan(0);
    for (const { who, action } of empty) expect(clauses({ game: pack, combat: null, voice: "it" }, action.effect), `${who}: ${action.name}`).not.toMatch(/,\s*[;,]|,\s*$/);
  });
});

describe("F9: a card's width and the pack's ore are on the screen", () => {
  it("F9: the hand shows a card's width, its only cost", () => {
    const text = renderObservation(observe(fixture, fightOf("pack", ["mattock", ...BRACES])));
    const line = text.split("\n").find((l) => /Mattock/.test(l) && /#\d+/.test(l));
    expect(line).toMatch(/2 blocks|width 2|2 wide/i);
  });

  it("F9: the board shows the ore the pack holds", () => {
    const text = renderObservation(observe(pack, board(2, [], { 2: 5 })));
    expect(text).toMatch(/5 bluesilver|bluesilver[^\n]{0,4}5\b/);
  });
});

// The fixer's examples (T5 r1 p1 fixer): the parts of each finding the triage's examples above do not hold.
describe("the findings' other parts", () => {
  /** Wins the fixture's wolf fight in two Works with `ore` in the pack first: the state after, on the screen the win leads to. */
  function wonWith(ore: Readonly<Record<number, number>>): GameState {
    const s = cloneState(fightOf("wolf", ["mattock", "pick", "chisel", "brace", "brace", "brace"]));
    s.run.mech = { ...s.run.mech, [COURSE]: { ore } };
    const uid = (x: GameState, k: KindKey) => inHand(x, k)[0]!;
    const one = work(s, `${uid(s, "mattock")}@0,${uid(s, "pick")}@3`).state;
    return work(one, `${uid(one, "mattock")}@0,${uid(one, "pick")}@2,${uid(one, "chisel")}@3`).state;
  }

  it("F2: the reward screen after a fight offers the forge, and a raise there leaves the card choice open", () => {
    const s = wonWith({ 2: 4 });
    expect(s.screen.screen).toBe("reward");
    const raise = legalActions(fixture, s).find((l) => l.key.startsWith(`mech:${COURSE}:raise:`));
    if (raise === undefined) throw new Error("the reward screen offers no raise");
    const r = step(fixture, s, raise.action);
    if (!r.ok) throw new Error("the raise was refused");
    expect(r.state.screen).toEqual(s.screen);
    const text = renderObservation(observe(fixture, r.state));
    expect(text).toMatch(/Choose a card:/);
  });

  it("F2: the board lists each forge offer by the name its action is typed by, and the next face it makes", () => {
    const s = board(2, [], { 2: 6 });
    const offers = renderObservation(observe(pack, s))
      .split("\n")
      .filter((l) => l.startsWith("  Forge "));
    expect(offers.length).toBeGreaterThan(0);
    const named = actionNames(observe(pack, s)).map((n) => n.name);
    for (const line of offers) {
      const m = /^ {2}(.+ \(\d+ \S+ ore\)): (Width \d+\. .+)$/.exec(line);
      if (m === null) throw new Error(`a forge line without its name, price and next face: ${line}`);
      expect(named).toContain(m[1]);
      const typed = applyBatch(pack, s, [m[1]!], 1);
      expect(typed.stop).toBeNull();
    }
  });

  it("F3: Hard's elite must be followed the day before the midpoint must be, whatever the economy's firstEliteBy says", () => {
    const late: Game = { ...pack, content: { ...pack.content, economy: { ...pack.content.economy, hard: { ...pack.content.economy.hard, firstEliteBy: 5 } } } };
    const day = late.content.economy.daysPerAct - 1;
    const s = board(day - 1, [ACT1.midpoint, ACT1.elites[0]!]);
    const v = observe(late, s).screen;
    if (v.view !== "board") throw new Error("not the board");
    expect(v.mustFollow).toEqual({ lead: ACT1.elites[0], rule: 132 });
  });

  it("F3: no lead is said to be pushed off by tomorrow's new lead on a day before which none arrives", () => {
    const last = pack.content.economy.daysPerAct;
    // The day before the last board day: no lead arrives on the last board day (rule 114: days 3 to the last but two).
    const s = board(last - 2, []);
    const all = Object.values(pack.content.leads).filter((l) => l.id !== ACT1.midpoint && !ACT1.elites.includes(l.id)).slice(0, pack.content.economy.leadCap);
    s.run.leads = all.map((l) => ({ lead: l.id, lastDay: last - 1, soured: false }));
    const v = observe(pack, s).screen;
    if (v.view !== "board") throw new Error("not the board");
    expect(v.leads.length).toBe(pack.content.economy.leadCap);
    expect(v.leads.filter((l) => l.pushedOutNext)).toEqual([]);
  });

  it("F8: a game that gives no days off names none on the board", () => {
    const text = renderObservation(observe(pack, board(2, [ACT1.elites[0]!])));
    expect(text).toMatch(/^Leads:$/m);
    expect(text).not.toMatch(/days off left/);
  });

  it("F1: the screen's hit part carries the attack's hit words, for a screen to mark", () => {
    const v = observe(fixture, fightOf("three", [...BRACES])).screen;
    if (v.view !== "encounter") throw new Error("not a fight");
    const parts = v.enemies.map((e) => e.intent?.parts.find((p) => p.part === "hit"));
    expect(parts.map((p) => (p?.part === "hit" ? (p.flags ?? []) : null))).toEqual(expect.arrayContaining([["reach"], ["batter"]]));
  });

  it("F6: a turn typed with its cards out of block order is the same Work, and a typed card not in hand is refused in the course's words", () => {
    const { state } = newSession(pack, "delve", 1000003, "hard");
    const named = actionNames(observe(pack, state)).map((n) => n.name);
    const at = (block: number) => named.map((n) => new RegExp(`^Work: (.+) on ${block}$`).exec(n)?.[1]).filter((x): x is string => x !== undefined);
    const [a] = at(1);
    const b = at(2).find((x) => x !== a)!;
    const one = applyBatch(pack, state, [`Work: ${a} on 1, ${b} on 2`], 1);
    const two = applyBatch(pack, state, [`Work: ${b} on 2, ${a} on 1`], 1);
    expect([one.stop, two.stop, two.lines.length]).toEqual([null, null, 1]);
    expect(two.lines[0]!.key).toBe(one.lines[0]!.key);
    const none = applyBatch(pack, state, ["Work: Nothing Card #99999 on 1"], 1);
    // T5 r3 (LN32 (3)): it read "unknown command"; the course names the card it cannot find.
    expect(none.stop?.stop === "rejected" ? none.stop.reason : "").toMatch(/Nothing Card #99999 is not a card in your hand/);
    const zero = applyBatch(pack, state, [`Work: ${a} on 0`], 1);
    expect(zero.stop?.stop === "rejected" ? zero.stop.reason : "").toMatch(/block 0: the course's blocks are counted from 1/);
  });
});
