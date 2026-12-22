// Act two (A4 r1, the act-two author, 2026-12-19): content/act2 holds every encounter of the Offices, staged. This reads
// the act alone and in the pack, which joins the three acts (content/index.ts, the stage's integrator): its cases deal only things the pack has and
// the cage's rules hold on them, its fights come in more than one shape and no call is promised on a turn it does not
// come, each room's way in names what it deals, the middle room holds Ruth (ask G2-ruth-flag), a Hard room's stop and
// its flag name the same thing (ask T5-walked-hard), every optional step pays and is not free (ask A1-optional-steps,
// LN325), and whole runs of the act end.

import { describe, expect, it } from "vitest";
import type { CaseId, EndingSays, EnemyDef, Game, Line } from "../../../packages/core/src/index.ts";
import { HERO } from "../../../packages/core/src/index.ts";
import { encounterState, greedyPolicy, playRun, rand, randomPolicy, seedsOf } from "../../../packages/sim/src/index.ts";
import { story } from "../bible/story.ts";
import type { Piece } from "../content/act2/index.ts";
import { ACT_TWO, ACT_TWO_CAST, ACT_TWO_LOOSE, ACT_TWO_PIECES, RUTH_HELD, pieceCaseId, sceneOf } from "../content/act2/index.ts";
import { ACT_TWO_STEPS } from "../content/act2/steps.ts";
import type { ActTwoThingKey } from "../content/act2/things.ts";
import { ACT_TWO_THINGS, ACT_TWO_THING_KEYS, BIG_TURN, actTwoThingId } from "../content/act2/things.ts";
import { game } from "../content/index.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { cageCheck, undoBounds } from "../mechanics/cage/data.ts";
import { putsOf } from "../mechanics/cage/foes/index.ts";
import { CAGE } from "../mechanics/types.ts";

/** The pack, which joins the three acts (content/index.ts). */
const joined: Game = game;
/** Act 2 alone: the pack with the Offices as its only act, so a whole run here starts at their cold open. */
const alone: Game = { ...game, content: { ...game.content, acts: [ACT_TWO.act] } };

const all = (p: Piece): readonly ActTwoThingKey[] => [...p.things, ...(p.then?.things ?? []), ...(p.calls ?? [])];
/** A picture's lines as a list: core's `EndingSays` is a list, one line, or null. */
const saysOf = (says: EndingSays): readonly Line[] => (says === null ? [] : Array.isArray(says) ? (says as readonly Line[]) : [says as Line]);
const mine = new Set<string>([...ACT_TWO.cases.map((c) => c.id as string), ...ACT_TWO.enemies.map((e) => e.id as string)]);
/** The cage operations of an enemy's move. */
const cageOpsOf = (a: EnemyDef["pattern"]["actions"][number]) => a.effect.filter((o) => o.op === "mech" && o.id === CAGE) as unknown as readonly { readonly ev: string; readonly n: number }[];

