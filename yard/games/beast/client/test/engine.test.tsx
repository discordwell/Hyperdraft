// Beast's client engine on the cage (engine.tsx, turn.tsx, slice.tsx; the T7 architect's unit "engine", round 10,
// 2026-12-15): what the shell, the readers of runs and the sim's players lean on. Both ends of the turn are the pack's
// own keys; each end's offer is what its press does, on a shut, on a short cage held and on a short cage burst; a card's
// preview is the cage after the play; the owner's soft lock (LN152, LN155, LN156) on the cage; a new run opens on a cold
// open; a run's keys replay to the same state, each step's fold ending on its view; his block's days and the heads in
// his cells; the fallen on a fight's floor; and the rest page.

import { describe, expect, it } from "vitest";
import type { EnemyUid, GameEvent, GameState } from "../../../../packages/core/src/index.ts";
import { SCHEMA, caseId, cloneState, createLog, finishEndedEncounters, legalActions } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Difficulty, Log, LogEntry, Namespace } from "../../../../packages/shell/src/game.ts";
import { ENVELOPE_VERSION, openEnvelope } from "../../../../packages/shell/src/game.ts";
import { encounterState, makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { fallenIn } from "../../art/fallen.ts";
import { game } from "../../content/index.ts";
import { CORNERED, PREFIX, thingId, trophyId } from "../../content/keys.ts";
import type { ThingKey } from "../../content/keys.ts";
import { foeFight, plain } from "../../test/helpers/foe-fight.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { CAGE, DARE } from "../../mechanics/types.ts";
import type { CageRun, CageState, TrophyKey } from "../../mechanics/types.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { RUN_ENDS, endLine } from "../cage.tsx";
import { engine } from "../engine.tsx";
import { atAct, packRun, gameOf } from "../acts.ts";
import type { BeastEvent, BeastObs, BeastState, CageView, EndOffer } from "../shape.tsx";
import { lostBy } from "../shape.tsx";
import { slice, wonAfter } from "../slice.tsx";

// ---- helpers -------------------------------------------------------------------------------------------------------------

const encOf = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`not in a fight: ${s.screen.screen}`);
  return s.screen.enc;
};
const cageOf = (s: GameState): CageState => encOf(s).mech![CAGE] as unknown as CageState;

/** A fight of the pack (a case by its key) on a seed and a difficulty, its first hand made of `hand` (an example's opening position). */
function fightOf(key: string, deck: readonly KindKey[], hand: readonly KindKey[], seed = 4, difficulty: Difficulty = "regular", relics: readonly TrophyKey[] = [], hp = 70): BeastState {
  const s = cloneState(encounterState(asItWas(game), { caseId: caseId(`${PREFIX}${key}`), difficulty, soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: relics.map(trophyId), flags: [], hp }, seed));
  const p = encOf(s).piles;
  const unseen = [...p.unseen, ...p.hand.map((h) => h.uid)];
  p.hand = [];
  for (const k of hand) {
    const uid = unseen.find((u) => s.run.deck[u]!.card === kindId(k));
    if (uid === undefined) throw new Error(`no ${k} left in the deck`);
    unseen.splice(unseen.indexOf(uid), 1);
    p.hand.push({ uid, paired: false });
  }
  p.unseen = unseen;
  // SCP-173's room is these tests' big thing and two small ones: its third moth (2026-12-22) stays out.
  if (key === "room_173") encOf(s).enemies.splice(3);
  // The two chairs' room is their plain END TURN over a full cage. Its Site Security would shut the door himself at once
  // (2026-12-23), so he asks nothing here.
  if (key === "chairs") for (const [uid, foe] of Object.entries(cageOf(s).foes ?? {})) if (foe.ask === "guard") delete (cageOf(s).foes as Record<string, unknown>)[uid];
  return s;
}

const thing = (s: BeastState, k: ThingKey, n = 0): number => encOf(s).enemies.filter((e) => e.enemy === thingId(k))[n]!.uid as number;
const card = (s: BeastState, k: KindKey, n = 0): number => encOf(s).piles.hand.map((h) => h.uid as number).filter((u) => s.run.deck[u as never]!.card === kindId(k))[n]!;
const playKey = (s: BeastState, k: KindKey, at: number | null = null): ActionKey => (at === null ? `play:${card(s, k)}` : `play:${card(s, k)}:e${at}`) as ActionKey;

type Act = { readonly key: ActionKey; readonly from: BeastState; readonly state: BeastState; readonly before: BeastObs; readonly after: BeastObs; readonly log: Log<BeastEvent>; readonly shown: Log<BeastEvent> };

function act(s: BeastState, key: ActionKey): Act {
  const before = engine.observe(s);
  if (!engine.legal(before).some((l) => l.key === key)) throw new Error(`${key} is not offered: ${engine.legal(before).map((l) => l.key).join(" ")}`);
  const r = engine.step(s, key);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  const after = engine.observe(r.state);
  return { key, from: s, state: r.state, before, after, log: r.log, shown: engine.shown(r.log, before, after) };
}

const events = (log: Log<BeastEvent>): GameEvent[] => log.flatMap((x: LogEntry<BeastEvent>): GameEvent[] => ("children" in x ? events(x.children) : [x as GameEvent]));
const mechOf = (log: Log<BeastEvent>, by: string, ev: string) => events(log).flatMap((e) => (e.e === "mech" && e.by === by && e.ev === ev ? [e] : []));

