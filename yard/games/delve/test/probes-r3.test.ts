// The defects T5 round 3's lookers found that the fixer fixed at their causes (the run's results/T5/r3/p0/looker-*.md;
// LN32), one example each, each failing without its fix. Each title names its finding.

import { describe, expect, it } from "vitest";
import type { EncSim, GameState } from "../../../packages/core/src/index.ts";
import { changeStacks, cloneState, createLog, encSim, legalAction, newRun, observe, payloadsOf, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { forecastText, newSession, stateHash } from "../../../packages/players/src/index.ts";
import { encounterState, flat, makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { forecastWork, game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { KIT, KIT_FLAGS } from "../content/kit.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { rowView } from "../mechanics/course/data.ts";
import { rowProblem } from "../mechanics/course/row.ts";
import { TURN_CAP, fightStart } from "../players/record.ts";
import { courseEvents, courseIn, deckOf, edit, fightOf, fixture, inHand, raise, read, work } from "./helpers/course-fixture.ts";
import { intoFirstFight } from "./helpers/first-fight.ts";

const PICKS = ["pick", "pick", "pick", "pick", "pick", "pick"] as const;

describe("LN32 (2), looker-screen S1, looker-rules R1: a full course always leaves a way to clear a block", () => {
  /** The fixture's one-wolf meadow fight (four blocks) with a thing standing in each of `blocks`, and picks in hand. */
  const filled = (blocks: readonly number[]): GameState => {
    const built: readonly KindKey[] = ["cairn", "hone", "temper", "wall"];
    const s = fightOf("wolf", [...built, ...PICKS]);
    return edit(s, (es, c) => blocks.forEach((b, i) => raise(es, c, deckOf(s, built[i]!)[0]!, b, built[i] === "wall" ? { health: 10 } : {})));
  };

  it("promise 26: on a course full of what stands, a card may be laid over a thing; the thing goes to the discard pile and the card takes its block", () => {
    const s = filled([0, 1, 2, 3]);
    const es = read(s);
    expect(rowView(es, courseIn(s)).free).toEqual([true, true, true, true]);
    const pick = inHand(s, "pick")[0]!;
    expect(payloadsOf(fixture).menu(es)).toContain(`${pick}@0`);
    const cairn = deckOf(s, "cairn")[0]!;
    const { state, events } = work(s, `${pick}@0`);
    expect(courseEvents(events)).toContain("cleared:1");
    expect(courseIn(state).built.map((b) => b.card)).not.toContain(kindId("cairn"));
    expect(flat(events).some((e) => e.e === "cardMoved" && e.card === cairn && e.to === "discard")).toBe(true);
    expect(read(state).enc.piles.exhausted).not.toContain(cairn);
    // The pick fired in the Cairn's block: the wolf was hit.
    expect(flat(events).some((e) => e.e === "hit" && e.target.unit === "enemy")).toBe(true);
  });

  it("S1: rime and what stands fill the course together: the things may be laid over, the rimed blocks stay frozen", () => {
    const s = edit(filled([0, 1]), (_es, c) => void (c.rime = { n: 2, until: 99 }));
    const v = rowView(read(s), courseIn(s));
    expect(v.free).toEqual([true, true, false, false]);
    const pick = inHand(s, "pick")[0]!;
    expect(rowProblem(v, [{ uid: pick, at: 2 }])).toMatch(/block 3 is not free/);
    expect(rowProblem(v, [{ uid: pick, at: 1 }])).toBeNull();
    const text = renderObservation(observe(fixture, s));
    expect(text).toMatch(/The course is full\. You may lay a card over a thing that stands/);
    expect(text).toMatch(/1 Cairn, may be laid over \| 2 Hone, may be laid over \| 3 frozen \| 4 frozen/);
  });

  it("S1: a course with a block free lays nothing over what stands, and the empty row is not called empty while things stand", () => {
    const s = filled([0, 1, 2]);
    const v = rowView(read(s), courseIn(s));
    expect(v.free).toEqual([false, false, false, true]);
    expect(rowProblem(v, [{ uid: inHand(s, "pick")[0]!, at: 0 }])).toMatch(/block 1 is not free/);
    expect(renderObservation(observe(fixture, s))).not.toMatch(/empty course/);
  });

  // The fight that never ended (T5 r2 S1; T5 r3 looker-rules R1, seeds 1000185 and 1000199): the caves' first fight with
  // the starter and the twelve other kinds, the reference player. Built things filled the course by turn 4 or 5, four
  // spikes woke an arrival every Work, and the only row left was an empty Work, to turn 120 and past.
  it("S1: the caves' first fight with the four spikes and eight more kinds added ends inside the forks' turn cap", () => {
    const extra: readonly KindKey[] = ["temper", "fold", "lode", "lightroom", "sledge", "hone", "prop", "pail", "topple", "dazzle", "muffle", "burst"];
    const deck = [...STARTER, ...extra].map((k) => ({ card: kindId(k), tier: 1 }));
    for (const seed of [1000185, 1000199]) {
      let state = fightStart(game, { caseId: fightId(8), deck, hp: 70, maxHp: 70, mech: null, seed });
      const bot = makeBot(game, { bot: "t2" });
      bot.reset();
      let ended = false;
      while (!ended && state.screen.screen === "encounter" && state.screen.enc.turn <= TURN_CAP) {
        const d = bot.decide(observe(game, state), publicModel(game, state));
        const r = step(game, state, legalAction(game, state, d.key)!.action, { events: true });
        if (!r.ok) throw new Error(`refused ${d.key}`);
        ended = flat(r.events).some((e) => e.e === "encounterEnded");
        state = r.state;
      }
      expect([seed, ended]).toEqual([seed, true]);
    }
  });
});

describe("looker-rules R5 and R7: a snap is its number, and it meets Guard", () => {
  /** Wolves at the Door with only these cards in the deck. */
  const fold = (keys: readonly KindKey[]): GameState =>
    encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: keys.map((k) => ({ card: kindId(k), upgraded: true })), relics: [], flags: [], hp: 70 }, 3);
  const uid = (s: GameState, k: KindKey): number => inHand(s, k, game)[0]!;
  /** The hits on Wren in the Work alone (the end turn's block, before the foes' turn). */
  const workHits = (s: GameState, payload: string) => {
    const l = legalAction(game, s, `endTurn:${payload}`)!;
    const r = step(game, cloneState(s), l.action, { events: true });
    if (!r.ok) throw new Error("refused");
    const end = r.events.find((b) => b.block === "endTurn")!;
    return flat([end]).filter((e): e is Extract<typeof e, { e: "hit" }> => e.e === "hit" && e.target.unit === "player");
  };

  // Regression (R5): the snap of a wolf in the meadow's dark passed Guard, as the dark's own hits do; rule course.snaps
  // says a snap meets her Guard.
  it("R5: a wolf in the dark, struck while no wall stands, snaps back into Wren's Guard", () => {
    const s = fold(["brace", "chisel", "brace", "chisel", "brace", "chisel"]);
    // Brace first (Guard 6), then a Chisel on the farthest wolf, the one in the dark.
    const hits = workHits(s, `${uid(s, "brace")}@0,${uid(s, "chisel")}@1`);
    expect(hits).toHaveLength(1);
    expect(hits[0]!.amount).toBe(6);
    expect(hits[0]!.absorbed).toBe(6);
  });

  // Regression (R7): a wolf with Rise snapped for its number and its Rise; the foes line said its number alone.
  it("R7: a wolf with Rise snaps for its number, as its line says", () => {
    const s = fold(["pick", "pick", "pick", "pick", "pick", "pick"]);
    const risen = cloneState(s);
    const es: EncSim = encSim({ game, state: risen, log: createLog(false) });
    changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, "rise" as never, 2);
    const hits = workHits(risen, `${uid(risen, "pick")}@0`);
    expect(hits.map((h) => h.amount)).toEqual([6]);
    expect(renderObservation(observe(game, risen))).toMatch(/snaps back 6 when a card you lay hits it and no wall stands/);
  });
});