describe("act two's encounters", () => {
  it("deal only things the joined pack has, and the cage's rules hold on them (no cut past the starter's bars, no mend of a whole nerve)", () => {
    const missing = ACT_TWO.cases.flatMap((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].filter((e) => joined.content.enemies[e.enemy] === undefined).map((e) => `${c.id}: ${e.enemy}`));
    expect(missing).toEqual([]);
    expect(cageCheck(joined).filter((f) => [...mine].some((id) => f.path.includes(id)))).toEqual([]);
    const bounds = undoBounds(joined);
    for (const e of ACT_TWO.enemies)
      for (const a of e.pattern.actions) {
        const cut = cageOpsOf(a).filter((o) => o.ev === "cut").reduce((n, o) => n + o.n, 0);
        expect([a.name, cut <= bounds.bars]).toEqual([a.name, true]);
      }
  });

  it("hold ordinary rooms, Hard rooms and the boss, in more than one shape", () => {
    expect([...new Set(ACT_TWO.cases.map((c) => c.tier))].sort()).toEqual(["boss", "elite", "normal"]);
    // Together, in order (a second wave by a named way, once the first is shut in), a call, and a thing hiding.
    expect(ACT_TWO.cases.some((c) => c.waves.length === 0 && c.enemies.length > 1)).toBe(true);
    expect(ACT_TWO.cases.some((c) => c.waves.length > 0)).toBe(true);
    expect(ACT_TWO.cases.filter((c) => c.waves.length > 0).every((c) => c.waves.every((w) => w.turn === null && w.via !== undefined && c.place.ways.some((x) => x.id === w.via)))).toBe(true);
    expect(ACT_TWO_PIECES.some((p) => p.calls !== undefined)).toBe(true);
    // A thing hides where its room lists it (A4 r3: the one that hid by its own data, Every Warning's, was replaced by LN703).
    expect(ACT_TWO_PIECES.some((p) => p.hides !== undefined) || ACT_TWO_THING_KEYS.some((k) => ACT_TWO_THINGS[k].hides === true)).toBe(true);
    // Each tier in more than one shape: of its pieces, not all are dealt the same way.
    const shape = (p: Piece) => [p.then === undefined ? "together" : "in order", p.calls === undefined ? "" : "calls", p.hides === undefined && !p.things.some((k) => ACT_TWO_THINGS[k].hides === true) ? "" : "hides", p.things.length === 1 ? "alone" : ""].join("/");
    for (const kinds of [["open", "fight", "odd", "middle", "post"], ["hard"]] as const) expect(new Set(ACT_TWO_PIECES.filter((p) => (kinds as readonly string[]).includes(p.kind)).map(shape)).size).toBeGreaterThan(1);
  });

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
        const def = ACT_TWO.enemies.find((e) => e.id === actTwoThingId(k))!;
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

  it("say how every move that hits lands, and give a move that only calls no way of landing", () => {
    for (const e of ACT_TWO.enemies)
      for (const a of e.pattern.actions) {
        const hits = a.effect.some((o) => o.op === "attack");
        expect([e.name, a.name, a.how !== undefined]).toEqual([e.name, a.name, hits]);
      }
  });

  it("use each of the act's kinds, and list every thing and person for the art plan", () => {
    const used = new Set(ACT_TWO_PIECES.flatMap(all));
    expect(ACT_TWO_THING_KEYS.filter((k) => !used.has(k))).toEqual([]);
    const listed = new Set(ACT_TWO_CAST.map((c) => c.id));
    expect([...used].map(actTwoThingId).filter((id) => !listed.has(id))).toEqual([]);
    expect(ACT_TWO.people.map((p) => p.id).filter((id) => !listed.has(id))).toEqual([]);
    expect(new Set(ACT_TWO_THING_KEYS.map((k) => ACT_TWO_THINGS[k].name)).size).toBe(ACT_TWO_THING_KEYS.length);
    expect(ACT_TWO_PIECES.map(pieceCaseId)).toEqual(ACT_TWO.cases.map((c) => c.id));
  });

  it("place nobody in a room the act does not name, and give every row scene's, the opening's and the closing's speakers a name", () => {
    const people = new Set(ACT_TWO.people.map((p) => p.id as string));
    expect(ACT_TWO.cases.flatMap((c) => c.people.filter((p) => !people.has(p.who)).map((p) => `${c.id}: ${p.who}`))).toEqual([]);
    const lines = [...ACT_TWO.scenes.flatMap((s) => s.panels.flat().flatMap((p) => saysOf(p.says))), ...[...(ACT_TWO.act.opening ?? []), ...(ACT_TWO.act.closing ?? [])].flat().flatMap((p) => saysOf(p.says))];
    const unnamed = lines.filter((l) => l.who !== HERO && !(l.who.by === "person" ? people.has(l.who.person) : l.who.by === "enemy" && joined.content.enemies[l.who.enemy] !== undefined));
    expect(unnamed.map((l) => l.says)).toEqual([]);
  });

  it("open the act on its own opening scene and close it on its own closing scene", () => {
    expect((ACT_TWO.act.opening ?? []).length).toBeGreaterThan(0);
    expect((ACT_TWO.act.closing ?? []).length).toBeGreaterThan(0);
  });
});

