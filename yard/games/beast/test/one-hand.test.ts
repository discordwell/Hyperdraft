// The rooms one hand long (mechanics/cage/one-hand.ts; 2026-12-22): each sign pays what the page showed before the first
// card, walking on costs nothing and pays nothing, and the hand is the whole room, whatever became of the cage.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, finishEncounter, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { CASES, ONE_HAND } from "../content/fights.ts";
import { caseDataOf } from "../mechanics/cage/data.ts";
import { saysOf } from "../mechanics/cage/foes/index.ts";
import { PLAIN, asksText } from "../mechanics/cage/foes/words.ts";
import { oneHandOf } from "../mechanics/cage/one-hand.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";

const ROOMS = ONE_HAND.flat();
const BY_PUSH = (c: CaseId): boolean => typeof oneHandOf(game, c)!.rungs[0]!.at === "object";
/** The rooms that ask how many or which, he walks into with nothing in the cage yet; the others are one-more.test.ts's and lift.test.ts's. */
const EMPTY = ROOMS.filter((c) => oneHandOf(game, c)!.inside === undefined && !BY_PUSH(c));

/** The room as he walks in on the plan's first row, with a fight already won (so no run's first choice follows it). */
function enter(id: CaseId, n = 1): GameState {
  const state = cloneState(newRun(game, { seed: seed(n), difficulty: "hard" }));
  const map = state.run.map!;
  const first = map.stops.find((x) => x.row === 0)!;
  map.at = first.id;
  map.taken.push(first.id);
  state.run.closed.push(CASES[0]!.id);
  state.run.act = game.content.cases[id]!.act;
  startEncounter({ game, state, log: createLog(false) }, { caseId: id, soured: false, street: { act: state.run.act, day: 1 } });
  return state;
}
const cageOf = (s: GameState): CageView => {
  const o = observe(game, s);
  if (o.screen.view !== "encounter") throw new Error("the room is over");
  return o.screen.mech![CAGE] as unknown as CageView;
};
const stateOf = (s: GameState): CageState => encSim({ game, state: s, log: createLog(false) }).enc.mech![CAGE] as unknown as CageState;
/** The room won and closed with these of its things shut in, front first. */
function shutIn(s: GameState, at: readonly number[]): GameState {
  const es = encSim({ game, state: s, log: createLog(false) });
  const kinds = at.map((i) => es.enc.enemies[i]!.enemy as string);
  if (kinds.length > 0) stateOf(s).cells = [{ heads: kinds.length, kinds, classes: kinds.map(() => "safe" as const), row: 1, hundred: false }];
  es.enc.outcome = "victory";
  finishEncounter(es);
  return s;
}
/** What the run then has: its prize money more, and each choice it is given, by kind. */
function given(before: number, s: GameState): readonly string[] {
  const { screen } = s;
  const rewards = screen.screen === "reward" ? screen : screen.screen === "study" ? screen.then : undefined;
  const gold = s.run.gold - before;
  const work = (does: string | undefined): string => (does === "remove" ? "off" : "page");
  return [
    ...(gold === 0 ? [] : [`money ${gold}`]),
    ...(screen.screen === "study" ? [work(screen.does)] : []),
    ...[...(rewards?.queue ?? []), ...(rewards?.later ?? [])].map((c) => (c.choice === "eliteRelic" ? `trophy ${("options" in c ? c.options : []).join(" ")}` : c.choice === "relicOf" ? `trophy ${c.relics.join(" ")}` : c.choice === "deck" ? work(c.does) : c.choice)),
  ];
}
const end = (s: GameState): GameState => {
  const r = step(game, s, { t: "endTurn", payload: "press" });
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
};

