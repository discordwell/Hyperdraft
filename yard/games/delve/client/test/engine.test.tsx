// Delve's client engine (engine.tsx, turn.tsx): what the shell and the readers of runs lean on. A step's shown log folds
// from the presented view before it to the one after it (the shell's replay ends on `present`, and a difference is a
// mismatch), a foe that comes in keeps delve's statuses (ask T4-fold-client), a run's keys replay to the same state
// (the shell records keys only), every lay the page offers is a row the pack takes and every refusal is the course's
// words, the pack's own turn routes to the same state, and each card a Work fires is a play mark (LN25). Round 9 (the
// engine unit, 2026-12-11): what stands on the face once the Work is done is the forecast's (LN106), `alone` counts the
// cards to its right (ask T5-alone-line), what stands beside the course is listed with its own fires (asks T4-beside,
// T5-beside-marks), and each road's scaler reads its count off the module's own Work (asks T4-drive-op, T4-road-ops,
// T5-fold-chip).

import { describe, expect, it } from "vitest";
import type { GameEvent, GameState, RelicId } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalAction, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Difficulty, Log, LogEntry } from "../../../../packages/shell/src/game.ts";
import { encounterState, makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/fights.ts";
import { cardWidth, workRules } from "../../mechanics/course/data.ts";
import { forecastWork } from "../../mechanics/course/forecast.ts";
import { plainPay, plainPayWords } from "../../mechanics/course/forge.ts";
import { keepsakeId } from "../../mechanics/course/keepsakes.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, STARTER, kindId } from "../../mechanics/course/kinds.ts";
import { payloadOf } from "../../mechanics/course/row.ts";
import { driveTimes, foldGives, goesBeside, temperMore, temperTiers } from "../../mechanics/course/standing.ts";
import type { CourseOp, CourseState } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import { firstFight } from "./first-fight.tsx";
import { KEY } from "../shape.tsx";
import type { DelveEvent, DelveObs, DelveState, DelveView, Laid, Scale } from "../shape.tsx";

/** A new run: its first choice (LN122). */
const start = (seed: number, difficulty: Difficulty = "regular"): DelveState => engine.newRun({ seed, difficulty, variant: null }, engine.profiles.fresh);
/** A new run's first fight, its first choice left (A1 r2, 2026-12-12). */
const fightAt = (seed: number, difficulty: Difficulty = "regular"): DelveState => firstFight(seed, difficulty);

/** A log's events in the order the shell's replay folds them: depth first, blocks skipped. */
const events = (log: Log<DelveEvent>): DelveEvent[] => log.flatMap((x: LogEntry<DelveEvent>): DelveEvent[] => ("children" in x ? events(x.children) : [x]));

type Act = { readonly key: ActionKey; readonly state: DelveState; readonly before: DelveObs; readonly after: DelveObs; readonly log: Log<DelveEvent>; readonly shown: Log<DelveEvent>; readonly folded: DelveView; readonly peak: number };

/** One step by key, and the presented view folded through its shown log from the view before it, as the shell's replay does. */
function act(s: DelveState, key: ActionKey, before: DelveObs = engine.observe(s)): Act {
  const r = engine.step(s, key);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  const after = engine.observe(r.state);
  const shown = engine.shown(r.log, before, after);
  let peak = 0;
  const folded = events(shown).reduce((v, e) => {
    const next = engine.fold(v, e);
    peak = Math.max(peak, next.fired);
    return next;
  }, engine.present(s));
  return { key, state: r.state, before, after, log: r.log, shown, folded, peak };
}

const lays = (o: DelveObs) => o.legal.filter((l) => l.action.t === "lay");

/** A run played by the sim's greedy player through the engine's bridge, from `s`, until `stop` or `cap` steps. */
function playUntil(s: DelveState, stop: (a: Act) => boolean, cap = 400): { readonly steps: readonly Act[]; readonly state: DelveState } {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "greedy" }));
  const steps: Act[] = [];
  let q = s;
  while (steps.length < cap) {
    for (const key of player.next(q)) {
      const a = act(q, key, steps.at(-1)?.after);
      steps.push(a);
      q = a.state;
      if (stop(a) || engine.ended(a.log) !== null) return { steps, state: q };
    }
  }
  return { steps, state: q };
}

/** The whole run of seed 1 on each difficulty, by the sim's player, from its first choice to its end: walked once for every test that reads one. */
const wholeRuns = new Map<Difficulty, ReturnType<typeof playUntil>>();
function wholeRun(difficulty: Difficulty): ReturnType<typeof playUntil> {
  const run = wholeRuns.get(difficulty) ?? playUntil(start(1, difficulty), () => false, 3000);
  wholeRuns.set(difficulty, run);
  return run;
}

const enc = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`not in a fight: ${s.screen.screen}`);
  return s.screen.enc;
};

