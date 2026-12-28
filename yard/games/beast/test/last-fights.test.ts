// The run's last fights as three of their own (the owner's rulings, BRIEF 5.168 and 5.169, 2026-12-25; mechanics/cage/gate.ts,
// field.ts, beast-mode.ts): the Doorman, then for one who goes on SCP-3125, and SCP-3125 again.

import { describe, expect, it } from "vitest";
import type { CardUid, CaseId, GameEvent, GameState } from "../../../packages/core/src/index.ts";
import { createLog, encSim, endTurnPlan, endTurnThroughEnemyTurn, enemyDef, enemyMaxHp, legalAction, legalActions, observe, step, toDiscard } from "../../../packages/core/src/index.ts";
import { encounterState, evaluate } from "../../../packages/sim/src/index.ts";
import { AFTER_FIVE, FIGHT_TURNS, SCRIPT } from "../content/act3/script.ts";
import { SCP_3125_FIGHTS, foeId } from "../content/act3/index.ts";
import { game } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import { KIND_KEYS, kindId } from "../mechanics/cage/cards.ts";
import { caseDataOf, thingDataOf } from "../mechanics/cage/data.ts";
import { fieldAhead } from "../mechanics/cage/field.ts";
import { inThere } from "../mechanics/cage/gate.ts";
import { landsNow } from "../mechanics/cage/lands.ts";
import { cageCardText } from "../mechanics/cage/words.ts";
import type { CageState, WholeGate } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";

const [FIRST, AGAIN] = SCP_3125_FIGHTS.map((c) => c.id) as [CaseId, CaseId];
const WHOLE = caseDataOf(game, AGAIN).gate as WholeGate;
const PART = foeId("scp_3125") as string;
const DECK = ["surprise", "surprise", "surprise", "surprise", "put_up_bars", "put_up_bars", "put_up_bars", "duck", "duck", "hello"];

function begin(kase: CaseId | string, extra: readonly string[] = [], relics: readonly string[] = [], hard = false): GameState {
  const deck = [...DECK, ...extra].map((k) => ({ card: kindId(k as "duck"), upgraded: false, tier: 0 }));
  const s = encounterState(game, { caseId: kase as CaseId, difficulty: hard ? "hard" : "regular", soured: false, deck, relics: relics.map((k) => trophyId(k as "clipboard")), flags: [], hp: 70 }, 1);
  s.run.act = 3;
  return s;
}
const sim = (s: GameState) => encSim({ game, state: s, log: createLog(false) });
const cage = (s: GameState): CageState => sim(s).enc.mech![CAGE] as unknown as CageState;
const board = (s: GameState): string[] => (s.screen.screen === "encounter" ? s.screen.enc.enemies.map((e) => e.enemy as string) : []);
const leaves = (xs: readonly unknown[]): GameEvent[] => xs.flatMap((x) => ("children" in (x as object) ? leaves((x as { children: unknown[] }).children) : [x as GameEvent]));
const mech = (events: readonly GameEvent[], ev: string) => events.flatMap((e) => (e.e === "mech" && e.by === CAGE && e.ev === ev ? [e] : []));

