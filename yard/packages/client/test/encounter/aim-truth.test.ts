// The aim preview's tag tells what the killing blow does (ui-v2 D13; rules 39,
// 180 to 182): drawn on a play that fells the last one standing, it must be
// what that play's real step does, the case closing first, else who comes in.
//
// Regression (screen look 2, 2026-12-04, defect 1): the tag read the
// observation's `ifCleared`, which read only the waves. On the Ledger Cage's
// turn 5 the Ragman stood alone at 14 HP with three keys held for Out the rag
// chute; Double Cross held on him showed the door, two Ragpicker faces and 2,
// and the blow filled Defeat the Ragman, the keys filled the chute and the case
// closed. Big Sal alone with the ledger read showed "1 Goon and 1 Mugger come
// in again", and the kill closed the case. The old tests read the tag's look,
// place and colour (staging.test, stage-v2.spec), never what the blow does;
// random play never holds symbols or leaves a boss alone with its Defeat the
// last step. So this test plays from the reference starts, stands each enemy
// alone at 1 HP at every turn (with Throw Him Out in hand too, whose fill
// after its kill can close a case a wave has just come into), and compares
// every tag with the real step of its play.

import { describe, expect, it } from "vitest";
import type { EncounterView, EnemyUid, Game, GameEvent, GameState, IfClearedView, LogEntry } from "@yard/core";
import { cardId, cardUid, legalActions, observe, parseSpendPayload, step } from "@yard/core";
import { BIG_SAL, RAGMAN } from "@yard/content-noir";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { clearTags } from "../../src/encounter/targeting.ts";
import type { ReferenceId } from "../../src/shared/hooks/reference.ts";
import { referenceGame, referenceState } from "../../src/shared/hooks/reference.ts";
import { salSpendGame } from "./sal-game.ts";

/**
 * The look's game of the boss (notes/screen-look-2-tools/keys-b.json), to the turn the tag was read, but for its last
 * spend. Ruling 16 (2026-12-04) holds symbols only while the open beat has only a Defeat left, so the look's own line
 * held two keys for the chute; spending Index Cards too on turn 4 holds the chute's three (found by playing every
 * play, spend or keep of the look's other two cards over its four turns: the first line that holds three).
 */
const LOOK_BOSS = ["play:1", "play:2:e2", "play:3:e2", "endTurn:4,5", "play:3:e3", "play:2:e2", "play:4", "endTurn:5", "play:3:e2", "play:2:e2", "play:4", "endTurn:5", "play:2:e2", "play:3:e2", "endTurn:4,5"];

const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/** What a play did, read from its real events by hand: the case closing first, else who came in, else nothing. */
function didOf(events: readonly GameEvent[]): string {
  const end = events.find((e) => e.e === "encounterEnded");
  if (end !== undefined && end.e === "encounterEnded" && end.result === "victory") return end.way === "passed" ? "passed" : "cracked";
  const came = new Map<string, number>();
  for (const e of events) if (e.e === "arrived") came.set(e.def, (came.get(e.def) ?? 0) + 1);
  if (came.size === 0) return "nothing";
  const again = events.some((e) => e.e === "waveIn" && e.why === "again");
  return `${again ? "again" : "next"} ${[...came].map(([k, n]) => `${n} ${k}`).join(", ")}`;
}

function promiseOf(c: IfClearedView | undefined): string {
  if (c === undefined) return "no tag";
  if (c.then === "passed" || c.then === "cracked") return c.then;
  return `${c.then} ${c.comes.map((a) => `${a.count} ${a.enemy}`).join(", ")}`;
}

const sessionOf = (game: Game, s: GameState): Session => new Session(game, s, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });

type Tally = { tagged: number; untagged: number; by: Map<string, number>; bad: string[] };