describe("the presented view", () => {
  // Ask T4-fold-client: core's fold gives a foe that comes in, and the player at a fight's start, every status of the
  // table it is given; folded with the classic four, an arrival held none of delve's (rise, ravenous), and the replay
  // ended in a mismatch with the state's view.
  it("a foe that comes in keeps delve's statuses, and the fold ends on the state's view", () => {
    let arrival: Act | null = null;
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const run = playUntil(start(seed), (a) => events(a.shown).some((e) => e.e === "arrived"));
      arrival = run.steps.find((a) => events(a.shown).some((e) => e.e === "arrived")) ?? null;
      if (arrival !== null) break;
    }
    if (arrival === null) throw new Error("no seed of 1 to 8 had a foe come in");
    const came = events(arrival.shown).flatMap((e) => (e.e === "arrived" ? [(e as GameEvent & { readonly enemy: number }).enemy] : []));
    const want = engine.present(arrival.state).inner.encounter!.enemies;
    for (const uid of came) {
      const foe = arrival.folded.inner.encounter!.enemies.find((e) => e.uid === uid)!;
      expect(Object.keys(foe.statuses)).toEqual(expect.arrayContaining(["rise", "ravenous"]));
      expect(foe.statuses).toEqual(want.find((e) => e.uid === uid)!.statuses);
    }
    expect(engine.differ(arrival.folded, engine.present(arrival.state))).toBeNull();
  });

  it("a fight's start holds delve's statuses on the player and every foe", () => {
    const run = playUntil(start(2), (a) => a.before.inner.screen.view !== "encounter" && a.after.inner.screen.view === "encounter");
    const opened = run.steps.at(-1)!;
    expect(opened.after.inner.screen.view).toBe("encounter");
    const v = opened.folded.inner.encounter!;
    expect(Object.keys(v.statuses)).toEqual(expect.arrayContaining(["rise", "ravenous"]));
    for (const e of v.enemies) expect(Object.keys(e.statuses)).toEqual(expect.arrayContaining(["rise", "ravenous"]));
    expect(engine.differ(opened.folded, engine.present(opened.state))).toBeNull();
  });
});

describe("a run's keys", () => {
  it("replay to the same state: the first choice, lays, a lift, Works and a reward, each step's fold ending on its state's view", () => {
    let s = start(11);
    const keys: ActionKey[] = [];
    const steps: Act[] = [];
    const take = (key: ActionKey) => {
      const a = act(s, key);
      keys.push(key);
      steps.push(a);
      s = a.state;
    };
    // The run's first choice, left: the run goes into its first fight (LN122).
    take(engine.observe(s).legal.find((l) => l.action.t === "inner" && l.action.action.t === "skipCard")!.key);
    expect(s.inner.screen.screen).toBe("encounter");
    // The first turn by hand: two cards laid, one lifted back, the Work.
    const o = engine.observe(s);
    const first = lays(o)[0]!;
    take(first.key);
    const second = lays(engine.observe(s)).find((l) => l.action.t === "lay" && l.action.card !== (first.action as { card: number }).card)!;
    take(second.key);
    take(KEY.lift((second.action as { card: number }).card));
    take(KEY.work);
    // Then the sim's player, through the reward after the first fight won.
    const rest = playUntil(s, (a) => a.before.inner.screen.view === "reward" && a.after.inner.screen.view !== "reward");
    for (const a of rest.steps) {
      keys.push(a.key);
      steps.push(a);
    }
    s = rest.state;
    expect(steps.some((a) => a.before.inner.screen.view === "reward")).toBe(true);
    expect(steps.filter((a) => a.key === KEY.work).length).toBeGreaterThan(1);

    for (const a of steps) expect(engine.differ(a.folded, engine.present(a.state)), a.key).toBeNull();

    let again = start(11);
    for (const k of keys) {
      const r = engine.step(again, k);
      if (!r.ok) throw new Error(`${k} was refused on the replay: ${r.reason}`);
      again = r.state;
    }
    expect(JSON.stringify(again)).toBe(JSON.stringify(s));
  });

  // LN109 (2026-12-11, the maintainer): a new run deals the plain starter (kinds.ts STARTER), with Drive Home, the
  // Cairn, Read the Grain and Swing Through gone to the rewards; the run's keys are recorded and replayed on it.
  it("a whole run on each difficulty from a new run on LN109's starter, by the sim's player: every step folds to its state's view, and the keys replay it", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const fresh = start(1, difficulty);
      const dealt = Object.values(fresh.inner.run.deck).map((c) => c.card as string);
      expect(dealt.filter((id) => id !== game.content.hardJunk).sort(), difficulty).toEqual(STARTER.map((k) => kindId(k) as string).sort());
      const run = wholeRun(difficulty);
      expect(engine.ended(run.steps.at(-1)!.log), difficulty).not.toBeNull();
      // A1 r2 (2026-12-12): the run travels the map, whose stops hold the trader's page (a fence) beside the fights.
      const views = new Set(run.steps.map((a) => a.after.inner.screen.view));
      for (const v of ["encounter", "reward", "board", "over"]) expect(views, `${difficulty}: ${v}`).toContain(v);
      for (const v of views) expect(["encounter", "reward", "board", "fence", "over"], `${difficulty}: ${v}`).toContain(v);
      for (const a of run.steps) expect(engine.differ(a.folded, engine.present(a.state)), `${difficulty} ${a.key}`).toBeNull();
      const again = run.steps.reduce((q, a) => {
        const r = engine.step(q, a.key);
        if (!r.ok) throw new Error(`${a.key} was refused on the replay: ${r.reason}`);
        return r.state;
      }, start(1, difficulty));
      expect(JSON.stringify(again)).toBe(JSON.stringify(run.state));
    }
  });

  it("a Work's fires are its forecast's, and each card it fires is a play mark before the fight's end (LN25)", () => {
    const run = playUntil(fightAt(3), (a) => a.after.inner.screen.view !== "encounter");
    const works = run.steps.filter((a) => a.key === KEY.work);
    expect(works.length).toBeGreaterThan(0);
    for (const w of works) {
      const fired = events(w.shown).filter((e) => e.e === "mech" && (e as { by?: string }).by === "course" && (e as { ev?: string }).ev === "fired").length;
      expect(fired).toBe(w.before.turn!.fires.length);
      // The view counts each fire as it folds, and the Work's last event, the row cleared, ends the count.
      expect(w.peak).toBe(fired);
      expect(w.folded.fired).toBe(0);
      const won = events(w.log).some((e) => e.e === "encounterEnded" && (e as { result?: string }).result === "victory");
      expect(w.before.turn!.after.won).toBe(won);
      const marks = engine.marks!(w.log, w.before, w.after);
      const hand = w.before.inner.screen.view === "encounter" ? w.before.inner.screen.hand : [];
      const plays = marks.flatMap((m) => (m.t === "play" ? [m.card] : []));
      expect(plays).toEqual(w.before.row.map((l) => hand.find((h) => h.uid === l.uid)!.card as string));
      const end = marks.findIndex((m) => m.t === "fought");
      if (end >= 0) expect(marks.findLastIndex((m) => m.t === "play")).toBeLessThan(end);
    }
    const last = works.at(-1)!;
    expect(engine.marks!(last.log, last.before, last.after).some((m) => m.t === "fought")).toBe(true);
  });
});