/** What a press did, in an offer's terms, read from its log and the states either side of it. */
function didOf(a: Act) {
  const evs = events(a.log);
  const inBefore = cageOf(a.from).inCage;
  const after = a.state.screen.screen === "encounter" ? a.state : null;
  const out = after === null ? [] : inBefore.filter((u) => encOf(after).enemies.some((e) => e.uid === (u as EnemyUid)) && !cageOf(after).inCage.includes(u));
  const dare = (ev: string): number[] => mechOf(a.log, DARE, ev).map((e) => (e as { n: number }).n);
  return {
    does: mechOf(a.log, CAGE, "shut").length > 0 ? "shut" : mechOf(a.log, CAGE, "burst").length > 0 ? "burst" : "none",
    takes: mechOf(a.log, CAGE, "held").reduce((n, e) => n + (e as { n: number }).n, 0),
    caught: evs.flatMap((e) => (e.e === "defeated" && e.caged === true ? [e.enemy as number] : [])).sort(),
    out: [...out].sort(),
    clears: evs.some((e) => e.e === "encounterEnded" && e.result === "victory"),
    dare: { won: dare("won"), lost: dare("lost"), owed: dare("owed") },
    // What the room's bonus healed as the press won the fight (A4 r1: the tenant's "Stay for tea" pays health once the
    // moth is shut with none out), so `lost` is what the press itself cost.
    lost: a.from.run.hp - a.state.run.hp + bonusHealed(a.log),
  };
}

/** The health a room's bonus paid in this log: its heal, told beside the cage's `step`. */
function bonusHealed(log: Log<BeastEvent>): number {
  if (mechOf(log, CAGE, "step").length === 0) return 0;
  return events(log).reduce((n, e) => n + (e.e === "hp" && (e as { unit: { unit: string } }).unit.unit === "player" && (e as { cause?: string }).cause === "heal" ? (e as { delta: number }).delta : 0), 0);
}

/** Each end the pack offers, pressed: what its offer said beside what the press did. */
function expectEndsKept(s: BeastState): readonly EndOffer[] {
  const ends = engine.observe(s).turn!.ends;
  for (const end of ends) {
    const did = didOf(act(s, end.key));
    expect({ key: end.key, does: did.does, takes: did.takes, caught: did.caught, out: did.out, clears: did.clears, dare: did.dare }).toEqual({
      key: end.key,
      does: end.does,
      takes: end.takes,
      caught: [...end.caught].sort(),
      out: [...end.out].sort(),
      clears: end.clears,
      dare: end.dare,
    });
    // Health: the held door's price, the hits past his Block, and a lost dare's forfeit, at the next turn's start or owed at the next fight.
    if (!end.hits.unknown) expect([end.key, did.lost + did.dare.owed.reduce((a, n) => a + n, 0)]).toEqual([end.key, end.costs]);
  }
  return ends;
}

/** Two Researchers frightened into the cage and twelve bars up against their twelve push, a Site Security loose: the door shuts on two. */
function twoChairs(relics: readonly TrophyKey[] = []): BeastState {
  const s0 = fightOf("chairs", STARTER, ["surprise", "surprise", "hello", "put_up_bars", "put_up_bars"], 4, "regular", relics);
  let s = act(s0, playKey(s0, "surprise", thing(s0, "chair", 0))).state;
  s = act(s, playKey(s, "surprise", thing(s, "chair", 1))).state;
  s = act(s, playKey(s, "hello")).state;
  s = act(s, playKey(s, "put_up_bars")).state;
  return act(s, playKey(s, "put_up_bars")).state;
}

/**
 * The owner's fight (LN155, LN156): The Tenant, a D-Class alone, on Hard, run seed 3919102971. The opening the owner
 * played on the pen, on the cage: two Surprise! take the moth four past its nerve, so it runs in pushing 8, and Put Up
 * Bars stands 6 bars against it. The cage is 2 short. Two Ducks stay in hand.
 */
const TENANT_SEED = 3919102971;
function tenantShort(): BeastState {
  const s0 = fightOf("tenant", STARTER, ["surprise", "surprise", "put_up_bars", "duck", "duck"], TENANT_SEED, "hard");
  const moth = thing(s0, "moth");
  let s = act(s0, playKey(s0, "surprise", moth)).state;
  s = act(s, playKey(s, "surprise", moth)).state;
  return act(s, playKey(s, "put_up_bars")).state;
}

// ---- both ends of the turn are the pack's own keys -----------------------------------------------------------------------

describe("the ends of the turn", () => {
  // Regression (unit-1-engine, T7 r10, 2026-12-15): the template's `legal` kept only an end of the turn with payload "",
  // which the cage never offers, so a fight drawn from the template had no end of the turn at all.
  it("are the pack's own: press always in a fight's turn, hold beside it only while the cage is short", () => {
    const ends = (s: BeastState) => engine.legal(engine.observe(s)).filter((l) => l.action.t === "endTurn").map((l) => l.key);
    expect(ends(fightOf("chairs", STARTER, ["surprise", "surprise", "hello", "put_up_bars", "put_up_bars"]))).toEqual(["endTurn:press"]);
    expect(ends(twoChairs())).toEqual(["endTurn:press"]);
    expect(ends(tenantShort())).toEqual(["endTurn:press", "endTurn:hold"]);
  });

  it("are named by the pack, each by what it does", () => {
    const short = engine.observe(tenantShort());
    expect(engine.name(short, "endTurn:press" as ActionKey)).toBe("End turn: the cage bursts (1 gets out)");
    expect(engine.name(short, "endTurn:hold" as ActionKey)).toBe("End turn: hold the door (take 4)");
    expect(short.turn!.ends.map((e) => e.name)).toEqual(["End turn: the cage bursts (1 gets out)", "End turn: hold the door (take 4)"]);
    expect(engine.name(engine.observe(twoChairs()), "endTurn:press" as ActionKey)).toBe("End turn: shut the door on two");
  });
});