describe("looker-screen S16, S17; looker-first-timer F9: a Work's lines name the card, its block and the foe", () => {
  it("S17: each fire names its block, its card and the tier it fires at; a thing built names itself and its block", () => {
    const s = fightOf("pack", ["cairn", "pick", "pick", "brace", "brace", "brace"]);
    const { state, events } = work(s, `${inHand(s, "cairn")[0]}@0,${inHand(s, "pick")[0]}@1`);
    const lines = narrate(events, observe(fixture, s), observe(fixture, state));
    // A Cairn's numbers have no tier, so its line names none; the Pick's says the tier it gained (T5 r4 looker-rules R6).
    expect(lines).toContain("Block 1: Cairn activates.");
    expect(lines).toContain("Cairn stands on block 1.");
    expect(lines).toContain("Block 2: Pick activates a level up, at bluesilver.");
    expect(lines.some((l) => l.startsWith("A card stands on the course"))).toBe(false);
  });

  it("S16: a snap's line names its foe and says it is a snap", () => {
    const s = encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: PICKS.map((k) => ({ card: kindId(k), upgraded: true })), relics: [], flags: [], hp: 70 }, 3);
    const pick = inHand(s, "pick", game)[0]!;
    const l = legalAction(game, s, `endTurn:${pick}@0`)!;
    const r = step(game, s, l.action, { events: true });
    if (!r.ok) throw new Error("refused");
    const lines = narrate(r.events, observe(game, s), observe(game, r.state));
    expect(lines.some((x) => /^Starving Wolf \d+ snaps back at you\.$/.test(x))).toBe(true);
  });
});