describe("the row", () => {
  it("every lay offered is a row the pack takes, and every refused spot says why in the course's words", () => {
    // Hard deals Rubble, which the course never lays: the first seed from 5 on whose opening hand holds one, whatever fight the run opens with.
    const held = (x: DelveState): boolean => { const v = engine.observe(x).inner.screen; return v.view === "encounter" && v.hand.some((h) => h.name === "Rubble"); };
    let s = fightAt(5, "hard");
    for (let seed = 6; !held(s) && seed < 60; seed++) s = fightAt(seed, "hard");
    for (let laid = 0; laid < 3; laid++) {
      const o = engine.observe(s);
      const g = gameForRun(game, s.inner.run);
      const t = o.turn!;
      for (const l of lays(o)) {
        const r = engine.step(s, l.key);
        expect(r.ok, l.key).toBe(true);
        if (r.ok) expect(legalAction(g, s.inner, `endTurn:${payloadOf(r.state.row)}`), l.key).not.toBeNull();
      }
      const refused = Object.values(t.spots).flatMap((spots) => spots.flatMap((x) => ("why" in x ? [x.why] : [])));
      expect(refused.length).toBeGreaterThan(0);
      for (const why of refused) expect(why).not.toBe("That card can't go there.");
      // A block whose key moves a laid card out of the way is a move, not a lay (rearrange.test.tsx).
      expect(lays(o).length).toBe(Object.values(t.spots).flatMap((spots) => spots.filter((x) => "key" in x && x.back === undefined)).length);
      const next = lays(o)[0];
      if (next === undefined) break;
      s = act(s, next.key).state;
    }
    const o = engine.observe(s);
    const hand = o.inner.screen.view === "encounter" ? o.inner.screen.hand : [];
    const rubble = hand.find((h) => h.name === "Rubble");
    expect(rubble).toBeDefined();
    for (const spot of o.turn!.spots[rubble!.uid]!) expect("why" in spot && spot.why).toMatch(/Rubble/);
    const first = s.row[0]!;
    const other = hand.find((h) => h.uid !== rubble!.uid && !s.row.some((l) => l.uid === h.uid))!;
    const onIt = o.turn!.spots[other.uid]![first.at]!;
    // Over a laid card the hand's card is put in its place, a move and never a lay on top of it (the owner, 2026-12-22).
    expect("key" in onIt && onIt.key).toBe(KEY.move(other.uid, first.at));
    // The Work is offered with the row laid, and Works it: the pack's end of the turn, never its own keys.
    expect(o.legal.some((l) => l.key === KEY.work)).toBe(true);
    expect(o.legal.some((l) => (l.key as string).startsWith("endTurn:"))).toBe(false);
    expect(engine.step(s, `endTurn:${payloadOf(s.row)}` as ActionKey).ok).toBe(false);
  });

  it("the pack's own row, routed, reaches the pack's state, with a card already laid lifted first", () => {
    let s = fightAt(9);
    const o = engine.observe(s);
    s = act(s, lays(o).at(-1)!.key).state;
    const g = gameForRun(game, s.inner.run);
    const pack = engine.pack!;
    const inner = pack.state(s) as GameState;
    const hand = enc(inner).piles.hand.map((h) => h.uid as number);
    const row: Laid[] = [{ uid: hand[0]!, at: 0 }];
    const second = hand.slice(1).find((uid) => legalAction(g, inner, `endTurn:${payloadOf([...row, { uid, at: 1 }])}`) !== null);
    if (second !== undefined) row.push({ uid: second, at: 1 });
    const want = step(g, inner, legalAction(g, inner, `endTurn:${payloadOf(row)}`)!.action);
    if (!want.ok) throw new Error("the pack refused its own row");
    const keys = pack.route(s, [`endTurn:${payloadOf(row)}`]);
    expect(keys[0]).toBe(KEY.lift(s.row[0]!.uid));
    expect(keys.at(-1)).toBe(KEY.work);
    for (const k of keys) s = act(s, k).state;
    expect(JSON.stringify(s.inner)).toBe(JSON.stringify(want.state));
    expect(s.row).toEqual([]);
  });
});