describe("a room one hand long", () => {
  it("is in every act, of two kinds at the least, once an act each, and each asks how many or which of its own things", () => {
    const acts = ONE_HAND.map((cases) => cases.map((c) => game.content.cases[c]!.act));
    expect(acts).toEqual(acts.map((of) => [...new Set(of)].sort()));
    for (const act of [1, 2, 3] as const) expect(acts.filter((of) => of.includes(act)).length, `Act ${act}`).toBeGreaterThanOrEqual(2);
    for (const c of EMPTY) {
      const things = game.content.cases[c]!.enemies.map((e) => e.enemy as string);
      const asks = oneHandOf(game, c)!.rungs.map((r) => r.at);
      expect(asks).toEqual(typeof asks[0] === "number" ? things.map((_, i) => i + 1) : things);
    }
  });

  it("shows the bad dream one of them is having as Fright on it already, and it sleeps on", () => {
    const rooms = ROOMS.filter((c) => (oneHandOf(game, c)!.dreams ?? 0) > 0);
    expect(rooms).not.toEqual([]);
    for (const id of rooms) {
      const { dreams, inside = 0 } = oneHandOf(game, id)!;
      const { things, oneHand } = cageOf(enter(id));
      const out = things.slice(inside);
      expect(out.map((t) => t.fright), id).toEqual(out.map((_, i) => (i === 0 ? dreams : 0)));
      expect(oneHand!.asleep, id).toEqual(out.map((t) => t.uid));
    }
  });

  it.each(ROOMS)("%s: walking on costs nothing and pays nothing, and the run goes on", (id) => {
    const s = enter(id);
    const [hp, gold, deck] = [s.run.hp, s.run.gold, Object.keys(s.run.deck)];
    const after = end(s);
    expect([after.run.hp, after.run.gold, Object.keys(after.run.deck)]).toEqual([hp, gold, deck]);
    // Straight on to the plan, or to the next room where the plan goes on by itself.
    const { screen } = after;
    expect(screen.screen === "encounter" ? screen.enc.caseId : screen.screen).not.toBe(id);
    expect(["reward", "study", "over"]).not.toContain(screen.screen);
  });

  it.each(ROOMS.filter((c) => !BY_PUSH(c)))("%s: shows each sign's pay before the first card, and pays just that for what it asks", (id) => {
    for (const [i, sign] of cageOf(enter(id)).oneHand!.rungs.entries()) {
      // A copy is of the last card he played, and here he plays none (copy-room.test.ts).
      if (sign.pays === "copy") continue;
      const s = enter(id);
      const gold = s.run.gold;
      const got = given(gold, shutIn(s, sign.heads === undefined ? [i] : Array.from({ length: sign.heads }, (_, k) => k)));
      const said = cageOf(enter(id)).oneHand!.rungs.slice(sign.heads === undefined ? i : 0, i + 1);
      const want = said.map((r) => (r.pays === "money" ? `money ${r.n}` : r.pays === "trophy" ? `trophy ${r.trophies!.map((t) => t.relic).join(" ")}` : r.pays));
      expect([...got].sort()).toEqual([...want].sort());
    }
  });

  // Regression (the players' count, 2026-12-22): 62 rooms cost 4 health in all, for nothing he failed at ever hit him.
  describe("what a card of his wakes", () => {
    type Seen = { readonly cage: CageView; readonly hits: ReadonlyMap<number, number> };
    /** The page before he ends the turn: the cage, and what stands over each thing. */
    const seenIn = (s: GameState): Seen => {
      const o = observe(game, s);
      if (o.screen.view !== "encounter") throw new Error("the room is over");
      const hits = o.screen.enemies.map((e) => [e.uid as number, (e.intent?.parts ?? []).reduce((n, p) => n + (p.part === "hit" ? p.perHit * p.hits : 0), 0)] as const);
      return { cage: cageOf(s), hits: new Map(hits.filter(([, n]) => n > 0)) };
    };
    /** The room after one card aimed at its nth thing, whose own Fright lands on it. */
    const touch = (id: CaseId, nth: number): { readonly s: GameState; readonly uid: number } => {
      for (let seed = 1; seed < 20; seed++) {
        const s = enter(id, seed);
        const uid = seenIn(s).cage.things[nth]!.uid;
        for (const l of observe(game, s).legal) {
          if (l.action.t !== "play" || !(l.key as string).endsWith(`:e${uid}`)) continue;
          const r = step(game, s, l.action);
          if (r.ok && r.state.screen.screen === "encounter" && r.state.screen.enc.pending === null && !cageOf(r.state).oneHand!.asleep.includes(uid)) return { s: r.state, uid };
        }
      }
      throw new Error(`no hand frightens thing ${nth} of ${id}`);
    };

    it.each(EMPTY)("%s: stands awake with its blow over it, and left out it hits him once for the figure shown, while its noise wakes nobody", (id) => {
      const nth = seenIn(enter(id)).cage.things.length - 1;
      expect(seenIn(enter(id)).hits.size).toBe(0);
      const { s, uid } = touch(id, nth);
      const { cage, hits } = seenIn(s);
      expect([[...hits.keys()], cage.oneHand!.asleep.length]).toEqual([[uid], nth]);
      const { player } = s.screen.screen === "encounter" ? s.screen.enc : { player: { block: 0 } };
      expect(s.run.hp - end(s).run.hp).toBe(Math.max(0, hits.get(uid)! - player.block));
    });

    it.each(EMPTY)("%s: shut in, it hits nobody", (id) => {
      const { s, uid } = touch(id, 0);
      const cage = stateOf(s);
      if (!cage.inCage.includes(uid)) cage.inCage.push(uid);
      cage.bars = 99;
      const after = end(s);
      expect([after.run.hp, after.run.gold > s.run.gold || after.screen.screen !== "encounter"]).toEqual([s.run.hp, true]);
    });

    it("is one blow however many he wakes, the hardest of those left out", () => {
      for (const id of EMPTY) {
        const s = enter(id);
        const uids = cageOf(s).things.map((t) => t.uid);
        const alone = uids.map((uid) => {
          const one = cloneState(s);
          stateOf(one).oneHand!.woken.push(uid);
          return [...seenIn(one).hits.values()][0] ?? 0;
        });
        stateOf(s).oneHand!.woken.push(...uids);
        const { cage, hits } = seenIn(s);
        expect([[...hits.values()], cage.oneHand!.asleep, cage.oneHand!.behind.length]).toEqual([[Math.max(...alone)], [], uids.length - 1]);
        expect(s.run.hp - end(s).run.hp, id).toBe(Math.max(...alone));
      }
    });
  });

  // The page offers one more under each thing left out (client/one-hand.tsx `Mores`): what it says has to be what comes.
  it.each(EMPTY)("%s: says under each thing left out what shutting it in would win him, and what its door would cost", (id) => {
    const costs = new Set<string>();
    for (let seed = 1; seed <= 4; seed++) {
      let s = enter(id, seed);
      for (const inside of [0, 1, 2]) {
        const room = cageOf(s).oneHand!;
        for (const { uid, wins, doors } of room.more) {
          const said = doors[0]!.costs;
          const shut = cloneState(s);
          stateOf(shut).inCage.push(uid);
          const { door, oneHand } = cageOf(shut);
          expect(oneHand!.rungs.flatMap((r, i) => (r.now !== undefined && room.rungs[i]!.now === undefined ? [i] : []))).toEqual(wins);
          expect(door.press === "shut" ? 0 : door.hold).toBe(said);
          costs.add(said === 0 ? "nothing" : "health");
        }
        const [next] = room.more;
        if (next === undefined || inside === 2) break;
        s = cloneState(s);
        stateOf(s).inCage.push(next.uid);
      }
    }
    expect([...costs].sort()).toEqual(["health", "nothing"]);
  });

  // Regression (a player, 2026-12-22, in Lost Property): the Rat Swarm pushes 2 harder for each card played, and its sign
  // gave the door as it would shut before the first of the cards it takes to frighten it.
  it("gives a thing's door by the cards he has played by then, where they make it push harder", () => {
    const id = EMPTY.find((c) => game.content.cases[c]!.enemies.some((e) => (e.enemy as string).endsWith("rats")))!;
    const ratsIn = (s: GameState) => cageOf(s).oneHand!.more.find((x) => cageOf(s).things.find((t) => t.uid === x.uid)!.name === "Rat Swarm");
    const s = enter(id);
    const { doors } = ratsIn(s)!;
    expect(doors).toHaveLength(encSim({ game, state: s, log: createLog(false) }).enc.piles.hand.length + 1);
    expect(doors.map((d) => d.push - doors[0]!.push)).toEqual(doors.map((_, n) => 2 * n));
    expect([doors[0]!.costs, doors.at(-1)!.costs === 0]).toEqual([0, false]);
    // One card on, its door is the second of those, but for what the card itself does.
    const pushed = observe(game, s).legal.flatMap((l) => {
      const r = l.action.t === "play" ? step(game, s, l.action) : null;
      const then = r?.ok === true && r.state.screen.screen === "encounter" && r.state.screen.enc.pending === null ? ratsIn(r.state) : undefined;
      return then === undefined ? [] : [then.doors[0]!.push];
    });
    expect(new Set(pushed)).toEqual(new Set([doors[1]!.push]));
    // Where no card makes anything push harder there is one door.
    for (const c of EMPTY) for (const x of cageOf(enter(c)).oneHand!.more) expect(x.doors.length === 1, c).toBe(cageOf(enter(c)).things.find((t) => t.uid === x.uid)?.foe?.ask !== "rats");
  });

  // Regression (a player, 2026-12-22, in Room for One More): the Office Chair looked as it does anywhere, and they planned
  // their hand on its rolling the Fright on, which it does not do there.
  it("says first of each thing that asks nothing in here, though it does elsewhere, that only nerve and push count", () => {
    let still = 0;
    for (const id of ROOMS) {
      const plain = caseDataOf(game, id).plain ?? [];
      const { things } = cageOf(enter(id));
      game.content.cases[id]!.enemies.forEach((e, i) => {
        const says = saysOf(e.enemy, true);
        const line = asksText(things[i]!)[0];
        if (says === null) expect(line, id).toBeUndefined();
        else expect(line === PLAIN, `${id} ${e.enemy}`).toBe(plain.includes(e.enemy));
        still += line === PLAIN ? 1 : 0;
      });
    }
    expect(still).toBeGreaterThan(0);
  });

  it("is over with its one hand though the cage burst: what got out hits once, what slept does not", () => {
    for (const id of EMPTY) {
      const s = enter(id);
      const e = encSim({ game, state: s, log: createLog(false) });
      const cage = stateOf(s);
      const uid = e.enc.enemies[0]!.uid as number;
      cage.inCage.push(uid);
      cage.bars = 0;
      const hits = cageOf(s).door.press;
      const after = end(s);
      const { screen } = after;
      expect([id, hits, screen.screen === "encounter" && screen.enc.caseId === id, after.run.hp < s.run.hp, after.run.gold]).toEqual([id, "burst", false, true, s.run.gold]);
    }
  });
});