describe("LN32 (4); looker-rules R8, looker-first-timer F2, looker-screen S3: the text g forecasts a row before it is paid for", () => {
  /**
   * The starter the looker played (T5 r3, before LN109 made the starter plain hits and guards), so Wolves at the Door on
   * Regular dev seed 1000437 deals looker-screen's hand: wall, Cairn, Drive Home, two Picks, a Mattock.
   */
  const g = { ...game, content: { ...game.content, starterDeck: (["pick", "pick", "mattock", "chisel", "swing", "grain", "cairn", "drive", "wall", "lamp"] as const).map(kindId) } };
  /**
   * Wolves at the Door on Regular dev seed 1000437, the first choice left (looker-screen's hand: wall, Cairn, Drive Home,
   * two Picks, a Mattock, and both wolves' first moves). The looker's seed was 1000290 on the lead board; the run's map
   * opens its first fight under its own roll, which deals that hand on this seed.
   */
  // A4 (2026-12-18): the meadow has three cold opens, so the run names Wolves at the Door, as a replay names its own.
  const start = () => intoFirstFight(g, newRun(g, { seed: seed(1000437), difficulty: "regular", coldOpen: fightId(1) }));
  const hand = (s: GameState) => actionNames(observe(g, s)).map((n) => n.name);

  it("a forecast says each fire by its block, card and tier, each hit and snap, and where the Work leaves the fight, and changes nothing", () => {
    const s = start();
    const before = stateHash(s);
    const open = forecastText(g, s, "Work: Pick+ #1 on 1, Pick+ #2 on 2, Drive Home+ #8 on 3, Drystone Wall+ #9 on 4", forecastWork);
    // The header names each card as the action list does, by its tier's word (X4c, ask T4-tier-word; the X4c check).
    expect(open[0]).toMatch(/^Forecast: Work: Pick \(stone\) #1 on 1, Pick \(stone\) #2 on 2, Drive Home \(stone\) #8 on 3, Drystone Wall \(stone\) #9 on 4\./);
    expect(open).toContain("  > Block 3: Drive Home activates at stone.");
    // T3 rounds 4 and 5 (promise 25): with no Cairn standing Drive Home hits its size once, so the front wolf lives through
    // the three hits and snaps at each (the pack's meadow sizes, T3 round 4).
    expect(open.filter((l) => /snaps back at you/.test(l))).toHaveLength(3);
    expect(open.at(-1)).toMatch(/After it: health 52\/70/);
    const walled = forecastText(g, s, "Work: Cairn+ #7 on 1, Drystone Wall+ #9 on 2, Pick+ #1 on 3, Drive Home+ #8 on 4", forecastWork);
    expect(walled.some((l) => /snaps back/.test(l))).toBe(false);
    // T3 round 5 (promise 25): one Cairn standing, Drive Home a tier up hits twice, 8 each at bluesilver (A3 r1, bold B2:
    // separate hits; the wall is no Cairn), and the forecast says it.
    expect(walled).toContain("  > Block 4: Drive Home activates a level up, at bluesilver.");
    // LN120 (harness HT): delve tells a hit by what reached health. LN227 (ask A1-foe-hit-words, `hitOnce`): a hit nothing
    // stops is said once, "takes 8", where it read "is hit for 8 and it takes 8".
    expect(walled.filter((l) => l === "  > Starving Wolf 1 takes 8.")).toHaveLength(2);
    expect(walled.at(-1)).toMatch(/After it: health 70\/70/);
    expect(stateHash(s)).toBe(before);
    expect(hand(s).length).toBeGreaterThan(0);
  });

  it("what the forecast says is what the Work then does: its lines open the step's own", () => {
    const s = start();
    const row = "Work: Pick+ #1 on 1, Pick+ #2 on 2, Drive Home+ #8 on 3, Drystone Wall+ #9 on 4";
    const said = forecastText(g, s, row, forecastWork).filter((l) => l.startsWith("  > ")).map((l) => l.slice(4));
    const obs = observe(g, s);
    const parsed = parseCommand(row, actionNames(obs), obs, g);
    if (!parsed.ok) throw new Error(parsed.error);
    const r = step(g, s, parsed.legal.action, { events: true });
    if (!r.ok) throw new Error("refused");
    expect(narrate(r.events, obs, observe(g, r.state)).slice(0, said.length)).toEqual(said);
  });

  it("a row the course refuses is not forecast, and says why", () => {
    expect(forecastText(g, start(), "Work: Pick+ #1 on 0", forecastWork)[0]).toMatch(/^No forecast: .*block 0: the course's blocks are counted from 1/);
  });

  // Regression (found writing the forecast): "Pick #9" read Drystone Wall #9, as a number alone reads a card.
  it("a card named with another card's number is not that card", () => {
    const s = start();
    const obs = observe(g, s);
    const r = parseCommand("Work: Mattock on 1, Pick #9 on 3", actionNames(obs), obs, g);
    expect(r.ok ? r.legal.key : r.error).toMatch(/Pick #9 is not a card in your hand/);
    const bare = parseCommand("Work: Mattock on 1, #9 on 3", actionNames(obs), obs, g);
    expect(bare.ok).toBe(true);
  });
});

describe("LN32 (3); looker-screen S10, Rubble, S11, S21; looker-first-timer F10: the words", () => {
  // The first fight of Hard dev seed 1001824, the first choice left: the hand dev seed 1000283 dealt on the lead board.
  const hardStart = () => intoFirstFight(game, newSession(game, "delve", 1001824, "hard").state);

  it("S10: the hand says once that its cards are laid with Work; no card is marked as one that cannot be played, but Rubble", () => {
    const text = renderObservation(observe(game, hardStart()));
    expect(text).toMatch(/^Hand \(each card is laid on the course, and activates when you Work\):$/m);
    expect(text.match(/\[cannot play: /g) ?? []).toHaveLength(1);
    expect(text).toMatch(/Rubble #\d+: Hard adds it to your deck\. It takes a place in your hand, and nothing removes it from your deck\. \[cannot play: Rubble is never laid\]/);
  });

  it("Guard is the one word for Block on delve's screens, and Incoming names the walls; the first game's word is unchanged", () => {
    const text = renderObservation(observe(game, hardStart()));
    expect(text).toMatch(/^You: Guard 0/m);
    expect(text).not.toMatch(/\bBlock\b/);
    expect(text).toMatch(/Incoming: \d+, \d+ after your Guard and walls/);
  });

  // Regression (S11): "Flag set: *delve_warmth*: The kit holds warmth: ..." as the Old Country's fight closed.
  // The keeper's things take this world's names (story 7.4; T4 round 3): the line reads the pack's, whatever its words.
  it("S11: a keeper's thing is said by its name as it is given, never by its flag id", () => {
    const obs = observe(game, hardStart());
    const lines = narrate([{ block: "encounterEnd", label: "", children: [{ e: "flag", flag: KIT.warmth }] }] as never, obs, obs);
    const def = KIT_FLAGS.find((f) => f.id === KIT.warmth)!;
    expect(lines).toEqual([`${def.name}: ${def.meaning}`]);
    expect(lines.join("\n")).not.toMatch(/delve_|Flag set/);
  });

  it("S21: a foe in the Old Country's dim starlight is not said to stand in the dark", () => {
    const s = fightOf("hall", ["brace", "brace", "brace", "brace", "brace", "brace", "brace", "brace"]);
    const text = renderObservation(observe(fixture, s));
    expect(text).toMatch(/Foes, front first: Digger \d+ \(front, in the dim starlight\)/);
    expect(text).not.toMatch(/in the dark/);
  });
});