describe("the names a player hears", () => {
  // The pages unit's open item 2 (T7 integrator, 2026-12-09): the protocol's names carry a card's number and a "+" for
  // any tier above the first ("take Sledge+", "Forge Mattock #3 to bluesilver"), and a control's name is its aria-label
  // and the live region's line (WORDS.md rule 7). The way on was the first game's "let the day pass".
  //
  // T7 r1 fixer, 2026-12-09 (the verifier's finding 2): the protocol's words come back capitalised ("Let the day pass",
  // "Follow The Bread Store"), so a lower-case pattern never met them. The words are matched in any case, and a lead is
  // named by its title alone.
  // As asked, 2026-12-24, a raised card's name has a + behind it for each raise, here as on its face.
  const FIRST_GAME = /#\d|\w\+\d|\[|let the day pass|^follow /i;

  it("names every action of a run with no card number, tier mark or key", () => {
    const names = new Set<string>();
    for (const difficulty of ["regular", "hard"] as const) for (const a of wholeRun(difficulty).steps) for (const l of a.after.legal) names.add(engine.name(a.after, l.key));
    expect([...names].some((n) => n.startsWith("Raise "))).toBe(true);
    expect([...names].some((n) => n.startsWith("Take "))).toBe(true);
    for (const n of names) {
      expect(n, n).not.toMatch(FIRST_GAME);
      expect(n.charAt(0), n).toBe(n.charAt(0).toUpperCase());
    }
  });

  // A1 r2 (2026-12-12, LN162): the run travels the act's map, and a way on is a stop of it, named by its kind's word and
  // what it holds and pays, as its tooltip on the map says it (shell RunMap): a plain fight's ore and a harder one's keepsake among what it pays.
  it("names a stop of the map by its kind's word and what it holds and pays", () => {
    const run = playUntil(start(1), (a) => a.after.inner.screen.view === "board");
    const o = engine.observe(run.state);
    const map = o.inner.run.map!;
    const travels = o.legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "travel" ? [{ key: l.key, stop: l.action.action.stop }] : []));
    expect(travels.length).toBeGreaterThan(1);
    for (const t of travels) {
      const stop = map.stops.find((x) => x.id === t.stop)!;
      const word = map.kinds[stop.kind]!;
      expect(engine.name(o, t.key)).toBe(stop.says === "" ? word : `${word}: ${stop.says}`);
      expect(engine.name(o, t.key)).not.toMatch(FIRST_GAME);
    }
    // A harder stop says its keepsake and a plain one its ore: every one of the act's map the player chooses, ahead.
    const harder = map.stops.filter((x) => game.content.map?.kinds[x.kind]?.does.does === "fight" && (game.content.map?.kinds[x.kind]?.does as { readonly tier?: string }).tier === "elite");
    expect(harder.length).toBeGreaterThan(0);
    for (const h of harder) expect(h.says, h.id).toMatch(/a keepsake/);
    const plain = map.stops.filter((x) => x.kind === "hollow");
    expect(plain.length).toBeGreaterThan(0);
    for (const x of plain) expect(x.says, x.id).toMatch(/\d+ (bluesilver|lake-iron|roots-metal) ore/);
  });
});