describe("Ruth, held", () => {
  // Ask G2-ruth-flag: the Rest room's page reads Ruth as held from the run in Act 2 holding `beast_ruth_held`
  // (client/fixtures.ts `RUTH_HELD`), which the pack's middle room must set.
  it("is set as the middle room closes, under the id the client reads, and no picture shows her after it", () => {
    expect(RUTH_HELD as string).toBe("beast_ruth_held");
    const middle = ACT_TWO.cases.filter((c) => ACT_TWO.kinds.middle.includes(c.id));
    expect(middle.map((c) => c.onClose.some((o) => o.op === "setFlag" && o.flag === RUTH_HELD))).toEqual([true]);
    expect(ACT_TWO.flags.some((f) => f.id === RUTH_HELD)).toBe(true);
    // A pool room can stand past the middle row, so none shows her; nor do the last guard post and the boss.
    const after = ACT_TWO_PIECES.filter((p) => !["open", "middle"].includes(p.kind));
    expect(after.filter((p) => (p.people ?? []).some((x) => x.who === "beast_keeper")).map((p) => p.key)).toEqual([]);
  });
});

describe("a Hard room walked past", () => {
  it("names on its stop the thing its flag later says is loose, and tells act three which thing that is", () => {
    const hard = ACT_TWO.cases.filter((c) => c.tier === "elite");
    expect(hard.length).toBe(3);
    for (const c of hard) {
      const flag = ACT_TWO.flags.find((f) => f.id === ACT_TWO.passed[c.id])!;
      expect([c.id, (c.marks ?? []).some((m) => m === (flag.name ?? "").replace(/, loose ahead$/, ""))]).toEqual([c.id, true]);
      const loose = ACT_TWO_LOOSE.find((x) => x.flag === flag.id)!;
      expect([c.id, c.enemies[0]!.enemy]).toEqual([c.id, loose.thing]);
    }
  });
});

// Each of Act 2's kinds by the words his lines use for it. A way in names only what its room deals, and names at least one
// of its things (an Unknown room deals a fight, so its way in says who is in it).
const WORD: Readonly<Record<ActTwoThingKey, RegExp>> = {
  security: /\bguards?\b/i,
  clerk: /\bclerks?\b|\bat its desks\b/i,
  typewriter: /\btypewriters?\b/i,
  lab_rat: /\brats?\b/i,
  specimen: /\bsmall things\b/i,
  masked: /\bmen in masks\b/i,
  head: /\bhead of the table\b/i,
  vents: /\bup in the vents\b/i,
  white: /\bsomething in here\b/i,
  quiet: /\bwhatever's in there\b/i,
  scp_914: /\bSCP-914\b/,
  copy: /\bwrong copies\b/i,
  scp_049: /\bSCP-049\b/,
  patient: /\bthe ones he's cured\b|\bpatients?\b/i,
  scp_106: /\bSCP-106\b/,
  director: /\bO-5\b/,
};

describe("act two's words", () => {
  /** What a piece's way in says: its case's opening, or the row's scene that says it. */
  const said = (p: Piece): string => sceneOf(p.scene).opening?.text ?? "";

  // Regression (A4 r1): Her Desk, No Such Department and Every Warning dealt things their ways in never named, and the
  // Director's lift showed one more guard than "the last guards" left her.
  it("name, in each room's way in, a thing the room deals, and no kind it does not deal", () => {
    const named = (p: Piece) => ACT_TWO_THING_KEYS.filter((k) => WORD[k].test(said(p)));
    const wrong = ACT_TWO_PIECES.flatMap((p) => named(p).filter((k) => !all(p).includes(k)).map((k) => `${p.key}: names ${k}`));
    expect(wrong).toEqual([]);
    const silent = ACT_TWO_PIECES.filter((p) => !named(p).some((k) => all(p).includes(k)) && sceneOf(p.scene).opening?.by === "player").map((p) => p.key);
    expect(silent).toEqual([]);
    expect(said(ACT_TWO_PIECES.find((p) => p.kind === "post")!)).not.toMatch(/\blast guards\b/i);
  });

  it("play every line of the middle room and the last guard post, the after-the-fight lines on the next row", () => {
    for (const kind of ["middle", "post"] as const) {
      const p = ACT_TWO_PIECES.find((x) => x.kind === kind)!;
      const s = sceneOf(p.scene);
      const played = ACT_TWO.scenes.filter((r) => r.id === s.key || r.id === `${s.key}-after`).flatMap((r) => r.panels.flat().flatMap((x) => saysOf(x.says).map((l) => l.says)));
      expect([s.key, played]).toEqual([s.key, [s.opening!, ...(s.lines ?? [])].map((l) => l.text)]);
      const after = ACT_TWO.scenes.find((r) => r.id === `${s.key}-after`);
      if (after !== undefined) expect(after.row).toBe(ACT_TWO.scenes.find((r) => r.id === s.key)!.row + 1);
    }
  });

  // LN17, the owner's example: after Act 2's first fight he signs off to the shelters' screens.
  it("sign off to the camera after the cold open, on the row after it", () => {
    const signOff = ACT_TWO.scenes.find((r) => r.id === "a2-sign-off")!;
    expect(signOff.row).toBe(1);
    expect(signOff.panels.flat().flatMap((x) => saysOf(x.says).map((l) => l.says))).toEqual(["If you liked that, please shut the door behind you."]);
  });

  it("give every way out that is not his own line a scene of its own, so no room's close goes unsaid", () => {
    expect(ACT_TWO_PIECES.map((p) => sceneOf(p.scene)).filter((s) => s.close !== undefined && s.close.by !== "player").map((s) => s.key)).toEqual([]);
  });
});