// ---- each end's offer is what its press does -------------------------------------------------------------------------------

describe("each end's offer is what its press does", () => {
  it("on a shut: the door shuts on both chairs, and the guard is left", () => {
    const s = twoChairs();
    const chairs = [thing(s, "chair", 0), thing(s, "chair", 1)];
    const [press] = expectEndsKept(s);
    expect(press).toMatchObject({ payload: "press", does: "shut", takes: 0, caught: chairs, out: [], clears: false });
    // The five cards played this turn stay out, face up, in the order played, until the turn ends (2.2).
    const t = engine.observe(s).turn!;
    expect(t.played).toEqual(encOf(s).turnState.out!.map((u) => u as number));
    expect(t.played.length).toBe(5);
    expect(engine.observe(act(s, press!.key).state).turn!.played).toEqual([]);
  });

  it("on a short cage held: he pays the bars short in health and the door shuts on the moth, which clears the room", () => {
    const s = tenantShort();
    const moth = thing(s, "moth");
    const ends = expectEndsKept(s);
    expect(ends.find((e) => e.payload === "hold")).toMatchObject({ key: "endTurn:hold", does: "shut", takes: 4, caught: [moth], out: [], clears: true, hits: { total: 0, afterBlock: 0 } });
    // The moth shut with none out keeps the room's bonus, which pays as the fight is won.
    const won = act(s, "endTurn:hold" as ActionKey);
    expect(mechOf(won.log, CAGE, "step").length).toBe(1);
    // The page of the won fight knows it, to say so as he has won.
    expect(wonAfter({ before: engine.observe(s), after: engine.observe(won.state), shown: won.log }, undefined)?.bonus).toBe(true);
  });

  it("on a short cage burst: the moth gets out, and its hit comes after", () => {
    const s = tenantShort();
    const moth = thing(s, "moth");
    const ends = expectEndsKept(s);
    const press = ends.find((e) => e.payload === "press")!;
    expect(press).toMatchObject({ key: "endTurn:press", does: "burst", takes: 0, caught: [], out: [moth], clears: false });
    expect(press.hits.total).toBeGreaterThan(0);
  });

  it("on a dare: the door that meets it pays, as the offer says", () => {
    const s0 = fightOf("chairs", [...STARTER, "last_to_leave"], ["last_to_leave", "surprise", "surprise", "hello", "put_up_bars"]);
    let s = act(s0, playKey(s0, "last_to_leave")).state;
    s = act(s, playKey(s, "surprise", thing(s, "chair", 0))).state;
    s = act(s, playKey(s, "surprise", thing(s, "chair", 1))).state;
    s = act(s, playKey(s, "hello")).state;
    s = act(s, playKey(s, "put_up_bars")).state;
    const [press] = expectEndsKept(s);
    expect(press!.does).toBe("shut");
    expect(press!.dare.won.length).toBe(1);
  });

  // Regression (T7 r10 p1, looker-first-timer 2, 2026-12-15): with The Old Padlock, END TURN said "The cell takes every
  // bar" where the door took only the bars it needed and left the rest up. A3 r1 (ask A3-trophy-client-words): the
  // Padlock now leaves half the bars a door did not need, at every door.
  it("says the bars a shut leaves standing, every bar taken or half those the cell did not need under The Perfect Lock", () => {
    const shut = (relics: readonly TrophyKey[]) => {
      const s = cloneState(twoChairs(relics));
      cageOf(s).bars = engine.observe(s).turn!.cage.push + 8;
      const turn = engine.observe(s).turn!;
      const press = turn.ends.find((e) => e.payload === "press")!;
      const a = act(s, press.key);
      // What stood once the door shut: the bars after the step, and any cut in the things' turn after it.
      const cut = mechOf(a.log, CAGE, "cut").reduce((n, e) => n + (e as { n: number }).n, 0);
      return { said: press.barsLeft, stood: cageOf(a.state).bars + cut, half: Math.floor((turn.cage.bars - turn.cage.push) / 2), line: endLine(press, turn.cage) };
    };
    const plain = shut([]);
    expect(plain).toMatchObject({ said: 0, stood: 0 });
    // What a door does to the bars is said where it leaves some; and those it shut in are not the ones that move next.
    expect(plain.line).toMatch(/^The door shuts on two\. Then the rest /);
    expect(plain.line).not.toContain("bar");
    const lock = shut(["padlock"]);
    expect(lock.half).toBeGreaterThan(1);
    expect(lock).toMatchObject({ said: lock.half, stood: lock.half });
    expect(lock.line).toContain(`The Perfect Lock leaves half the bars the cell did not need, so ${lock.half} bars stay up`);
    expect(lock.line).not.toContain("every bar");
  });

  // Regression (A3 r2, the verifier): the line's reason was read from The Perfect Lock alone. With No Bar Wasted played
  // under the Padlock the door left every bar it did not need, and the line said the Padlock left half; with Folding Fence
  // it said the cell took only the bars it needed, of bars the trophy put up as the door shut.
  it("gives the rules' reason for the bars a shut leaves: No Bar Wasted under The Perfect Lock, and Folding Fence", () => {
    const shut = (s0: BeastState, spare = 0) => {
      const s = cloneState(s0);
      cageOf(s).bars = engine.observe(s).turn!.cage.push + spare;
      const turn = engine.observe(s).turn!;
      const press = turn.ends.find((e) => e.payload === "press")!;
      const a = act(s, press.key);
      const cut = mechOf(a.log, CAGE, "cut").reduce((n, e) => n + (e as { n: number }).n, 0);
      return { said: press.barsLeft, stood: cageOf(a.state).bars + cut, spare: turn.cage.bars - turn.cage.push, line: endLine(press, turn.cage) };
    };
    // No Bar Wasted played under the Padlock, and the push at the number of the bars: every one stays, and the line says
    // the cell took none. With 8 to spare the Padlock leaves its half, as it would without it.
    const m0 = fightOf("chairs", [...STARTER, "measure"], ["surprise", "surprise", "hello", "put_up_bars", "measure"], 4, "regular", ["padlock"]);
    let m = act(m0, playKey(m0, "surprise", thing(m0, "chair", 0))).state;
    m = act(m, playKey(m, "surprise", thing(m, "chair", 1))).state;
    m = act(m, playKey(m, "hello")).state;
    m = act(m, playKey(m, "put_up_bars")).state;
    m = act(m, playKey(m, "measure")).state;
    const exact = shut(m), pushed = engine.observe(m).turn!.cage.push;
    expect(exact).toMatchObject({ said: pushed, stood: pushed, spare: 0 });
    expect(exact.line).toContain(`The cell takes no bar, so ${pushed} bars stay up`);
    expect(exact.line).not.toContain("Perfect Lock");
    expect(shut(m, 8)).toMatchObject({ said: 4, stood: 4 });
    // Folding Fence: the cell takes every bar, and two go up for each of the two heads it shuts on.
    const chairs = shut(twoChairs(["folding_chairs"]));
    expect(chairs).toMatchObject({ said: 4, stood: 4 });
    expect(chairs.line).toContain("The cell takes every bar, and 4 bars go up as the door shuts, so 4 bars stay up");
    // Both trophies: the Padlock leaves half of the spare and the chairs put up 4.
    const both = shut(twoChairs(["padlock", "folding_chairs"]), 8);
    const left = Math.floor(both.spare / 2) + 4;
    expect(both).toMatchObject({ said: left, stood: left });
    expect(both.line).toContain(`The Perfect Lock leaves half the bars the cell did not need, and 4 bars go up as the door shuts, so ${left} bars stay up`);
  });

  // Regression (T7 r10 p1, looker-screen 2, 2026-12-15): the boss's last END TURN at 2 health said only "they hit you for
  // 8, and 3 gets past your Block", and the press ended the run.
  it("says an end that takes the last of his health ends the run, and no other", () => {
    const burst = (hp: number) => {
      const s = cloneState(tenantShort());
      const past = engine.observe(s).turn!.ends.find((e) => e.payload === "press")!.hits.afterBlock;
      s.run.hp = past + hp;
      const press = engine.observe(s).turn!.ends.find((e) => e.payload === "press")!;
      return { press, over: act(s, press.key).state.screen.screen === "over" };
    };
    const dies = burst(0);
    expect(dies.over).toBe(true);
    expect(dies.press.endsRun).toBe(true);
    expect(endLine(dies.press)).toContain(RUN_ENDS);
    const lives = burst(1);
    expect(lives.over).toBe(false);
    expect(lives.press.endsRun).toBe(false);
    expect(endLine(lives.press)).not.toContain(RUN_ENDS);
  });
});