/** Every aimed play in `s`: the tag the screen draws on its target, with that card aimed, against what its real step does. */
function check(game: Game, s: GameState, at: string, t: Tally): void {
  const session = sessionOf(game, s);
  const o = session.obs();
  if (o.screen.view !== "encounter") return;
  const v = o.screen as EncounterView;
  for (const card of new Set(o.legal.flatMap((l) => (l.action.t === "play" ? [l.action.card] : [])))) {
    // The screen draws the tags of the one card aimed or dragged (EncounterScreen's shownOptions).
    const options = o.legal.flatMap((l) => (l.action.t === "play" && l.action.card === card && l.action.target !== null ? [{ key: l.key, target: l.action.target }] : []));
    const tags = clearTags(session, options, v.enemies);
    for (const opt of options) {
      const real = step(game, s, o.legal.find((l) => l.key === opt.key)!.action);
      if (!real.ok) continue;
      const events = flat(real.events);
      const felled = v.enemies.every((e) => events.some((x) => x.e === "defeated" && x.enemy === e.uid));
      const tag = tags.get(opt.target);
      if (!felled) {
        if (tag !== undefined) t.bad.push(`${at} ${opt.key}: a tag "${promiseOf(tag)}" on a blow that leaves someone up`);
        continue;
      }
      if (tag === undefined) {
        // A play whose preview stops at a reveal before its kill (a draw first) shows no tag: no promise made.
        t.untagged++;
        if (session.previewPlay(opt.key)?.cut === null) t.bad.push(`${at} ${opt.key}: fells the last one with no tag`);
        continue;
      }
      t.tagged++;
      const did = didOf(events);
      t.by.set(did.split(" ")[0]!, (t.by.get(did.split(" ")[0]!) ?? 0) + 1);
      if (did !== promiseOf(tag)) t.bad.push(`${at} ${opt.key}: the tag says "${promiseOf(tag)}", the blow did "${did}"`);
    }
  }
}

/** `s` with only `uid` standing, at 1 HP and no Block. */
function alone(s: GameState, uid: EnemyUid): GameState {
  const c = structuredClone(s);
  if (c.screen.screen !== "encounter") return c;
  c.screen.enc.enemies = c.screen.enc.enemies.filter((e) => e.uid === uid);
  c.screen.enc.enemies[0]!.hp = 1;
  c.screen.enc.enemies[0]!.block = 0;
  return c;
}

/** `s` with a Throw Him Out (12 damage; if that defeats, Fill 1) in hand and the energy to play it. */
function withThrow(s: GameState): GameState {
  const c = structuredClone(s);
  if (c.screen.screen !== "encounter") return c;
  const uid = cardUid(c.run.nextCardUid);
  c.run.nextCardUid += 1;
  c.run.deck[uid] = { ...Object.values(c.run.deck)[0]!, uid, card: cardId("throw_him_out"), upgraded: false };
  c.screen.enc.piles.hand.push({ uid, paired: false });
  c.screen.enc.player.energy = Math.max(2, c.screen.enc.player.energy);
  return c;
}

/** The state after the look's keys from a reference start. */
function replay(id: ReferenceId, keys: readonly string[]): { game: Game; state: GameState } {
  const game = referenceGame(id);
  let state = referenceState(id);
  for (const k of keys) {
    const l = observe(game, state).legal.find((x) => x.key === k)!;
    const r = step(game, state, l.action, { events: false });
    if (!r.ok) throw new Error(`rejected ${k}`);
    state = r.state;
  }
  return { game, state };
}

const fresh = (): Tally => ({ tagged: 0, untagged: 0, by: new Map(), bad: [] });