function act(s: GameState, key: string): { readonly state: GameState; readonly events: readonly GameEvent[] } {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal: ${legalActions(game, s).map((x) => x.key).join(", ")}`);
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(`${key} was refused`);
  return { state: r.state, events: leaves(r.events) };
}
/** The fight with these kinds in the cage at their nerve behind `bars`, and he stands through whatever hits him. */
function caged(s: GameState, kinds: readonly string[], bars = 999, block = 999): GameState {
  const c = structuredClone(s), es = sim(c), st = cage(c);
  for (const e of es.enc.enemies) if (kinds.includes(e.enemy as string)) (e.hp = 0), st.inCage.includes(e.uid) || st.inCage.push(e.uid);
  st.bars = bars;
  c.run.hp = c.run.maxHp;
  es.enc.player.block = block;
  return c;
}
const end = (s: GameState, kinds: readonly string[] = [], bars = 999) => act(caged(s, kinds, bars), "endTurn:press");
/** The Doorman shut in for good. */
const won = (extra: readonly string[] = []): GameState => end(end(begin("beast_a3_gate", extra), [foeId("gate_one")]).state, [foeId("gate_two")]).state;
/** The second fight with SCP-3125 at the script's turn `t`, every limb loose. */
function at(t: number, extra: readonly string[] = []): GameState {
  let s = begin(AGAIN, extra);
  for (let k = 2; k < t; k++) s = end(s).state;
  return s;
}
const firstPlay = (s: GameState): string => legalActions(game, s).find((x) => x.action.t === "play")!.key;

describe("the run's last fights", () => {
  it("ask him once the Doorman is shut in for good whether he goes on, and a win taken there is the run's", () => {
    const s = won();
    expect([s.screen.screen, observe(game, s).run.onward]).toEqual(["board", FIRST]);
    expect(legalActions(game, s).map((l) => l.key).sort()).toEqual(["mech:cage:enter", "mech:cage:leave"]);
    const over = act(s, "mech:cage:leave").state;
    expect([over.screen, over.run.onward, over.run.flags.includes(WHOLE.won as never)]).toEqual([{ screen: "over", result: "won" }, undefined, false]);
    const hurt = structuredClone(s);
    hurt.run.hp = 20;
    const { state } = act(hurt, "mech:cage:enter");
    expect([board(state), state.run.hp]).toEqual([[PART], s.run.maxHp]);
  });

  // 2026-12-25: nothing told how much Fright SCP-3125 takes or how hard it hits, and two readers took the win for it.
  it.each([false, true])("say before he goes in what stands there and how hard it hits (Hard: %s)", (hard) => {
    /** The nerve of each of these as it comes, and what a turn's hits come to, for one who only stands there. */
    const met = (kase: CaseId, who: string, turns: number): { readonly nerve: readonly number[]; readonly hits: readonly number[] } => {
      const nerve = new Map<number, number>(), hits: number[] = [];
      for (let s = begin(kase, [], [], hard), n = 0; n < turns; n++) {
        s = caged(s, [], 0, 0);
        s.run.hp = s.run.maxHp = 9999;
        for (const e of sim(s).enc.enemies) if ((e.enemy as string) === who) nerve.set(e.uid, e.maxHp);
        const r = act(s, "endTurn:press");
        hits.push(r.events.reduce((sum, e) => sum + (e.e === "hit" && e.target.unit === "player" ? e.amount : 0), 0));
        s = r.state;
      }
      return { nerve: [...nerve.values()], hits };
    };
    const one = met(FIRST, PART, 4), two = met(AGAIN, WHOLE.limb, 6);
    expect(inThere(game, { difficulty: hard ? "hard" : "regular" }).match(/\d+/g)!.map(Number)).toEqual([one.nerve[0], Math.max(...one.hits), two.nerve[0], two.nerve.at(-1), two.hits.find((n) => n > 0)]);
    expect(two.nerve).toHaveLength(FIGHT_TURNS.length);
  });

  // "two separate fights so your deck & properties are reset after each one"
  it("each begin as every fight does: the whole deck, a new hand, full health, nothing left over, and trophies at work again", () => {
    const fresh = (s: GameState): void => {
      const { enc } = sim(s), { piles } = enc;
      expect(s.run.hp).toBe(s.run.maxHp);
      expect([enc.turn, enc.player.block, piles.discard, piles.exhausted]).toEqual([1, 0, [], []]);
      expect([...piles.hand.map((h) => h.uid), ...piles.unseen].sort()).toEqual(Object.values(s.run.deck).map((c) => c.uid).sort());
      // Clipboard's two cards more at a fight's start.
      expect(piles.hand).toHaveLength(7);
      expect([cage(s).bars, cage(s).hype, cage(s).cells]).toEqual([0, 0, []]);
    };
    let s = begin(FIRST, ["unboxing"], ["clipboard"]);
    fresh(s);
    // One card used up, Hype and bars standing, and most of his health gone.
    const spoil = structuredClone(s), es = sim(spoil), used = es.enc.piles.hand.shift()!;
    es.enc.piles.exhausted.push(used.uid);
    cage(spoil).hype = 5;
    const shuts = caged(spoil, [PART]);
    shuts.run.hp = 20;
    const r = act(shuts, "endTurn:press");
    s = r.state;
    expect(board(s)).toEqual([WHOLE.portal]);
    expect(r.events.find((e) => e.e === "encounterEnded")).toMatchObject({ result: "victory", onward: AGAIN });
    fresh(s);
    // Shut in by a card in the middle of a turn, it leads on as well.
    const hundred = caged(begin(FIRST, Array.from({ length: 20 }, () => "hundred_days")), [PART], 0);
    const card = sim(hundred).enc.piles.hand.find((h) => hundred.run.deck[h.uid]!.card === kindId("hundred_days"))!;
    expect(board(act(hundred, `play:${card.uid}`).state)).toEqual([WHOLE.portal]);
  });
});

describe("SCP-3125's field", () => {
  // "raises their antimemetic effect to discard 2 every time you play"; "Draw a replacement for every forced discard."
  it("takes one card for each he plays, then two, which are replaced; and what it will do is known before the card is let go", () => {
    // A card played gives 2 Block in either: the one that is taken gives 2, or each of the two gives 1 (2026-12-25, as asked).
    for (const [kase, takes, anew, block] of [[FIRST, 1, false, 2], [AGAIN, 2, true, 1]] as const) {
      let s = begin(kase);
      for (let n = 0; n < 9 && sim(s).enc.piles.hand.length > 0; n++) {
        const hand = sim(s).enc.piles.hand.length, says = fieldAhead(sim(s))!;
        expect(says).toMatchObject({ takes, anew, block, next: Math.min(takes, hand - 1) });
        const r = act(s, firstPlay(s));
        const [taken, drawn] = [mech(r.events, "field").length, r.events.filter((e) => e.e === "cardMoved" && e.from === "unseen" && e.to === "hand").length];
        expect([taken, drawn], `${kase}, card ${n + 1}`).toEqual([says.next, anew ? says.next : 0]);
        const gave = r.events.flatMap((e, i) => (e.e === "block" && mech(r.events.slice(i - 1, i), "field").length > 0 ? [e.delta] : []));
        expect(gave).toEqual(Array.from({ length: says.next }, () => block));
        // What is taken is taken first.
        const order = r.events.flatMap((e) => (e.e !== "cardMoved" ? [] : e.from === "hand" && e.to === "discard" ? ["taken"] : e.from === "unseen" ? ["drawn"] : []));
        expect(order).toEqual([...order].sort().reverse());
        expect(sim(r.state).enc.piles.hand).toHaveLength(hand - 1 - (anew ? 0 : says.next));
        s = r.state;
      }
    }
  });

  // A reader, 2026-12-26: with New Plan alone in his hand it was said to cost no other card, and the field took the one New Plan drew.
  it("says of the last card in his hand what it costs him where that one brings him another, whichever card it is", () => {
    const apart: string[] = [];
    let drew = 0;
    for (const kase of [FIRST, AGAIN]) for (const k of KIND_KEYS) {
      const s = structuredClone(begin(kase, [k])), { piles } = sim(s).enc, uid = (Object.keys(s.run.deck).map(Number) as (keyof typeof s.run.deck)[]).at(-1)!;
      [piles.hand, piles.discard, piles.window] = [[{ uid, paired: false }], [], []];
      piles.unseen = (Object.keys(s.run.deck).map(Number) as (typeof uid)[]).filter((x) => x !== uid);
      const says = fieldAhead(sim(s))!, l = legalActions(game, s).find((x) => x.action.t === "play");
      if (l === undefined) continue;
      let r = act(s, l.key), took = mech(r.events, "field").length;
      while (r.state.screen.screen === "encounter" && sim(r.state).enc.pending !== null) (r = act(r.state, legalActions(game, r.state)[0]!.key)), (took += mech(r.events, "field").length);
      // One whose draw counts what isn't there brings nothing, and nothing is taken.
      if (says.next !== 0 || took > says.drawn) apart.push(`${kase}, ${k}: says ${says.next}, and ${says.drawn} where it brings one, and takes ${took}`);
      if (took > 0) drew++;
    }
    expect(apart).toEqual([]);
    expect(drew).toBeGreaterThan(5);
  });

  it("has its cards replaced from a pile shuffled anew where it is empty, and no card he lets go of for one of his own", () => {
    const s = structuredClone(begin(AGAIN)), es = sim(s);
    for (const uid of [...es.enc.piles.unseen]) toDiscard(es, uid);
    const r = act(s, firstPlay(s));
    expect(r.events.some((e) => e.e === "shuffled")).toBe(true);
    expect(mech(r.events, "replaced").map((e) => e.n)).toEqual([2]);
    // New Plan's own discard is his, and nothing comes for it: only the field's are replaced.
    const plan = structuredClone(begin(AGAIN, Array.from({ length: 20 }, () => "read_rules")));
    const card = sim(plan).enc.piles.hand.find((h) => plan.run.deck[h.uid]!.card === kindId("read_rules"))!;
    let t = act(plan, legalActions(game, plan).find((l) => l.key.startsWith(`play:${card.uid}`))!.key), events = [...t.events];
    while (sim(t.state).enc.pending !== null) (t = act(t.state, legalActions(game, t.state)[0]!.key)), events.push(...t.events);
    expect(mech(events, "replaced").reduce((n, e) => n + e.n, 0)).toBe(mech(events, "field").length);
  });
});

describe("Beast Mode", () => {
  // "Enemies that burst are stunned instead of enraging."
  it("stops whoever gets out of a burst for a turn and leaves them no angrier; END TURN's price knows it, and elsewhere they are", () => {
    const s = caged(at(4), [WHOLE.limb], 1, 0), uids = [...cage(s).inCage];
    expect(uids).toHaveLength(2);
    expect(endTurnPlan(game, s, "press")!.lost).toBe(0);
    const r = act(s, "endTurn:press");
    expect(mech(r.events, "stunned").map((e) => e.about?.foe)).toEqual(uids);
    expect(r.state.run.hp).toBe(s.run.hp);
    expect(cage(r.state).cornered).toEqual({});
    // The turn after, both of them and the one that came hit him again.
    const next = caged(r.state, [], 0, 0);
    next.run.hp = next.run.maxHp = 999;
    expect(999 - act(next, "endTurn:press").state.run.hp).toBe(endTurnPlan(game, next, "press")!.lost);
    expect(endTurnPlan(game, next, "press")!.lost).toBeGreaterThan(0);
    const first = end(begin(FIRST), [PART], 1);
    expect([mech(first.events, "stunned"), Object.values(cage(first.state).cornered)]).toEqual([[], [1]]);
  });
});

describe("SCP-3125's second fight", () => {
  // BRIEF 5.168, 5.69 to 5.72, 5.157 and 5.158.
  it("gives him one turn to prepare, then Ruth and the script: a limb at each of five turns, all that are loose hitting, a free turn, and the win", () => {
    let s = begin(AGAIN);
    expect(board(s)).toEqual([WHOLE.portal]);
    const scriptOf = (events: readonly GameEvent[]) => mech(events, "script").map((e) => e.told);
    const says = (t: number) => SCRIPT[t]!.map((l) => expect.stringContaining(l.text));
    let r = end(s);
    expect(scriptOf(r.events)).toEqual([...says(2), ...says(3)]);
    expect(r.events.findIndex((e) => e.e === "arrived" && e.def === WHOLE.terminal)).toBeLessThan(r.events.findIndex((e) => e.e === "mech" && e.ev === "script"));
    s = r.state;
    for (const t of FIGHT_TURNS) {
      expect(board(s).filter((e) => e === WHOLE.limb), `T${t}`).toHaveLength(t - 2);
      expect(board(s).includes(WHOLE.portal), `T${t}`).toBe(t < 7);
      const open = caged(s, [], 0, 0);
      open.run.maxHp = open.run.hp = 999;
      const lost = endTurnPlan(game, open, "press")!.lost, before = open.run.hp;
      r = act(open, "endTurn:press");
      expect([r.events.filter((e) => e.e === "hit" && e.target.unit === "player").length, before - r.state.run.hp], `T${t}`).toEqual([t - 2, lost]);
      expect(scriptOf(r.events), `T${t + 1}`).toEqual(says(t + 1));
      s = r.state;
    }
    expect(SCRIPT[6]!.slice(0, AFTER_FIVE.length)).toEqual(AFTER_FIVE);
    // The free turn: no field, no hit, and the run is won as it ends.
    expect([cage(s).gate!.stage, fieldAhead(sim(s)), endTurnPlan(game, caged(s, [], 0, 0), "press")!.lost]).toEqual(["script", null, 0]);
    const last = end(s);
    expect([last.state.screen, last.state.run.flags.includes(WHOLE.won as never), last.state.run.flags.includes(WHOLE.kept as never)]).toEqual([{ screen: "over", result: "won" }, true, false]);
  });

  // Regression (a player on Hard, 2026-12-28): the limb's page in the wiki had 95 to break with HARD marked on it, which is Regular's, and 165 stood in the fight.
  it.each([["regular", false], ["hard", true]] as const)("begins with a limb that takes as much Fright to break as its wiki page says, on %s", (difficulty, hard) => {
    const s = end(begin(AGAIN, [], [], hard)).state, limb = sim(s).enc.enemies.find((e) => (e.enemy as string) === WHOLE.limb)!;
    expect(enemyMaxHp(game, { difficulty }, enemyDef(game.content, limb.enemy))).toBe(limb.maxHp);
  });

  it("remembers a limb that was shut in, to the run's end", () => {
    let s = end(at(3), [WHOLE.limb]).state;
    expect(board(s).filter((e) => e === WHOLE.limb)).toHaveLength(1);
    while (s.screen.screen === "encounter") s = end(s).state;
    expect(s.run.flags).toEqual(expect.arrayContaining([WHOLE.won, WHOLE.kept]));
  });

  // Regression (the count of 2026-12-25): with nobody loose on the turn to prepare, a searching player held every bar, power and Hype for worthless there, and on the last turn that hurts it paid health to frighten limbs that would never hit again.
  it("are worth to a searching player what is still to come: bars for the limb that comes next, and nothing off a limb that has had its last hit", () => {
    const worth = (s: GameState, change: (c: GameState) => void): number => {
      const c = caged(s, [], 0);
      change(c);
      const es = sim(c);
      endTurnThroughEnemyTurn(es, "press");
      return evaluate(es);
    };
    const bars = (n: number) => worth(begin(AGAIN), (c) => void (cage(c).bars = n));
    expect(bars(20)).toBeGreaterThan(bars(0));
    const scared = (t: number) => worth(at(t), (c) => { for (const e of sim(c).enc.enemies) if ((e.enemy as string) === WHOLE.limb) e.hp = 10; }) - worth(at(t), () => {});
    expect([scared(6) > 1, Math.abs(scared(7)) < 1e-6]).toEqual([true, true]);
  });
});

// Regression (a player, 2026-12-28): Bump in the Night+ and Echo+ said 0 and frightened the limb by 8 and by 67, for the number was read on the gap in the wall.
it("a card for every loose thing says in SCP-3125's second fight what the limb gets of it", () => {
  const cards = ["bump", "hello", "air_horn"] as const, s = act(begin(AGAIN, cards), "endTurn:press").state;
  cage(s).noise = 6;
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const { enc } = s.screen, limb = enc.enemies.find((e) => thingDataOf(game, e.enemy)?.aside !== true)!;
  expect(limb).toBeDefined();
  for (const k of cards) {
    const uid = (Object.keys(s.run.deck) as unknown as CardUid[]).map((u) => Number(u) as CardUid).find((u) => s.run.deck[u]!.card === kindId(k))!;
    enc.piles = { ...enc.piles, hand: [{ uid, paired: false }], unseen: enc.piles.unseen.filter((u) => u !== uid), discard: enc.piles.discard.filter((u) => u !== uid) };
    const says = landsNow(sim(s), uid, null, false).it, after = act(s, `play:${uid}`).state;
    if (after.screen.screen !== "encounter") throw new Error(k);
    expect(says, k).toBeGreaterThan(0);
    expect(cageCardText(game, game.content.cards[kindId(k)]!, 0, s.run.relics, { run: s.run, fight: sim(s), inHand: uid, card: uid })!.match(/\d+/g)!.map(Number), k).toContain(says);
    expect(says, k).toBe(limb.hp - after.screen.enc.enemies.find((e) => e.uid === limb.uid)!.hp);
  }
});