// ---- a card's preview -----------------------------------------------------------------------------------------------------

/** What the cage and his Block are after a play, in a preview's terms, read from the step. */
function afterPlay(a: Act, was: BeastObs) {
  if (a.after.screen.view !== "encounter") throw new Error("the play ended the fight");
  const view = a.after.screen.mech![CAGE] as unknown as CageView;
  // A loose thing whose next move the play changed: its sign after the play, where it had one to read before.
  const foes = (o: BeastObs) => (o.screen.view === "encounter" ? o.screen.enemies : []);
  const then = foes(a.after);
  const drawn = (i: unknown): string => JSON.stringify(i, (k, v: unknown) => (k === "byThen" || k === "text" ? undefined : v));
  const moved = (x: CageView["things"][number]) => {
    const before = foes(was).find((f) => (f.uid as unknown as number) === x.uid);
    const f = then.find((y) => (y.uid as unknown as number) === x.uid);
    if (x.inCage || before === undefined || f === undefined || before.intentHidden === true || drawn(before.intent) === drawn(f.intent)) return {};
    return { move: { intent: f.intent, statuses: f.statuses, lost: lostBy(x) } };
  };
  return {
    bars: view.bars,
    push: view.push,
    pays: view.pays,
    ...(view.offer === undefined ? {} : { offer: view.offer }),
    // The cards a field took: none in this room.
    takes: 0,
    door: view.door,
    // What a thing does by a rule of its own, as the card is played and as the turn then ends (mechanics/cage/foes): nothing in this room.
    does: [],
    signs: [],
    typed: {},
    alone: {},
    runs: [],
    hp: a.after.run.hp,
    block: a.after.screen.block,
    // His Hype as the cage holds it, read by a card of the deck or not (LN675).
    hype: a.after.hype ?? null,
    noise: view.noise,
    chalk: (view as CageView & { readonly chalk?: number }).chalk ?? 0,
    runsIn: mechOf(a.log, CAGE, "ran").map((e) => (e as { about?: { foe?: number } }).about!.foe as number),
    things: Object.fromEntries(view.things.map((x) => [String(x.uid), { fright: x.fright, panic: x.panic, push: x.push, inCage: x.inCage, marks: Object.fromEntries([...x.marks.flatMap((m) => (m.id === "spooked" ? [[m.id, m.n]] : [])), ...x.family.map((m) => [m.id, m.n])]), ...moved(x) }])),
  };
}