describe("the aim tag is what the killing blow does", () => {
  it("the Ledger Cage, turn 5: the Ragman alone, the chute's held; Double Cross's tag says the case is cracked, and it is", () => {
    const { game, state: played } = replay("v2-boss", LOOK_BOSS);
    const v = observe(game, played).screen as EncounterView;
    expect(v.enemies.map((e) => e.enemy)).toEqual([RAGMAN]);
    // The chute asks 2 since tune-fights (2026-12-06; it asked 3), and two are held for it.
    expect(v.held.symbols).toEqual(["boot", "key"]);
    // The look's line left him at 14; since tune-fights (2026-12-06) gave him 150 HP it leaves him at 24, so he is put
    // back at 14, where Double Cross fells him, the moment the tag was read.
    const state = structuredClone(played);
    if (state.screen.screen !== "encounter") throw new Error("not an encounter");
    state.screen.enc.enemies[0]!.hp = 14;
    const t = fresh();
    check(game, state, "look 2 boss turn 5", t);
    expect(t.bad).toEqual([]);
    expect(t.by.get("cracked")).toBeGreaterThan(0);
  });

  it("Big Sal alone with the ledger read: the tag says the case is cracked, not that the Goon and the Mugger come in again", () => {
    // The first state of a game of the office where the ledger is read and Sal still stands (sal-game.ts finds it).
    const { game, states } = salSpendGame();
    const read = states.find((x) => {
      const v = observe(game, x).screen;
      return v.view === "encounter" && v.enemies.some((e) => e.enemy === BIG_SAL) && v.beats.some((b) => b.steps.some((st) => st.key === "the_ledger" && st.filled));
    });
    expect(read).toBeDefined();
    const s = structuredClone(read!);
    if (s.screen.screen !== "encounter") throw new Error("not an encounter");
    s.screen.enc.enemies = s.screen.enc.enemies.filter((e) => e.enemy === BIG_SAL);
    s.screen.enc.enemies[0]!.hp = 5;
    const t = fresh();
    check(game, s, "look 2 Sal alone", t);
    expect(t.bad).toEqual([]);
    expect(t.by.get("cracked")).toBeGreaterThan(0);
  });

  it("from every reference start, each enemy alone at 1 HP at every turn of seeded play, Throw Him Out in hand or not: every tag is what its blow does", () => {
    const t = fresh();
    const ids: ReferenceId[] = ["v2-first-turn", "v2-tell", "v2-tell-after", "v2-elite", "v2-boss", "v2-cellar", "v2-cellar-open", "v2-sal", "v2-crowd5"];
    let seed = 7;
    const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (const id of ids) {
      for (let run = 0; run < 3; run++) {
        const game = referenceGame(id);
        let s = referenceState(id);
        for (let n = 0; n < 40 && s.screen.screen === "encounter"; n++) {
          const enc = s.screen.enc;
          if (enc.phase === "player" && enc.pending === null && enc.outcome === null && n % 2 === 0)
            for (const e of enc.enemies) {
              check(game, alone(s, e.uid), `${id} run ${run} turn ${enc.turn} alone ${e.enemy}`, t);
              check(game, withThrow(alone(s, e.uid)), `${id} run ${run} turn ${enc.turn} alone ${e.enemy}, Throw Him Out`, t);
            }
          const legal = legalActions(game, s);
          const ends = legal.filter((l) => l.action.t === "endTurn");
          const most = Math.max(0, ...ends.map((l) => (l.action.t === "endTurn" ? parseSpendPayload(l.action.payload)!.spend.length : 0)));
          // Spend as much as it can, so symbols are held while only a Defeat is open.
          const big = ends.filter((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === most);
          const plays = legal.filter((l) => l.action.t === "play");
          const pick = plays.length > 0 && rnd() < 0.6 ? plays[Math.floor(rnd() * plays.length)]! : (big[Math.floor(rnd() * big.length)] ?? legal[0]!);
          const r = step(game, s, pick.action, { events: false });
          if (!r.ok) throw new Error("rejected");
          s = r.state;
        }
      }
    }
    expect(t.bad.slice(0, 10)).toEqual([]);
    expect(t.tagged).toBeGreaterThan(100);
    for (const kind of ["next", "again", "passed", "cracked"]) expect(t.by.get(kind) ?? 0, kind).toBeGreaterThan(0);
  }, 300_000);
});