// T7 r1 fixer, 2026-12-09 (the verifier's finding 1): each of these breaks passed every test, loop and check. Each test
// below fails with its break.
describe("what the turn promises", () => {
  /** The first fight's first turn, and a card that lays somewhere. */
  const firstTurn = (seed = 1) => {
    const s = fightAt(seed);
    const o = engine.observe(s);
    const lay = lays(o)[0]!;
    return { s, o, lay, card: (lay.action as { readonly card: number }).card };
  };

  it("offers a laid card's lift, which puts the row back as it was (M04)", () => {
    const { s, lay, card } = firstTurn();
    const laid = act(s, lay.key);
    expect(laid.after.legal.map((l) => l.key)).toContain(KEY.lift(card));
    const lifted = act(laid.state, KEY.lift(card));
    expect(lifted.state).toEqual(s);
  });

  it("refuses by key every lay the course refuses (M10)", () => {
    let refused = 0;
    for (const seed of [1, 5]) {
      const s = fightAt(seed, "hard");
      const t = engine.observe(s).turn!;
      for (const [uid, spots] of Object.entries(t.spots))
        spots.forEach((spot, at) => {
          if (!("why" in spot)) return;
          refused++;
          expect(engine.step(s, KEY.lay(Number(uid), at)).ok, `${uid}@${at}`).toBe(false);
        });
    }
    expect(refused).toBeGreaterThan(0);
  });

  it("takes back a lay or a lift, never a Work: the Work deals the next hand (M11)", () => {
    const { s, lay, card } = firstTurn();
    const laid = act(s, lay.key);
    const lifted = act(laid.state, KEY.lift(card));
    const worked = act(act(s, lay.key).state, KEY.work);
    expect(engine.undoable(lay.action, laid.log, s)).toBe(true);
    expect(engine.undoable({ t: "lift", card }, lifted.log, laid.state)).toBe(true);
    expect(engine.undoable({ t: "work" }, worked.log, laid.state)).toBe(false);
  });

  it("gives each hand card the width its own words say (M15)", () => {
    const seen = new Set<number>();
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const run = playUntil(fightAt(seed), (a) => a.after.inner.screen.view !== "encounter", 60);
      for (const a of run.steps.map((x) => x.before)) {
        if (a.turn === null || a.inner.screen.view !== "encounter") continue;
        for (const h of a.inner.screen.hand) {
          // A card's width is the last sentence of its words (A1 r1, ask T7-width-opening), and one that says none is one
          // block wide (2026-12-23, the word's tip).
          const said = Number(/(?:^|\. )Takes (\d+) blocks\.$/.exec(h.text)?.[1] ?? 1);
          expect(a.turn.widths[h.uid as unknown as number], `${h.name}: ${h.text}`).toBe(said);
          seen.add(said);
        }
      }
    }
    // A wide card was dealt: the test sees widths other than 1.
    expect([...seen].some((w) => w > 1)).toBe(true);
  });
});

/** A card of a fight's deck: a kind at stone, the starter's tier, or at a tier of its own. */
type Card = KindKey | readonly [KindKey, number];

/**
 * A fight's first turn with a deck of five cards or fewer, so the first hand holds every one. Fight 1 is the meadow's
 * two wolves, fight 2 its walking rock with a seam.
 */
function fightWith(fight: number, cards: readonly Card[], relics: readonly string[] = []): DelveState {
  const deck = cards.map((k) => (typeof k === "string" ? { card: kindId(k), upgraded: true } : { card: kindId(k[0]), upgraded: true, tier: k[1] }));
  return { inner: encounterState(game, { caseId: fightId(fight), difficulty: "regular", soured: false, deck, relics: relics.map((r) => r as RelicId), flags: [], hp: 70 }, 3), row: [] };
}

/** The hand's cards of a kind, by uid, laid or not. */
function uidsOf(s: DelveState, kind: KindKey): number[] {
  const o = engine.observe(s);
  const hand = o.inner.screen.view === "encounter" ? o.inner.screen.hand : [];
  return hand.filter((h) => (h.card as string) === kindId(kind)).map((h) => h.uid as unknown as number);
}

/** Lays each card on its block, by the client's own lay keys, left to right. */
function layRow(s: DelveState, row: readonly (readonly [number, number])[]): DelveState {
  return row.reduce((q, [uid, at]) => act(q, KEY.lay(uid, at)).state, s);
}

/** The course as the forecast's own Work of the row as laid leaves it (course/forecast.ts `forecastWork`). */
function courseAfter(s: DelveState): CourseState {
  const f = forecastWork(gameForRun(game, s.inner.run), s.inner, payloadOf(s.row));
  if (f === null) throw new Error("the forecast refused the row");
  return enc(f.after).mech![COURSE] as unknown as CourseState;
}