// A4 r3 (the act-two author, 2026-12-21): the owner's words of 2026-12-21 on the Offices.
describe("act two's Hard rooms and its boss, as the owner named them", () => {
  const hard = ACT_TWO_PIECES.filter((p) => p.kind === "hard");
  const rowOfPiece = (p: Piece): number => ACT_TWO.caseRows[pieceCaseId(p)]!;
  /** The middle room's row, counted as the core counts: the bible's day less one. */
  const middleRow = sceneOf(ACT_TWO_PIECES.find((p) => p.kind === "middle")!.scene).day - 1;

  // LN703: "The elites really should be famous/popular SCPs!", each credited (LN709) and none of them 173 or 682, which
  // the owner put early and late (LN716: SCP-173 early, SCP-682 late).
  it("are three famous SCPs, each the first thing of its room, named by its number and credited", () => {
    const named = hard.map((p) => ACT_TWO_THINGS[p.things[0]].name);
    expect(named.every((n) => /^SCP-\d{3,4}$/.test(n))).toBe(true);
    expect(new Set(named).size).toBe(3);
    expect(named.filter((n) => n === "SCP-173" || n === "SCP-682")).toEqual([]);
    const credits = (story.strings ?? []).filter((s) => s.path.startsWith("credits/entries/")).map((s) => s.path);
    expect(named.map((n) => credits.includes(`credits/entries/${n.toLowerCase()}`))).toEqual(named.map(() => true));
  });

  // LN729: "one elite before the midpoint choke / then 2 after"; LN730: "maybe like 1-2 steps before".
  it("stand one before the middle room, one or two rows before it, and two after it", () => {
    const gaps = hard.map((p) => middleRow - rowOfPiece(p));
    expect(gaps.filter((g) => g >= 1 && g <= 2)).toHaveLength(1);
    expect(gaps.filter((g) => g < 0)).toHaveLength(2);
    expect([...ACT_TWO.kinds.hard].sort()).toEqual(hard.map(pieceCaseId).sort());
  });

  // LN702: "The Act 2 boss is still the site director but is renamed O-5". Regression: every line, name, title and flag a
  // player reads called her the Director.
  it("call the site director O-5 in every name, title and line a player reads, and never the Director", () => {
    const lines = story.scenes.flatMap((s) => [s.title, ...(s.lines ?? []), ...(s.opening === undefined ? [] : [s.opening]), ...(s.close === undefined ? [] : [s.close])].map((l) => (typeof l === "string" ? l : l.text)));
    const named = [
      ...lines,
      ...story.cast.map((c) => c.name),
      ...Object.values(joined.content.enemies).map((e) => e.name),
      ...Object.values(joined.content.cases).flatMap((c) => [c.name, c.opening?.says ?? "", c.told ?? "", ...(c.marks ?? [])]),
      ...Object.values(joined.content.people).map((p) => p.name),
      ...Object.values(joined.content.flags).flatMap((f) => [f.name ?? "", f.meaning ?? ""]),
      ...(joined.content.map?.scenes ?? []).flatMap((r) => r.panels.flat().flatMap((x) => saysOf(x.says).map((l) => l.says))),
      ...joined.content.acts.flatMap((a) => [...(a.opening ?? []), ...(a.closing ?? [])].flat().flatMap((x) => saysOf(x.says).map((l) => l.says))),
    ];
    expect(named.filter((t) => /\bdirector\b/i.test(t))).toEqual([]);
    expect(story.cast.find((c) => c.id === "boss-2")!.name).toBe("O-5");
    expect(ACT_TWO.enemies.find((e) => e.role === "boss")!.name).toBe("O-5");
  });

  /** The things of a room on the board as its fight starts, by kind, with their nerve then (the difficulty's included). */
  const startOf = (p: Piece, difficulty: "regular" | "hard") => {
    const s = encounterState(joined, { caseId: pieceCaseId(p) as CaseId, difficulty, soured: false, deck: [{ card: kindId("surprise"), upgraded: false, tier: 0 }], relics: [], flags: [], hp: 70 }, 1);
    if (s.screen.screen !== "encounter") throw new Error(`${p.key} is not a fight`);
    return s.screen.enc.enemies.map((e) => ({ enemy: e.enemy as string, nerve: e.hp }));
  };

  // Regression (A4 r3, the fixer; LN746, from the balance paper: "The two engine decks shut it on turn 1, landing 140 and
  // 193 Fright with 49 to 63 bars standing. O-5 has to still stand after a first turn of about 190 Fright and 60 bars, or
  // act before it."): she stood at 72 nerve. Now her nerve is past the whole turn's Fright, so not even a turn that lands
  // all of it on her runs her in, whatever the bars, and she makes her move before the next. On Hard only since
  // 2026-12-22 (the Hard tuning): her nerve is 175, a tenth more on Hard, and Regular's boss may fall to such a turn.
  it("stand O-5 past a first turn of 190 Fright on Hard", () => {
    const boss = ACT_TWO_PIECES.find((p) => p.kind === "boss")!;
    const her = startOf(boss, "hard").find((e) => e.enemy === actTwoThingId("director"))!;
    expect(her.nerve).toBeGreaterThan(BIG_TURN.fright);
  });

  // Regression (A4 r3, the fixer; LN746: "an elite of Act 2 or 3 still stands after a turn of 150 to 250 Fright"): the
  // engine decks shut an Act 2 Hard room on turn 1 in 5 of 6 meetings, its SCP at 40 to 62 nerve. On Hard only since
  // 2026-12-22 (the Hard tuning), as O-5.
  it("stand each Hard room's SCP past a drawing deck's big turn of Act 2 on Hard", () => {
    for (const p of hard) {
      const lead = startOf(p, "hard").find((e) => e.enemy === actTwoThingId(p.things[0]))!;
      expect([p.key, lead.nerve > BIG_TURN.elite]).toEqual([p.key, true]);
    }
  });
});