/** Every play offered at `s`: its preview is the cage and his Block after it is played. */
function expectPreviewsKept(s: BeastState): void {
  const o = engine.observe(s);
  const plays = engine.legal(o).filter((l) => l.action.t === "play");
  expect(Object.keys(o.turn!.previews).sort()).toEqual(plays.map((l) => l.key as string).sort());
  for (const l of plays) {
    const played = act(s, l.key);
    // What the end of that turn would then do and what would stay in his hand are the turn's own after the play.
    const { signs, typed, alone, kept } = engine.observe(played.state).turn!;
    expect([l.key, o.turn!.previews[l.key]]).toEqual([l.key, expect.objectContaining({ ...afterPlay(played, o), signs, typed, alone, kept })]);
  }
}

describe("a card's preview", () => {
  it("is the cage and his Block after the play, for every play along a first turn against SCP-173 and two moths", () => {
    const deck: KindKey[] = [...STARTER, "found_you", "steel_bars", "turn_it_up", "unboxing"];
    // Moths that ask nothing: the second would fly in behind the first.
    const s0 = plain(fightOf("room_173", deck, ["hello", "surprise", "put_up_bars", "duck", "turn_it_up", "surprise"]));
    const [m1, m2] = [thing(s0, "moth", 0), thing(s0, "moth", 1)];
    expectPreviewsKept(s0);
    let s = act(s0, playKey(s0, "surprise", m1)).state;
    s = act(s, playKey(s, "turn_it_up")).state;
    s = act(s, playKey(s, "put_up_bars")).state;
    expectPreviewsKept(s);
    // The second Surprise! on the other moth: its noise takes both to their nerve, and the preview says both run in.
    const both = engine.observe(s).turn!.previews[playKey(s, "surprise", m2)]!;
    expect([...both.runsIn].sort()).toEqual([m1, m2].sort());
    s = act(s, playKey(s, "surprise", m2)).state;
    expectPreviewsKept(s);
  });
});

describe("a play against SCP-173 and two moths (a first-time player, 2026-12-22)", () => {
  // It loses its next move at a card aimed at it and has it back at the next one, and each event counted as a move he had
  // not seen.
  it("can be taken back when it showed nothing, the move the statue loses and has back among it", () => {
    const f = foeFight([{ key: "scp_173", move: "Snap" }], ["surprise", "duck"]);
    const looks = act(f.s as BeastState, `play:${f.hand[0]}:e${f.things[0]}` as ActionKey);
    const away = act(looks.state, `play:${f.hand[1]}` as ActionKey);
    expect([looks, away].map((a) => events(a.log).flatMap((e) => (e.e === "intent" ? [e.hesitate] : [])))).toEqual([[true], [false]]);
    for (const a of [looks, away]) expect(engine.undoable({ t: "play" } as never, a.log, f.s as BeastState)).toBe(true);
    const shown = [{ block: "play", label: "", children: [{ e: "intent", actor: 1, action: "x", hesitate: false }] }] as unknown as Log<BeastEvent>;
    expect(engine.undoable({ t: "play" } as never, shown, f.s as BeastState), "a new move shown").toBe(false);
    // What SCP-096 does at a look was in the card's preview.
    const crying = foeFight(["scp_096"], ["surprise"]);
    expect(engine.undoable({ t: "play" } as never, act(crying.s as BeastState, `play:${crying.hand[0]}:e${crying.things[0]}` as ActionKey).log, crying.s as BeastState)).toBe(true);
  });

  // Regression (2026-12-24): on Hard a look at a hiding thing's move was free, and so was one at what the field would take.
  it("can't be taken back once it found a hiding thing, or the field took one card of several at random", () => {
    const takesBack = (f: { readonly s: GameState }, key: string): boolean => engine.undoable({ t: "play" } as never, act(f.s as BeastState, key as ActionKey).log, f.s as BeastState);
    const quiet = foeFight(["beast_a2_balloons", "security"], ["surprise", "surprise"], { room: "a2_quiet_room" });
    const { screen } = engine.observe(quiet.s as BeastState);
    const seen = screen.view === "encounter" ? (screen.mech![CAGE] as unknown as CageView).things : [];
    const [open, hides] = [false, true].map((h) => seen.find((t) => t.marks.some((m) => m.id === "hiding") === h)!.uid);
    expect([open, hides].map((uid) => takesBack(quiet, `play:${quiet.hand[0]}:e${uid}`))).toEqual([true, false]);
    const found = act(quiet.s as BeastState, `play:${quiet.hand[0]}:e${hides}` as ActionKey).state;
    expect(takesBack({ s: found }, `play:${quiet.hand[1]}:e${hides}`), "it is found already").toBe(true);
    // The Grey Man's field takes a card as every second one is done: out of two it is a roll, and the last one is no news.
    const grey = (n: number) => {
      const f = foeFight(["grey"], Array.from({ length: n }, () => "duck" as const));
      return { f, s: act(f.s as BeastState, `play:${f.hand[0]}` as ActionKey).state };
    };
    expect([4, 3].map(grey).map(({ f, s }) => takesBack({ s }, `play:${f.hand[1]}`))).toEqual([false, true]);
  });

  // The number was a thing's place among all that came in, so the two moths were D-Class 2 and D-Class 3.
  it("calls the two moths D-Class 1 and D-Class 2, on the page and in the log, and the statue by its name alone", () => {
    const s = fightOf("room_173", STARTER, ["surprise", "surprise", "surprise", "hello"]);
    const named = (o: BeastObs): readonly string[] => (o.screen.view === "encounter" ? (o.screen.mech![CAGE] as unknown as CageView).things.map((t) => t.name) : []);
    expect(named(engine.observe(s))).toEqual(["SCP-173", "D-Class 1", "D-Class 2"]);
    const moth = thing(s, "moth", 1);
    // The button that plays it says the same name (a first-time player, 2026-12-22: "no D-Class 1").
    expect(engine.name(engine.observe(s), playKey(s, "surprise", moth))).toMatch(/ on D-Class 2$/);
    let at: BeastState = s;
    const lines: string[] = [];
    for (let i = 0; i < 3; i++) {
      const a = act(at, playKey(at, "surprise", moth));
      lines.push(...engine.narrate(a.log, a.before, a.after));
      at = a.state;
      if (cageOf(at).inCage.includes(moth)) break;
    }
    expect(lines.join("\n")).toContain("D-Class 2");
    expect(lines.join("\n")).not.toContain("D-Class 3");
  });
});

