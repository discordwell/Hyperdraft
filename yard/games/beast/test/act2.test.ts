// Act two (A4 r1, the act-two author, 2026-12-19): content/act2 holds every encounter of the Offices, staged. This reads
// the act alone and in the pack, which joins the three acts (content/index.ts, the stage's integrator): its cases deal only things the pack has and
// the cage's rules hold on them, its fights come in more than one shape and no call is promised on a turn it does not
// come, each room's way in names what it deals, the middle room holds Ruth (ask G2-ruth-flag), a Hard room's stop and
// its flag name the same thing (ask T5-walked-hard), every optional step pays and is not free (ask A1-optional-steps,
// LN325), and whole runs of the act end.

import { describe, expect, it } from "vitest";
import type { CaseId, EndingSays, EnemyDef, Game, Line } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { story } from "../bible/story.ts";
import type { Foe, Piece } from "../content/act2/index.ts";
import { ACT_TWO, ACT_TWO_PIECES, foeId, foeName, pieceCaseId } from "../content/act2/index.ts";
import { ACT_TWO_STEPS } from "../content/act2/steps.ts";
import { BIG_TURN, actTwoThingId } from "../content/act2/things.ts";
import { O5 } from "../content/her-name.ts";
import { game } from "../content/index.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { putsOf } from "../mechanics/cage/foes/index.ts";
import { CAGE } from "../mechanics/types.ts";

/** The pack, which joins the three acts (content/index.ts). */
const joined: Game = game;

const all = (p: Piece): readonly Foe[] => [...p.things, ...(p.then?.things ?? []), ...(p.calls ?? [])];
/** A picture's lines as a list: core's `EndingSays` is a list, one line, or null. */
const saysOf = (says: EndingSays): readonly Line[] => (says === null ? [] : Array.isArray(says) ? (says as readonly Line[]) : [says as Line]);
/** The cage operations of an enemy's move. */
const cageOpsOf = (a: EnemyDef["pattern"]["actions"][number]) => a.effect.filter((o) => o.op === "mech" && o.id === CAGE) as unknown as readonly { readonly ev: string; readonly n: number }[];

describe("act two's encounters", () => {

  // Regression (A4 r1, the act-two author): a call's intent says "calls one more in" whichever thing it calls, and each
  // of the case's calls comes once (mechanics/cage/index.ts `call`), so a call in a cycle would promise one more on a
  // turn nothing comes. Every call is in its thing's opener, names a call its case lists, and no two moves call the same.
  // SCP-914's (2026-12-22) is the move its rule shows once he has aimed at it, and its room's calls come `again`.
  it("call only in a thing's opener, each of its case's calls once, and each call the case lists is made", () => {
    // In a room one hand long everything is asleep, so nobody in it calls.
    for (const p of ACT_TWO_PIECES.filter((x) => x.oneHand === undefined)) {
      const c = ACT_TWO.cases.find((x) => x.id === pieceCaseId(p))!;
      const { calls = [], again } = (c.mech?.[CAGE] ?? {}) as { readonly calls?: readonly string[]; readonly again?: true };
      const made: number[] = [];
      for (const k of p.things) {
        const def = joined.content.enemies[foeId(k)]!;
        for (const a of def.pattern.actions)
          for (const o of cageOpsOf(a).filter((x) => x.ev === "call")) {
            expect([def.name, a.name, again === true ? putsOf(def.id)?.move === a.name : def.pattern.opener.includes(a.id)]).toEqual([def.name, a.name, true]);
            made.push(o.n);
          }
      }
      // Two of one kind would make its calls twice: a caller stands once in its room.
      expect([p.key, new Set(made).size, made.length]).toEqual([p.key, made.length, made.length]);
      expect([p.key, [...made].sort()]).toEqual([p.key, calls.map((_, i) => i)]);
    }
  });
});

