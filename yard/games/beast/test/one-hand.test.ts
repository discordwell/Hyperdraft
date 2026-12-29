// The rooms one hand long (mechanics/cage/one-hand.ts; KEPT.md: bugs 44 and 45, ruling 12): each sign pays what the page showed
// before the first card, walking on costs and pays nothing, and what his own cards wake hits him once.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, finishEncounter, legalAction, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { ONE_HAND } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { caseDataOf } from "../mechanics/cage/data.ts";
import { saysOf } from "../mechanics/cage/foes/index.ts";
import { PLAIN, asksText } from "../mechanics/cage/foes/words.ts";
import { oneHandOf } from "../mechanics/cage/one-hand.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import type { DareView } from "../mechanics/dare/index.ts";
import type { DareRun } from "../mechanics/types.ts";
import { CAGE, DARE } from "../mechanics/types.ts";
import { act, cageIn, endTurn, flat, putIn, read } from "./helpers/cage-fixture.ts";

const ROOMS = ONE_HAND.flat();
const BY_PUSH = (c: CaseId): boolean => typeof oneHandOf(game, c)!.rungs[0]!.at === "object";
/** The rooms that ask how many or which, he walks into with nothing in the cage yet. */
const EMPTY = ROOMS.filter((c) => oneHandOf(game, c)!.inside === undefined && !BY_PUSH(c));

const RUNS = new Map<number, GameState>();
/** The room as he walks in on the plan's first row, with a fight already won (so no run's first choice follows it). */
function enter(id: CaseId, n = 1): GameState {
  if (!RUNS.has(n)) RUNS.set(n, newRun(game, { seed: seed(n), difficulty: "hard" }));
  const state = cloneState(RUNS.get(n)!), map = state.run.map!, { act } = game.content.cases[id]!;
  map.at = map.stops.find((x) => x.row === 0)!.id;
  map.taken.push(map.at);
  state.run.closed.push(game.content.acts[0]!.coldOpens[0]);
  state.run.act = act;
  startEncounter({ game, state, log: createLog(false) }, { caseId: id, soured: false, street: { act, day: 1 } });
  return state;
}
const viewOf = (s: GameState): CageView => {
  const { screen } = observe(game, s);
  if (screen.view !== "encounter") throw new Error("the room is over");
  return screen.mech![CAGE] as unknown as CageView;
};
const roomOf = (s: GameState) => viewOf(s).oneHand!;
const end = (s: GameState): GameState => endTurn(s, "press", game).state;
/** What stands over each thing that will hit him, by its uid. */
const blows = (s: GameState): ReadonlyMap<number, number> => {
  const { screen } = observe(game, s);
  return new Map((screen.view === "encounter" ? screen.enemies : []).map((e) => [e.uid as number, (e.intent?.parts ?? []).reduce((n, p) => n + (p.part === "hit" ? p.perHit * p.hits : 0), 0)] as const).filter(([, n]) => n > 0));
};

/** What a run is given for the room won and closed with these of its things shut in, front first: money, and each choice by kind. */
function given(id: CaseId, at: readonly number[]): readonly string[] {
  const s = enter(id), es = encSim({ game, state: s, log: createLog(false) }), { gold } = s.run, kinds = at.map((i) => es.enc.enemies[i]!.enemy as string);
  if (kinds.length > 0) cageIn(s, game).cells = [{ heads: kinds.length, kinds, classes: kinds.map(() => "safe" as const), row: 1, hundred: false }];
  es.enc.outcome = "victory";
  finishEncounter(es);
  const { screen } = s, rewards = screen.screen === "reward" ? screen : screen.screen === "study" ? screen.then : undefined;
  const work = (does: string | undefined): string => (does === "remove" ? "off" : "page");
  return [
    ...(s.run.gold === gold ? [] : [`money ${s.run.gold - gold}`]),
    ...(screen.screen === "study" ? [work(screen.does)] : []),
    ...[...(rewards?.queue ?? []), ...(rewards?.later ?? [])].map((c) => (c.choice === "eliteRelic" ? `trophy ${("options" in c ? c.options : []).join(" ")}` : c.choice === "relicOf" ? `trophy ${c.relics.join(" ")}` : c.choice === "deck" ? work(c.does) : c.choice)),
  ].sort();
}