describe("a choice from the hand (Give It Away's topdeck)", () => {
  it("leaves no turn while it waits, and a draw card's preview shows nothing of what it would draw", () => {
    const s0 = fightOf("chairs", [...STARTER, "give_away"], ["give_away", "surprise", "duck", "put_up_bars", "hello"]);
    const before = engine.observe(s0).turn!.previews[playKey(s0, "give_away")]!;
    expect(before).toMatchObject({ bars: 0, push: 0, block: 0, runsIn: [] });
    const pick = (o: BeastObs) => engine.legal(o).find((l) => l.action.t === "chooseCard")!.key;
    const given = act(s0, playKey(s0, "give_away"));
    const a = act(given.state, pick(given.after));
    expect(a.after.screen.view === "encounter" && a.after.screen.pending?.choice).toBe("topdeck");
    expect(a.after.turn).toBeNull();
    expect(engine.legal(a.after).some((l) => l.action.t === "endTurn")).toBe(false);
    expect(act(a.state, pick(a.after)).after.turn).not.toBeNull();
  });
});

// ---- the owner's soft lock, on the cage (LN152, LN153, LN155, LN156) ------------------------------------------------------------

describe("the owner's soft lock on the cage (LN155: The Tenant, Hard, run seed 3919102971)", () => {
  it("offers a moth frightened past its nerve both ends, each with its price, and Duck's calm before either", () => {
    const s = tenantShort();
    const o = engine.observe(s);
    const moth = thing(s, "moth");
    const line = o.turn!.cage.things.find((x) => x.uid === moth)!;
    expect(line).toMatchObject({ nerve: 8, fright: 12, panic: 4, push: 8, inCage: true });
    // T5 r7 added the door's `holdOff` (a hold whose price would end the run, not offered) and `takes` (the bars a
    // door that shuts takes): here the hold is offered and nothing shuts.
    expect(o.turn!.cage.door).toEqual({ heads: 1, short: 2, press: "burst", hold: 4, holdOff: null, takes: 0 });
    expect(o.turn!.ends.map((e) => [e.key, e.does, e.takes])).toEqual([
      ["endTurn:press", "burst", 0],
      ["endTurn:hold", "shut", 4],
    ]);
    // LN153: the means every deck holds from the first fight, drawn before it is played: Duck takes half the moth's panic
    // off (LN743), and the 6 bars then hold its push of 4 and the 2 that stay.
    const duck = o.turn!.previews[playKey(s, "duck")]!;
    // With the bars holding it, the sign over the cage says that it hits nobody.
    const { move, ...rest } = duck.things[String(moth)]!;
    expect(rest).toEqual({ fright: 10, panic: 2, push: 6, inCage: true, marks: {} });
    expect(move?.intent?.nothing).toBe("falls");
    expect(duck.door).toMatchObject({ short: 0, press: "shut" });
  });

  it("after the burst leaves the moth loose at half its nerve, Cornered once, never bursting again from Fright already landed, and the fight plays on to its end", () => {
    const burst = act(tenantShort(), "endTurn:press" as ActionKey);
    const moth = thing(burst.from, "moth");
    const t = burst.after.turn!;
    expect(t.cage.things.find((x) => x.uid === moth)).toMatchObject({ fright: 4, panic: 0, inCage: false, out: 1 });
    expect(t.cage.bars).toBe(0);
    expect((encOf(burst.state).enemies.find((e) => e.uid === (moth as EnemyUid))!.statuses as unknown as Record<string, number>)[CORNERED]).toBeGreaterThan(0);
    // LN156 (1): the next turn starts with nothing in the cage, so its press shuts nothing and bursts nothing.
    expect(t.ends.map((e) => [e.key, e.does])).toEqual([["endTurn:press", "none"]]);
    // Played on by the sim's player through this engine: the fight ends, in his favour.
    const player = enginePlayer(engine, game, makeBot(game, { bot: "t2" }));
    let s = burst.state;
    let ended: "victory" | "loss" | null = null;
    for (let i = 0; i < 300 && ended === null; i++) {
      for (const key of player.next(s)) {
        const a = act(s, key);
        s = a.state;
        const end = events(a.log).find((e) => e.e === "encounterEnded");
        if (end !== undefined && end.e === "encounterEnded") ended = end.result;
        if (ended !== null) break;
      }
    }
    expect(ended).toBe("victory");
  });
});

// ---- a save ------------------------------------------------------------------------------------------------------------------