// A4 r3 (the act-two author, 2026-12-21): the owner's words of 2026-12-21 on the Offices.
describe("act two's Hard rooms and its boss, as the owner named them", () => {
  const hard = ACT_TWO_PIECES.filter((p) => p.kind === "hard");

  // LN703: "The elites really should be famous/popular SCPs!", each credited (LN709) and none of them 173 or 682, which
  // the owner put early and late (LN716: SCP-173 early, SCP-682 late).
  it("are three famous SCPs, each the first thing of its room, named by its number and credited", () => {
    const named = hard.map((p) => foeName(p.things[0]));
    expect(named.every((n) => /^SCP-\d{3,4}$/.test(n))).toBe(true);
    expect(new Set(named).size).toBe(3);
    expect(named.filter((n) => n === "SCP-173" || n === "SCP-682")).toEqual([]);
    const credits = (story.strings ?? []).filter((s) => s.path.startsWith("credits/entries/")).map((s) => s.path);
    expect(named.map((n) => credits.includes(`credits/entries/${n.toLowerCase()}`))).toEqual(named.map(() => true));
  });

  // 2026-12-25, a ruling (BRIEF 5.166): her name is a black box and O5 wherever a player reads it. Regression (LN702): every
  // line, name, title and flag called her the Director.
  it("have a black box before O5 in every name, title and line a player reads, and no other name for her", () => {
    const lines = story.scenes.flatMap((s) => [s.title, ...(s.lines ?? []), ...(s.opening === undefined ? [] : [s.opening]), ...(s.close === undefined ? [] : [s.close])].map((l) => (typeof l === "string" ? l : l.text)));
    const named = [
      ...lines,
      ...story.cast.map((c) => c.name),
      ...Object.values(joined.content.enemies).map((e) => e.name),
      ...Object.values(joined.content.cases).flatMap((c) => [c.name, c.opening?.says ?? "", ...(c.marks ?? [])]),
      ...Object.values(joined.content.people).map((p) => p.name),
      ...Object.values(joined.content.flags).flatMap((f) => [f.name ?? "", f.meaning ?? ""]),
      ...(joined.content.map?.scenes ?? []).flatMap((r) => r.panels.flat().flatMap((x) => saysOf(x.says).map((l) => l.says))),
      ...joined.content.acts.flatMap((a) => [...(a.opening ?? []), ...(a.closing ?? [])].flat().flatMap((x) => saysOf(x.says).map((l) => l.says))),
    ];
    expect(named.filter((t) => /\bdirector\b|\bO-?5\b/i.test(t.replaceAll(O5, "")))).toEqual([]);
    expect(named.filter((t) => t.includes(O5)).length).toBeGreaterThan(3);
  });

  /** The things of a room on the board as its fight starts, by kind, with their nerve then (the difficulty's included). */
  const startOf = (p: Piece, difficulty: "regular" | "hard") => {
    const s = encounterState(joined, { caseId: pieceCaseId(p) as CaseId, difficulty, soured: false, deck: [{ card: kindId("surprise"), upgraded: false, tier: 0 }], relics: [], flags: [], hp: 70 }, 1);
    if (s.screen.screen !== "encounter") throw new Error(`${p.key} is not a fight`);
    return s.screen.enc.enemies.map((e) => ({ enemy: e.enemy as string, nerve: e.hp }));
  };

  // Regression (A4 r3, the fixer; LN746, from the balance paper: "The two engine decks shut it on turn 1, landing 140 and
  // 193 Fright with 49 to 63 bars standing. O5 has to still stand after a first turn of about 190 Fright and 60 bars, or
  // act before it."): she stood at 72 nerve. Now her nerve is past the whole turn's Fright, so not even a turn that lands
  // all of it on her runs her in, whatever the bars, and she makes her move before the next. On Hard only since
  // 2026-12-22 (the Hard tuning): her nerve is 175, a tenth more on Hard, and Regular's boss may fall to such a turn.
  it("stand O5 past a first turn of 190 Fright on Hard", () => {
    const boss = ACT_TWO_PIECES.find((p) => p.kind === "boss")!;
    const her = startOf(boss, "hard").find((e) => e.enemy === actTwoThingId("director"))!;
    expect(her.nerve).toBeGreaterThan(BIG_TURN.fright);
  });

  // Regression (A4 r3, the fixer; LN746: "an elite of Act 2 or 3 still stands after a turn of 150 to 250 Fright"): the
  // engine decks shut an Act 2 Hard room on turn 1 in 5 of 6 meetings, its SCP at 40 to 62 nerve. On Hard only since
  // 2026-12-22 (the Hard tuning), as O5.
  it("stand each Hard room's SCP past a drawing deck's big turn of Act 2 on Hard", () => {
    for (const p of hard) {
      const lead = startOf(p, "hard").find((e) => e.enemy === foeId(p.things[0]))!;
      expect([p.key, lead.nerve > BIG_TURN.elite]).toEqual([p.key, true]);
    }
  });
});

describe("act two's optional steps", () => {

  // LN325: a step that is mostly upside is not handed over as take-or-leave.
  it("each ask a harder fight or a choice of two, and can be met", () => {
    for (const step of ACT_TWO_STEPS) {
      const p = ACT_TWO_PIECES.find((x) => x.key === step.piece)!;
      const j = step.judge;
      if (j.judge === "last") expect([step.piece, all(p).includes(j.thing) && all(p).length > 1]).toEqual([step.piece, true]);
      // Behind one door: a room whose second wave comes once the first is shut in cannot be one cell.
      if (j.judge === "one-cell") expect([step.piece, p.then === undefined && p.things.length + (p.calls?.length ?? 0) > 1]).toEqual([step.piece, true]);
    }
  });
});