describe("a room one hand long", () => {
  it("costs nothing and pays nothing to walk on from, and the run goes on", () => {
    for (const id of ROOMS) {
      const s = enter(id), after = end(s), { screen } = after;
      expect([after.run.hp, after.run.gold, Object.keys(after.run.deck)], id).toEqual([s.run.hp, s.run.gold, Object.keys(s.run.deck)]);
      expect(["reward", "study", "over", id], id).not.toContain(screen.screen === "encounter" ? screen.enc.caseId : screen.screen);
    }
  });

  it("shows each sign's pay before the first card, and pays just that for what it asks", () => {
    for (const id of ROOMS.filter((c) => !BY_PUSH(c))) {
      const { rungs } = roomOf(enter(id));
      for (const [i, sign] of rungs.entries()) {
        // A copy is of the last card he played, and here he plays none (the example `one-hand-copy`).
        if (sign.pays === "copy") continue;
        const said = rungs.slice(sign.heads === undefined ? i : 0, i + 1);
        expect(given(id, sign.heads === undefined ? [i] : Array.from({ length: sign.heads }, (_, k) => k)), id).toEqual(said.map((r) => (r.pays === "money" ? `money ${r.n}` : r.pays === "trophy" ? `trophy ${r.trophies!.map((t) => t.relic).join(" ")}` : r.pays)).sort());
      }
    }
  });

  // 2026-12-22: a fresh player's hand could light no floor of the lift at all.
  it("has the first sign of Act 1's lift in reach of nearly every hand of the deck a run begins with", () => {
    /** Whether some way to play this hand has the first sign met behind a door that holds. */
    const reached = (from: GameState): boolean => {
      const seen = new Set<string>(), todo = [from];
      for (let s = todo.pop(); s !== undefined; s = todo.pop()) {
        const { door, bars, push, things, oneHand } = viewOf(s);
        if (oneHand!.rungs[0]!.now === "held" && door.press !== "burst") return true;
        const at = JSON.stringify([bars, push, things.map((t) => t.fright), read(s, game).enc.piles.hand]);
        if (seen.has(at)) continue;
        seen.add(at);
        for (const { action } of legalActions(game, s)) {
          const r = action.t === "play" || action.t === "chooseCard" ? step(game, s, action, { events: false }) : null;
          if (r?.ok === true && r.state.screen.screen === "encounter") todo.push(r.state);
        }
      }
      return false;
    };
    const lifts = ROOMS.filter((c) => BY_PUSH(c) && game.content.cases[c]!.act === 1), hands = lifts.flatMap((c) => Array.from({ length: 10 }, (_, i) => enter(c, i + 1)));
    expect(hands.length).toBeGreaterThan(0);
    expect(hands.filter(reached).length / hands.length).toBeGreaterThan(0.8);
  });

  // 2026-12-22: 62 rooms cost 4 health in all, for nothing he failed at ever hit him.
  it("has only what his card frightened hit him, once and for the figure over it", () => {
    for (const id of EMPTY) {
      const nth = viewOf(enter(id)).things.length - 1;
      expect(blows(enter(id)).size, id).toBe(0);
      let hit = false;
      for (let n = 1; n < 20 && !hit; n++) {
        const s = enter(id, n), { uid } = viewOf(s).things[nth]!;
        for (const l of observe(game, s).legal) {
          const r = l.action.t === "play" && l.key.endsWith(`:e${uid}`) ? step(game, s, l.action) : null, then = r?.ok === true ? r.state : null;
          if (hit || then?.screen.screen !== "encounter" || then.screen.enc.pending !== null || roomOf(then).asleep.includes(uid)) continue;
          const over = blows(then);
          expect([[...over.keys()], roomOf(then).asleep.length], id).toEqual([[uid], nth]);
          expect(then.run.hp - end(then).run.hp, id).toBe(Math.max(0, over.get(uid)! - then.screen.enc.player.block));
          hit = true;
        }
      }
      expect(hit, id).toBe(true);
    }
  });

  it("is one blow however many he wakes, the hardest of those left out", () => {
    for (const id of EMPTY) {
      const s = enter(id), uids = viewOf(s).things.map((t) => t.uid), woken = (...who: number[]): GameState => {
        const one = cloneState(s);
        cageIn(one, game).oneHand!.woken.push(...(who as typeof uids));
        return one;
      };
      const most = Math.max(...uids.map((uid) => [...blows(woken(uid)).values()][0] ?? 0)), all = woken(...uids);
      expect([[...blows(all).values()], s.run.hp - end(all).run.hp], id).toEqual([[most], most]);
    }
  });

  it("says under each thing left out what shutting it in would win him, and what its door would cost", () => {
    const costs = new Set<boolean>();
    for (const id of EMPTY) {
      let s = enter(id);
      for (let inside = 0; inside < 3 && roomOf(s).more.length > 0; inside++) {
        const { more, rungs } = roomOf(s);
        const shut = more.map(({ uid, wins, doors }) => {
          const with1 = cloneState(s);
          cageIn(with1, game).inCage.push(uid);
          const { door, oneHand } = viewOf(with1);
          expect(oneHand!.rungs.flatMap((r, i) => (r.now !== undefined && rungs[i]!.now === undefined ? [i] : [])), id).toEqual(wins);
          expect(door.press === "shut" ? 0 : door.hold, id).toBe(doors[0]!.costs);
          costs.add(doors[0]!.costs === 0);
          return with1;
        });
        s = shut[0]!;
      }
    }
    expect(costs.size).toBe(2);
  });

  // 2026-12-25: its price was said to land "at the start of next turn", and this room has none.
  it("has a dare lost in it owed at the next fight, and says so, however the turn ends", () => {
    let lost = 0;
    for (const id of ROOMS)
      for (const k of ["last_to_leave", "bet_i_can", "winner_takes", "bet_cant"] as const)
        for (const [inside, bars] of [[0, 0], [1, 99], [1, 0]] as const) {
          let s = enter(id);
          const es = read(s, game), { uid } = es.enc.piles.hand[0]!;
          Object.assign(s.run.deck[uid]!, { card: kindId(k) });
          for (const e of es.enc.enemies.slice(0, inside)) putIn(es, cageIn(s, game), e.uid);
          cageIn(s, game).bars = bars;
          const play = legalAction(game, s, `play:${uid}`);
          if (play === null) continue;
          s = act(s, play.key, game).state;
          const { screen } = observe(game, s), dare = (screen.view === "encounter" ? screen.mech![DARE] : null) as unknown as DareView;
          for (const { key } of legalActions(game, s).filter((l) => l.action.t === "endTurn")) {
            const { state, events } = act(s, key, game), [ended] = flat(events).flatMap((e) => (e.e === "mech" && e.by === DARE ? [e.ev] : [])), { owed } = state.run.mech![DARE] as unknown as DareRun;
            expect([dare.lands, ended, owed], `${id}, ${k}, ${inside} in on ${bars} bars, ${key}`).toEqual(["room", ...(ended === "won" ? ["won", []] : ["owed", [dare.open[0]!.forfeit]])]);
            lost += owed.length;
          }
        }
    expect(lost).toBeGreaterThan(20);
  });

  // 2026-12-22: SCP-1507 pushes harder for each card played, and its sign gave the door as before the first of the cards it takes.
  it("gives a thing's door by the cards he has played by then, where they make it push harder", () => {
    let harder = 0;
    for (const id of EMPTY) {
      const s = enter(id), { legal } = observe(game, s);
      for (const { uid, doors } of roomOf(s).more) {
        const grows = viewOf(s).things.find((t) => t.uid === uid)!.foe?.ask === "rats";
        expect(doors.length, id).toBe(grows ? read(s, game).enc.piles.hand.length + 1 : 1);
        if (!grows) continue;
        const next = legal.flatMap((l) => {
          const r = l.action.t === "play" ? step(game, s, l.action) : null;
          return r?.ok === true && r.state.screen.screen === "encounter" && r.state.screen.enc.pending === null ? roomOf(r.state).more.filter((x) => x.uid === uid).map((x) => x.doors[0]!.push) : [];
        });
        expect([doors[1]!.push > doors[0]!.push, [...new Set(next)]], id).toEqual([true, [doors[1]!.push]]);
        harder++;
      }
    }
    expect(harder).toBeGreaterThan(0);
  });

  it("says first of each thing that asks nothing in here, though it does elsewhere, that only its two numbers count", () => {
    let still = 0;
    for (const id of ROOMS) {
      const { things } = viewOf(enter(id));
      for (const [i, { enemy }] of game.content.cases[id]!.enemies.entries()) {
        const [line] = asksText(things[i]!), plain = saysOf(enemy, true) !== null && caseDataOf(game, id).plain?.includes(enemy) === true;
        expect(line === PLAIN, `${id} ${enemy}`).toBe(plain);
        still += plain ? 1 : 0;
      }
    }
    expect(still).toBeGreaterThan(0);
  });
});