describe("a save", () => {
  // The state is the pack's own (schema SCHEMA). Round 1's engine (the pen, beast-v0.5) wrapped it with its door under
  // SCHEMA * 100 + 1: such a save is the pen's game and is refused, not migrated; the pinned shelf build still plays it.
  it("of this build loads, and one of round 1's pen is refused", () => {
    const state = engine.newRun({ seed: 7, difficulty: "regular", variant: null }, engine.profiles.fresh);
    const ns = "beast" as unknown as Namespace;
    const want = { game: ns, schema: engine.schema, contentHash: engine.contentHash };
    const envelope = (schema: number, st: unknown) => JSON.stringify({ v: ENVELOPE_VERSION, game: ns, schema, contentHash: engine.contentHash(null), variant: null, state: st, profile: engine.profiles.fresh, kept: null, rec: null, undo: null });
    expect(engine.schema).toBe(SCHEMA);
    expect(openEnvelope(envelope(SCHEMA, state), want).kind).toBe("ok");
    expect(openEnvelope(envelope(SCHEMA * 100 + 1, { inner: state, door: "hold" }), want).kind).toBe("stale");
  });
});

// ---- a new run, and a run's keys ---------------------------------------------------------------------------------------------

describe("a new run", () => {
  it("opens on each difficulty on a cold open fight whose turn offers plays and the press, plain End turn over an empty cage", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const o = engine.observe(engine.newRun({ seed: 7, difficulty, variant: null }, engine.profiles.fresh));
      expect(o.turn?.ends.map((e) => [e.key, e.does, e.name])).toEqual([["endTurn:press", "none", "End turn"]]);
      const keys = engine.legal(o).map((l) => l.key);
      expect(keys.filter((k) => k.startsWith("play:")).length).toBeGreaterThan(0);
      expect(engine.name(o, "endTurn:press" as ActionKey)).toBe("End turn");
      expect(o.block).toEqual([]);
      expect(o.inCells).toBe(0);
    }
  });
});

/** A run played by the sim's player through this engine from a new run, holding the door the first time the pack offers it, until `enough` holds or it ends. */
type Run = { readonly start: BeastState; readonly keys: readonly ActionKey[]; readonly steps: readonly Act[]; readonly done: boolean };
function playRun(seed: number, difficulty: Difficulty, enough: (keys: readonly ActionKey[], s: BeastState) => boolean, cap = 800): Run {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "t2" }));
  const start = engine.newRun({ seed, difficulty, variant: null }, engine.profiles.fresh);
  let s = start;
  const keys: ActionKey[] = [];
  const steps: Act[] = [];
  while (steps.length < cap) {
    const offered = engine.legal(engine.observe(s)).map((l) => l.key);
    const held = keys.includes("endTurn:hold" as ActionKey);
    const next = !held && offered.includes("endTurn:hold" as ActionKey) ? ["endTurn:hold" as ActionKey] : player.next(s);
    for (const key of next) {
      const a = act(s, key);
      keys.push(key);
      steps.push(a);
      s = a.state;
      if (enough(keys, s)) return { start, keys, steps, done: true };
      if (engine.ended(a.log) !== null) return { start, keys, steps, done: false };
    }
  }
  return { start, keys, steps, done: false };
}

describe("a run's keys", () => {
  it("replay to the same state: plays, both ends, a stop of the Site's plan and a reward, each step's fold ending on its view", () => {
    const has = (keys: readonly ActionKey[], s: BeastState) =>
      keys.some((k) => k.startsWith("play:")) &&
      keys.includes("endTurn:press" as ActionKey) &&
      keys.includes("endTurn:hold" as ActionKey) &&
      keys.some((k) => k.startsWith("travel")) &&
      keys.some((k) => /^(takeCard|skipCard|takeRelic|leaveRelic)/.test(k)) &&
      s.screen.screen !== "over";
    let run: Run | null = null;
    for (const seed of [2, 3, 5, 7, 11, 13, 17, 19]) {
      const r = playRun(seed, "regular", has);
      if (r.done) {
        run = r;
        break;
      }
    }
    if (run === null) throw new Error("no seed's run had plays, both ends, a stop and a reward");
    const fresh = engine.newRun({ seed: run.start.run.seed, difficulty: "regular", variant: null }, engine.profiles.fresh);
    expect(fresh).toEqual(run.start);
    const again = run.keys.reduce((s, k) => {
      const r = engine.step(s, k);
      if (!r.ok) throw new Error(`${k} was refused on replay: ${r.reason}`);
      return r.state;
    }, fresh);
    expect(again).toEqual(run.steps.at(-1)!.state);
    for (const a of run.steps) {
      const folded = events(a.shown).reduce((v, e) => engine.fold(v, e), engine.present(a.from));
      expect([a.key, engine.differ(folded, engine.present(a.state))]).toEqual([a.key, null]);
    }
    // On the reward page after a won fight: the fight just won, and his cells counted once.
    const reward = run.steps.find((a) => a.after.screen.view === "reward" && a.from.screen.screen === "encounter")!;
    expect(reward.after.wonLast).toBe(reward.state.run.lastEncounter!.case);
    const cells = (reward.state.run.mech![CAGE] as unknown as CageRun).cells;
    expect(reward.after.inCells).toBe(cells.reduce((n, c) => n + c.heads, 0));
    expect(reward.after.inCells).toBeGreaterThan(0);
    expect(reward.after.turn).toBeNull();
  });
});

// ---- his block, his cells and the fallen -------------------------------------------------------------------------------------

/** A new run stood on a stop of the plan's row `row` (core's, from 0), its block holding `cells`. */
function onRow(row: number, cells: CageRun["cells"]): BeastState {
  const s = cloneState(engine.newRun({ seed: 3, difficulty: "regular", variant: null }, engine.profiles.fresh));
  const map = s.run.map!;
  map.at = map.stops.find((x) => x.row === row)!.id;
  s.run.mech = { ...(s.run.mech ?? {}), [CAGE]: { cells } as unknown as never };
  return s;
}