/** A kind's op of a kind, from its course data. */
function opOf<O extends CourseOp["op"]>(kind: KindKey, op: O): Extract<CourseOp, { readonly op: O }> {
  const found = (KINDS[kind].course.ops as readonly CourseOp[]).find((x) => x.op === op);
  if (found === undefined) throw new Error(`${kind} has no ${op}`);
  return found as Extract<CourseOp, { readonly op: O }>;
}

describe("what the turn reads off the forecast's Work (round 9)", () => {
  const rules = workRules(game, "fell");

  // LN106 (2026-12-11, the maintainer): the page read which light leaves the face from a rule of its own, and said a
  // light laid on the face covers it, or leaves it open, against what the Work did. The face's cover is the forecast's.
  it("says what stands on the seam's face once the Work is done, as the forecast's own Work leaves it (LN106)", () => {
    for (const light of ["lamp", "lightroom", "cairn"] as const) {
      const s = fightWith(2, [light, "pick", "pick", "brace", "chisel"]);
      const face = engine.observe(s).turn!.course.blocks.find((b) => b.face)!.at;
      const uid = uidsOf(s, light)[0]!;
      // Its last block on the face: Light the Room takes two (2026-12-23).
      const laid = layRow(s, [[uid, face + 1 - cardWidth(game.content.cards[kindId(light)]!, KINDS[light].course, rules.t)]]);
      const holds = courseAfter(laid).built.find((b) => b.at >= 0 && b.at <= face && face < b.at + b.width)?.uid ?? null;
      expect(engine.observe(laid).turn!.after.onFace, light).toBe(holds);
      // A Lampstone goes beside the course after its Work (standing.ts `goesBeside`); a Cairn keeps its block and covers
      // the face; the pool's Light the Room does as its card says (A3 r1, bold B3: P-lamplight's).
      expect(holds, light).toBe(goesBeside(KINDS[light].course, rules.t) ? null : uid);
    }
  });

  it("counts the cards to the right of a fire that changes none of them: a Temper before a Swing Through and a Drive Home (ask T5-alone-line)", () => {
    const s = fightWith(1, ["temper", "swing", "drive", "pick", "brace"]);
    const [temper, swing, drive] = [uidsOf(s, "temper")[0]!, uidsOf(s, "swing")[0]!, uidsOf(s, "drive")[0]!];
    const t = engine.observe(layRow(s, [[temper, 0], [swing, 1], [drive, 2]])).turn!;
    expect(t.idle).toContainEqual({ at: 0, uid: temper, why: "alone", right: 2 });
    // Alone on the last block, nothing is to its right.
    const last = engine.observe(layRow(s, [[temper, 3]])).turn!;
    expect(last.idle).toContainEqual({ at: 3, uid: temper, why: "alone", right: 0 });
  });

  it("reads Drive Home's count off the Cairns standing as it fires: those to its left this Work count, one to its right does not (ask T4-drive-op)", () => {
    const s = fightWith(1, ["cairn", "cairn", "drive", "pick", "brace"]);
    const [a, b] = uidsOf(s, "cairn");
    const drive = uidsOf(s, "drive")[0]!;
    const op = opOf("drive", "hitStanding");
    const both = layRow(s, [[a!, 0], [b!, 1], [drive, 2]]);
    const scale = engine.observe(both).turn!.scales[drive];
    expect(scale).toEqual({ op: "hitStanding", count: 2, times: driveTimes(op, courseAfter(both), rules.data) });
    const one = engine.observe(layRow(s, [[a!, 0], [drive, 1], [b!, 2]])).turn!.scales[drive];
    expect(one).toMatchObject({ op: "hitStanding", count: 1 });
    // A card in the hand reads nothing yet.
    expect(engine.observe(layRow(s, [[a!, 0]])).turn!.scales[drive]).toBeUndefined();
  });

  it("reads Raise the Fold's walls and step, and with two Folds both count (ask T5-fold-chip; A3 r1 cap 5)", () => {
    const one = fightWith(1, ["wall", "wall", "fold", "pick", "brace"]);
    const [w1, w2] = uidsOf(one, "wall");
    const fold = uidsOf(one, "fold")[0]!;
    const laid = layRow(one, [[fold, 0], [w1!, 1], [w2!, 2]]);
    expect(engine.observe(laid).turn!.scales[fold]).toEqual({ op: "foldMend", count: 2, gives: foldGives(opOf("fold", "foldMend"), courseAfter(laid), rules.data, rules.t), counts: true });

    const two = fightWith(1, ["wall", "wall", "fold", "fold", "pick"]);
    const [f1, f2] = uidsOf(two, "fold");
    const [v1, v2] = uidsOf(two, "wall");
    const scales = engine.observe(layRow(two, [[f1!, 0], [f2!, 1], [v1!, 2], [v2!, 3]])).turn!.scales;
    const folds = [scales[f1!], scales[f2!]] as Extract<Scale, { readonly op: "foldMend" }>[];
    expect(folds.map((x) => x.op)).toEqual(["foldMend", "foldMend"]);
    expect(folds.map((x) => x.counts)).toEqual([true, true]);
    expect(folds.map((x) => x.count)).toEqual([2, 2]);
  });

  // A3 r3 (2026-12-18; LN426): the page read the count by the metal alone and showed 0 beside a Work that lifted. A4 r2
  // (LN456): Temper counts the edges to its right as the shipped bar reads them ("every": the Heirloom and the Pick to
  // its right; the Heirloom to its left is neither counted nor lifted).
  it("reads Temper's edges and tiers: set this Work, it reads the edges to its right (ask T4-road-ops)", () => {
    const s = fightWith(1, ["temper", ["heirloom", 2], ["heirloom", 2], ["pick", 2], "brace"]);
    const temper = uidsOf(s, "temper")[0]!;
    const heirlooms = uidsOf(s, "heirloom");
    const pick = uidsOf(s, "pick")[0]!;
    const laid = layRow(s, [[heirlooms[0]!, 0], [temper, 1], [heirlooms[1]!, 2], [pick, 3]]);
    const scales = engine.observe(laid).turn!.scales;
    expect(scales[temper]).toEqual({ op: "edgeTier", count: 2, tiers: temperTiers(rules.t, 2, true, 0, 1), more: temperMore(rules.t, 2, 1), counts: true });
    // What the page reads is what the Work does: the Temper's own number after the forecast's Work is its lift.
    expect(courseAfter(laid).built.find((b) => b.uid === temper)!.n).toBe((scales[temper] as Extract<Scale, { readonly op: "edgeTier" }>).tiers);
  });

  // The page's count is the Work's own, read off the dry run with the keepsakes held as the turn's end lays it (A3 r3,
  // 2026-12-18). A4 r2 (LN449, LN456): Keld's Stamp no longer marks the Picks for Temper; it lifts them a tier, so the
  // count is the same with it and without, and the Picks fire a tier higher.
  it("reads Temper's count with the keepsakes held, as the Work does: Keld's Stamp lifts the Picks and changes no count", () => {
    const deck: readonly Card[] = ["temper", "pick", "pick", "brace"];
    const counts = (relics: readonly string[]) => {
      const s = fightWith(1, deck, relics);
      const temper = uidsOf(s, "temper")[0]!;
      const picks = uidsOf(s, "pick");
      const laid = layRow(s, [[temper, 0], [picks[0]!, 1], [picks[1]!, 2]]);
      const read = engine.observe(laid).turn!.scales[temper] as Extract<Scale, { readonly op: "edgeTier" }>;
      expect(courseAfter(laid).built.find((b) => b.uid === temper)!.n, relics.join()).toBe(read.tiers);
      return read.count;
    };
    expect([counts([]), counts([keepsakeId("stamp")])]).toEqual([2, 2]);
  });

  // The page takes the lift the Work gave the Temper as it fired it, and the count that gives it. A4 r2 (LN456): a Keld's
  // Mark laid between them changes no count (it lifts the edges to its right a tier for the fight).
  it("reads the edges to Temper's right with a Keld's Mark among them, as the Work counts them", () => {
    const s = fightWith(1, ["temper", "mark", "pick", "pick", "brace"]);
    const temper = uidsOf(s, "temper")[0]!;
    const picks = uidsOf(s, "pick");
    const laid = layRow(s, [[temper, 0], [uidsOf(s, "mark")[0]!, 1], [picks[0]!, 2], [picks[1]!, 3]]);
    const read = engine.observe(laid).turn!.scales[temper] as Extract<Scale, { readonly op: "edgeTier" }>;
    expect(read).toEqual({ op: "edgeTier", count: 2, tiers: temperTiers(rules.t, 2, true, 0, 1), more: temperMore(rules.t, 2, 1), counts: true });
    expect(courseAfter(laid).built.find((b) => b.uid === temper)!.n).toBe(read.tiers);
  });

  /**
   * The second turn of a fight whose first hand is all of `deck`, after a first Work of `first` laid from block 0 (a kind
   * named twice lays its two copies): what that Work set stands beside the course, and the hand holds the rest.
   */
  const besideThenHand = (deck: readonly Card[], first: readonly KindKey[]): DelveState => {
    const s = fightWith(1, deck);
    const uids = first.map((k, i) => uidsOf(s, k)[first.slice(0, i).filter((x) => x === k).length]!);
    return act(layRow(s, uids.map((u, i) => [u, i] as const)), KEY.work).state;
  };

  // A3 r1 cap 4 (temperCopies "add"): every Temper counts. Two Tempers on blocks 1 and 2 since an earlier Work (bold B1)
  // both read the edge laid to their right and both count, as the Work adds their lifts (work.ts `edgeTiers`).
  // The ask T7-temper-counts (which Temper the Work counts) is moot under "add".
  it("with two Tempers standing, both count and each reads the edges to its right (A3 r1 cap 4)", () => {
    const first = fightWith(1, ["temper", "temper", ["heirloom", 2], ["heirloom", 2], "brace"]);
    const tempers = uidsOf(first, "temper");
    const next = besideThenHand(["temper", "temper", ["heirloom", 2], ["heirloom", 2], "brace"], ["temper", "temper"]);
    expect(tempers).toHaveLength(2);
    const edge = uidsOf(next, "heirloom")[0]!;
    const scales = engine.observe(layRow(next, [[edge, 2]])).turn!.scales;
    const read = tempers.map((u) => scales[u] as Extract<Scale, { readonly op: "edgeTier" }>);
    expect(read.map((x) => x.op)).toEqual(["edgeTier", "edgeTier"]);
    expect(read.map((x) => x.count)).toEqual([1, 1]);
    expect(read.map((x) => x.counts)).toEqual([true, true]);
  });

  // A3 r1: the things beside the course are the Lampstone and the Glowworm Jar (Temper and Light the Room keep their
  // blocks, bold B1 and B3); neither grows, so each one's number is 0.
  it("lists each thing beside the course with its card, its own number and its own fire as the Work starts (asks T4-beside, T5-beside-marks)", () => {
    const s = fightWith(1, ["lamp", "glowworm", "pick", "brace", "chisel"]);
    const lamp = uidsOf(s, "lamp")[0]!;
    const room = uidsOf(s, "glowworm")[0]!;
    const next = act(layRow(s, [[lamp, 0], [room, 1]]), KEY.work).state;
    const t = engine.observe(next).turn!;
    expect(t.beside.map((b) => b.uid)).toEqual(t.course.beside.map((b) => b.uid));
    expect(t.beside.map((b) => b.card).sort()).toEqual([kindId("lamp"), kindId("glowworm")].sort());
    for (const b of t.beside) {
      expect(b.fires, b.name).toEqual(t.fires.filter((f) => f.uid === b.uid));
      expect(b.fires.map((f) => f.at), b.name).toEqual([-1]);
    }
    // The lights it is (2026-12-22): one, and one more for each foe fallen.
    expect(t.beside.find((b) => b.uid === room)!.n).toBe(1);
    expect(t.beside.find((b) => b.uid === lamp)!.n).toBe(0);
  });
});