describe("act two's optional steps", () => {
  const bible = story.scenes.filter((s) => s.act === 2 && s.optional !== undefined);

  it("are one a room for every step the bible names, under its name, paying what it says", () => {
    for (const s of bible) {
      const piece = ACT_TWO_PIECES.find((p) => p.scene === s.key);
      const step = ACT_TWO_STEPS.find((x) => x.piece === piece?.key);
      expect([s.key, step?.name, s.optional!.pays.some((p) => p.kind === step?.pays.kind)]).toEqual([s.key, s.optional!.name, true]);
    }
    expect(ACT_TWO_STEPS.length).toBe(bible.length);
  });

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

describe("whole runs of act two, alone", () => {
  const SEEDS = seedsOf("dev", 6);
  for (const difficulty of ["regular", "hard"] as const)
    for (const [bot, policy] of [["greedy", greedyPolicy], ["random", randomPolicy]] as const)
      it(`end on ${difficulty}, the ${bot} player's`, () => {
        // The sim's one-step players seldom live to the Offices from the Deep Cells, so the act is played alone; whole
        // runs of the three acts are the stage's (sim:runs on the pack). Every run ends.
        for (const s of SEEDS) {
          const r = playRun(alone, s, difficulty, rand(s), { cap: 60_000, deep: false, policy });
          expect([s, r.result]).not.toEqual([s, "capped"]);
        }
      }, 240_000);
});