describe("his block", () => {
  it("chalks a day on each cell for each row climbed since it was shut, a hundred more for A Hundred Days, and counts its heads", () => {
    const cells: CageRun["cells"] = [
      { heads: 2, kinds: [thingId("moth"), thingId("moth")], classes: ["safe", "safe"], row: 1, hundred: false },
      { heads: 1, kinds: [thingId("eyes")], classes: ["keter"], row: 3, hundred: true },
    ];
    const o = engine.observe(onRow(4, cells));
    // Core's row 4 is the plan's fifth: four rows climbed from the first cell's, two from the second's.
    expect(o.block.map((c) => [c.heads, c.days, c.hundred])).toEqual([
      [2, 4, false],
      [1, 102, true],
    ]);
    expect(o.inCells).toBe(3);
  });

  it("counts this fight's caught in his cells while the fight runs", () => {
    const s = act(twoChairs(), "endTurn:press" as ActionKey).state;
    const o = engine.observe(s);
    expect(o.turn!.cage.caged).toBe(2);
    expect(o.inCells).toBe(2);
  });
});

describe("the fallen", () => {
  it("are the game's data for this room in a fight, by the plan's row as the cage chalks it, and none off one", () => {
    let seen = 0;
    for (let seed = 1; seed <= 8; seed++) {
      const s = engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);
      const map = s.run.map!;
      // The cold open is the plan's first row: core's row 0, the bible's (and the cage's) row 1.
      const row = map.stops.find((x) => x.id === map.at)!.row + 1;
      expect(row).toBe(1);
      const fallen = engine.observe(s).fallen;
      expect(fallen).toEqual(fallenIn(s.run.seed as number, s.run.act, row, encOf(s).caseId as string));
      seen += fallen.length;
      const board = cloneState(s);
      board.screen = { screen: "board" };
      expect(engine.observe(board).fallen).toEqual([]);
    }
    expect(seen).toBeGreaterThan(0);
  });
});

// ---- the slice ---------------------------------------------------------------------------------------------------------------------

describe("the slice", () => {
  it("opens the rest page with what the Rest room's sleep healed, and a step clears it, the pick and the scenes", () => {
    const s0 = cloneState(engine.newRun({ seed: 3, difficulty: "regular", variant: null }, engine.profiles.fresh));
    const map = s0.run.map!;
    const rest = map.stops.find((x) => x.kind === "rest" && x.row > 0)!;
    map.at = map.stops.find((x) => x.row === rest.row - 1 && x.to.includes(rest.id))!.id;
    // Stood on the row before, its stop's act done: the day is the next row's (core's day is its row plus one).
    s0.screen = { screen: "board" };
    s0.run.day = rest.row + 1;
    s0.run.hp = 40;
    const travel = legalActions(game, s0).find((l) => l.action.t === "travel" && l.action.stop === rest.id);
    if (travel === undefined) throw new Error(`no way to the Rest room: ${legalActions(game, s0).map((l) => l.key).join(" ")}`);
    const there = act(s0, travel.key as string as ActionKey);
    const sleep = engine.legal(there.after).find((l) => l.action.t === "offDuty" && l.action.what === "rest")!;
    const a = act(there.state, sleep.key);
    expect(a.after.run.hp).toBeGreaterThan(40);
    const local = slice.onStep!({ key: a.key, action: sleep.action, before: a.before, after: a.after, shown: a.shown, lines: [], ended: null }, slice.init());
    expect(local.rest).toEqual({ heal: a.after.run.hp - 40, by: "rest" });
    const on = slice.onStep!({ key: "endTurn:press" as ActionKey, action: { t: "endTurn", payload: "press" }, before: a.after, after: a.after, shown: [], lines: [], ended: null }, { ...local, scene: 2, aim: 3 });
    expect(on).toEqual({ aim: null, rest: null, scene: 0, told: null, over: null, play: null });
  });
});

// ---- a run in a later act (acts.ts; the G2 fixtures unit, 2026-12-17) -----------------------------------------------------

describe("a run in a later act", () => {
  it("is stepped, observed and marked against the run's game: a later act's fight is named by its name, and its keys replay", () => {
    // Act 2's cold open, won as the core closes a won fight: its rewards.
    const s0 = cloneState(atAct(packRun({ seed: 3, difficulty: "regular", variant: null }), 2));
    encOf(s0).outcome = "victory";
    finishEndedEncounters({ game: gameOf(s0), state: s0, log: createLog(false) });
    let s: BeastState = s0;
    const keys: ActionKey[] = [];
    while (s.screen.screen === "reward") {
      const leave = engine.legal(engine.observe(s)).find((l) => l.action.t === "leaveRelic" || l.action.t === "skipCard")!;
      keys.push(leave.key);
      s = act(s, leave.key).state;
    }
    // A stop of the plan's next row, all of them fights: its step's marks name the fight as the page does.
    const way = engine.legal(engine.observe(s)).find((l) => l.action.t === "travel")!;
    const a = act(s, way.key);
    keys.push(way.key);
    const fight = engine.marks!(a.log, a.before, a.after).find((m) => m.t === "fight") as { readonly id: string; readonly name: string } | undefined;
    const kase = gameOf(a.state).content.cases[encOf(a.state).caseId]!;
    expect(kase.act).toBe(2);
    // Regression (the fixtures unit, 2026-12-17): the marks read a game with no later act, and named the fight by its id.
    expect(fight).toMatchObject({ id: kase.id, name: kase.name });
    expect(a.after.screen.view).toBe("encounter");
    const again = keys.reduce((x, k) => {
      const r = engine.step(x, k);
      if (!r.ok) throw new Error(`${k} was refused on replay: ${r.reason}`);
      return r.state;
    }, s0 as BeastState);
    expect(again).toEqual(a.state);
  });
});