describe("the readers of people's runs (LN25)", () => {
  // T7 r1 fixer, 2026-12-09 (the verifier's M03): with `opening` dropped, every run was counted one fight short, and no
  // test or check saw it.
  it("count every fight a run enters: the one it opens on, and each one a step starts", () => {
    const s = start(1);
    const run = wholeRun("regular");
    const marks = [engine.opening!(engine.observe(s)), ...run.steps.flatMap((a) => engine.marks!(a.log, a.before, a.after))].filter((m) => m !== null);
    const fights = marks.filter((m) => m.t === "fight");
    const entered = (engine.observe(s).inner.screen.view === "encounter" ? 1 : 0) + run.steps.filter((a) => a.before.inner.screen.view !== "encounter" && a.after.inner.screen.view === "encounter").length;
    expect(entered).toBeGreaterThan(1);
    expect(fights).toHaveLength(entered);
    // A1 r2 (2026-12-12, LN122): the run opens on its first choice, and the step that leaves it opens the first fight.
    expect(engine.opening!(engine.observe(s))).toBeNull();
    const first = run.steps.find((a) => a.after.inner.screen.view === "encounter")!;
    expect(fights[0]).toMatchObject({ t: "fight", id: (first.after.inner.screen as { readonly case: { readonly id: string } }).case.id });
  });
});

describe("a whole run", () => {
  it("replays by its keys to the same states and marks (LN25)", () => {
    const s = start(1);
    const run = wholeRun("regular");
    expect(engine.ended(run.steps.at(-1)!.log)).not.toBeNull();
    const marks = (steps: readonly Act[]) => JSON.stringify(steps.flatMap((a) => engine.marks!(a.log, a.before, a.after)));
    let q = start(1);
    const again: Act[] = [];
    for (const a of run.steps) {
      const b = act(q, a.key, again.at(-1)?.after);
      expect(JSON.stringify(b.state), a.key).toBe(JSON.stringify(a.state));
      again.push(b);
      q = b.state;
    }
    expect(marks(again)).toBe(marks(run.steps));
    expect(engine.opening!(engine.observe(start(1)))).toEqual(engine.opening!(engine.observe(s)));
  });
});
